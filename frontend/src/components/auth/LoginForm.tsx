'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AlertCircle, ArrowLeft, Eye, EyeOff } from 'lucide-react'

import { AuthShell } from '@/components/auth/AuthShell'
import { GitHubAuthPanel } from '@/components/auth/GitHubAuthPanel'
import { GoogleAuthPanel } from '@/components/auth/GoogleAuthPanel'
import { getConfig } from '@/lib/config'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { useAuth } from '@/lib/hooks/use-auth'
import { useTranslation } from '@/lib/hooks/use-translation'
import { useAuthStore } from '@/lib/stores/auth-store'
import styles from './auth.module.css'

type ConfigInfo = { apiUrl: string; buildTime: string; version: string }
type LoginStep = 'email' | 'password'
type SocialProvider = 'google' | 'github'

function DiagnosticDetails({ configInfo, language }: { configInfo: ConfigInfo; language: string }) {
  const { t } = useTranslation()
  const date = new Date(configInfo.buildTime)
  const buildTime = Number.isNaN(date.getTime()) ? configInfo.buildTime : date.toLocaleString(language)

  return (
    <details className={styles.diagnosticSummary}>
      <summary>{t('common.diagnosticInfo')}</summary>
      <div className={styles.diagnosticGrid}>
        <span>{t('common.version')}: {configInfo.version}</span>
        <span>{t('common.built')}: {buildTime}</span>
        <span>{t('common.apiUrl')}: {configInfo.apiUrl}</span>
        <span>{t('common.frontendUrl')}: {typeof window === 'undefined' ? 'N/A' : window.location.href}</span>
        <span>{t('common.checkConsoleLogs')}</span>
      </div>
    </details>
  )
}

export function LoginForm() {
  const { t, language } = useTranslation()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [step, setStep] = useState<LoginStep>('email')
  const [showPassword, setShowPassword] = useState(false)
  const [isCheckingAuth, setIsCheckingAuth] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [redirectingProvider, setRedirectingProvider] = useState<SocialProvider | null>(null)
  const [configInfo, setConfigInfo] = useState<ConfigInfo | null>(null)
  const { login, isLoading, error } = useAuth()
  const { authRequired, checkAuthRequired, hasHydrated } = useAuthStore()
  const isBusy = isLoading || isSubmitting || redirectingProvider !== null
  const providerError = typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search).get('auth_error')
    : null

  useEffect(() => {
    void getConfig().then((config) => setConfigInfo({ apiUrl: config.apiUrl, version: config.version, buildTime: config.buildTime })).catch(() => setConfigInfo(null))
  }, [])

  useEffect(() => {
    if (!hasHydrated) return
    if (authRequired === false) {
      router.replace('/notebooks')
      return
    }
    if (authRequired !== null) {
      setIsCheckingAuth(false)
      return
    }
    void checkAuthRequired().finally(() => setIsCheckingAuth(false))
  }, [authRequired, checkAuthRequired, hasHydrated, router])

  const handleEmailSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (email.trim()) setStep('password')
  }

  const handlePasswordSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSubmitting(true)
    const success = await login({ email: email.trim(), password })
    if (!success) setIsSubmitting(false)
  }

  const startSocialRedirect = (provider: SocialProvider) => {
    setRedirectingProvider(provider)
  }

  if (!hasHydrated || isCheckingAuth) {
    return (
      <AuthShell mode="login" title={t('auth.loadingTitle')} description={t('auth.loadingDescription')}>
        <div className={styles.loadingContent} aria-label={t('common.loading')}>
          <div className={styles.loadingBar} />
          <div className={styles.loadingBar} />
          <div className={styles.loadingBar} />
        </div>
      </AuthShell>
    )
  }

  if (authRequired === null) {
    return (
      <AuthShell mode="login" title={t('common.connectionError')} description={t('common.unableToConnect')}>
        <div className={styles.connectionContent}>
          <div className={styles.connectionAlert} role="alert">
            <AlertCircle aria-hidden="true" size={17} />
            <span>{error ? t(error) : t('auth.connectErrorHint')}</span>
          </div>
          <button className={styles.primaryButton} type="button" onClick={() => window.location.reload()}>{t('common.retryConnection')}</button>
          {configInfo ? <DiagnosticDetails configInfo={configInfo} language={language} /> : null}
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      mode="login"
      title={t(step === 'email' ? 'auth.loginEmailHeading' : 'auth.loginPasswordHeading')}
      description={t(step === 'email' ? 'auth.loginEmailDescription' : 'auth.loginPasswordDescription')}
    >
      {step === 'email' ? (
        <>
          <GoogleAuthPanel disabled={isBusy} isRedirecting={redirectingProvider === 'google'} onRedirectStart={() => startSocialRedirect('google')} />
          <GitHubAuthPanel disabled={isBusy} isRedirecting={redirectingProvider === 'github'} onRedirectStart={() => startSocialRedirect('github')} />
          <div className={styles.authDivider}><span>{t('auth.orContinueWithEmail')}</span></div>
          <form className={styles.authForm} onSubmit={handleEmailSubmit}>
            <div className={styles.fieldGroup}>
              <label className={styles.screenReaderOnly} htmlFor="login-email">{t('auth.emailLabel')}</label>
              <input id="login-email" className={styles.textInput} type="email" placeholder={t('auth.emailPlaceholder')} value={email} autoComplete="email" disabled={isBusy} required onChange={(event) => setEmail(event.target.value)} />
            </div>
            <button className={styles.primaryButton} type="submit" disabled={isBusy || !email.trim()}>{redirectingProvider ? <><LoadingSpinner size="sm" />{t('auth.redirectingToProvider')}</> : t('auth.continueWithEmail')}</button>
          </form>
          {providerError ? <div className={styles.formError} role="alert"><AlertCircle aria-hidden="true" size={17} /><span>{t(providerError === 'google' ? 'auth.googleSignInFailed' : 'auth.githubSignInFailed')}</span></div> : null}
        </>
      ) : (
        <form className={styles.authForm} aria-busy={isBusy} onSubmit={handlePasswordSubmit}>
          <button className={styles.emailSummary} type="button" disabled={isBusy} onClick={() => setStep('email')}>
            <ArrowLeft aria-hidden="true" size={15} />
            <span>{email}</span>
          </button>
          <div className={styles.fieldGroup}>
            <label className={styles.screenReaderOnly} htmlFor="login-password">{t('auth.passwordLabel')}</label>
            <div className={styles.passwordField}>
              <input id="login-password" className={styles.textInput} type={showPassword ? 'text' : 'password'} placeholder={t('auth.passwordPlaceholder')} value={password} autoComplete="current-password" aria-invalid={Boolean(error)} aria-describedby={error ? 'login-error' : undefined} disabled={isBusy} required autoFocus onChange={(event) => setPassword(event.target.value)} />
              <button className={styles.visibilityButton} type="button" aria-label={t(showPassword ? 'auth.hidePassword' : 'auth.showPassword')} aria-pressed={showPassword} disabled={isBusy} onClick={() => setShowPassword((visible) => !visible)}>
                {showPassword ? <EyeOff aria-hidden="true" size={18} /> : <Eye aria-hidden="true" size={18} />}
              </button>
            </div>
          </div>
          {error ? <div className={styles.formError} id="login-error" role="alert"><AlertCircle aria-hidden="true" size={17} /><span>{t(error)}</span></div> : null}
          <button className={styles.primaryButton} type="submit" disabled={isBusy || !password}>{isBusy ? <><LoadingSpinner size="sm" />{t('auth.signingIn')}</> : t('auth.signIn')}</button>
        </form>
      )}
    </AuthShell>
  )
}
