'use client'

import { useState } from 'react'
import Link from 'next/link'
import { AlertCircle, Eye, EyeOff } from 'lucide-react'

import { AuthShell } from '@/components/auth/AuthShell'
import { GoogleAuthPanel } from '@/components/auth/GoogleAuthPanel'
import { useAuth } from '@/lib/hooks/use-auth'
import { useTranslation } from '@/lib/hooks/use-translation'
import styles from './auth.module.css'

export function RegistrationPanel() {
  const { t } = useTranslation()
  const { register, isLoading, error } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (password.length < 10) {
      setValidationError('auth.passwordRequirements')
      return
    }
    if (password !== confirmation) {
      setValidationError('auth.passwordMismatch')
      return
    }
    setValidationError(null)
    await register({ name: name.trim(), email: email.trim(), password })
  }

  const displayedError = validationError || error

  return (
    <AuthShell mode="register" eyebrow={t('auth.registerEyebrow')} title={t('auth.registerHeading')} description={t('auth.registerDescription')}>
      <GoogleAuthPanel mode="register" />
      <form className={styles.authForm} onSubmit={handleSubmit}>
        <div className={styles.fieldGroup}>
          <label htmlFor="register-name">{t('auth.nameLabel')}</label>
          <input id="register-name" className={styles.textInput} type="text" placeholder={t('auth.namePlaceholder')} value={name} autoComplete="name" minLength={2} maxLength={80} disabled={isLoading} required onChange={(event) => setName(event.target.value)} />
        </div>
        <div className={styles.fieldGroup}>
          <label htmlFor="register-email">{t('auth.emailLabel')}</label>
          <input id="register-email" className={styles.textInput} type="email" placeholder={t('auth.emailPlaceholder')} value={email} autoComplete="email" disabled={isLoading} required onChange={(event) => setEmail(event.target.value)} />
        </div>
        <div className={styles.fieldGroup}>
          <label htmlFor="register-password">{t('auth.passwordLabel')}</label>
          <div className={styles.passwordField}>
            <input id="register-password" className={styles.textInput} type={showPassword ? 'text' : 'password'} placeholder={t('auth.newPasswordPlaceholder')} value={password} autoComplete="new-password" minLength={10} maxLength={128} disabled={isLoading} required onChange={(event) => setPassword(event.target.value)} />
            <button className={styles.visibilityButton} type="button" aria-label={t(showPassword ? 'auth.hidePassword' : 'auth.showPassword')} aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)}>{showPassword ? <EyeOff aria-hidden="true" size={18} /> : <Eye aria-hidden="true" size={18} />}</button>
          </div>
          <small className={styles.fieldHint}>{t('auth.passwordRequirements')}</small>
        </div>
        <div className={styles.fieldGroup}>
          <label htmlFor="register-confirmation">{t('auth.confirmPasswordLabel')}</label>
          <input id="register-confirmation" className={styles.textInput} type={showPassword ? 'text' : 'password'} placeholder={t('auth.confirmPasswordPlaceholder')} value={confirmation} autoComplete="new-password" disabled={isLoading} required onChange={(event) => setConfirmation(event.target.value)} />
        </div>
        {displayedError ? <div className={styles.formError} role="alert"><AlertCircle aria-hidden="true" size={17} /><span>{t(displayedError)}</span></div> : null}
        <button className={styles.primaryButton} type="submit" disabled={isLoading || !name.trim() || !email.trim() || !password || !confirmation}>{isLoading ? t('auth.creatingAccount') : t('auth.createAccount')}</button>
        <p className={styles.registrationNote}>{t('auth.registrationPrivacy')}</p>
        <p className={styles.formSwitch}>{t('auth.alreadyHaveWorkspace')} <Link href="/login">{t('auth.signIn')}</Link></p>
      </form>
    </AuthShell>
  )
}
