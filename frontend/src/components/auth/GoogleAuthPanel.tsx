'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AlertCircle } from 'lucide-react'

import { useTranslation } from '@/lib/hooks/use-translation'
import { useAuthStore } from '@/lib/stores/auth-store'
import type { GoogleAuthConfig, GoogleLoginResult } from '@/lib/types/auth'
import styles from './auth.module.css'

interface GoogleCredentialResponse {
  credential: string
}

interface GoogleButtonConfiguration {
  theme: 'outline'
  size: 'large'
  shape: 'rectangular'
  text: 'signin_with' | 'signup_with'
  width: number
}

interface GoogleIdentityApi {
  initialize: (configuration: {
    client_id: string
    callback: (response: GoogleCredentialResponse) => void
    nonce: string
    auto_select: false
    cancel_on_tap_outside: true
    use_fedcm_for_prompt: true
    use_fedcm_for_button: true
    button_auto_select: false
  }) => void
  renderButton: (
    parent: HTMLElement,
    configuration: GoogleButtonConfiguration,
  ) => void
  prompt: () => void
  cancel: () => void
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdentityApi } }
  }
}

const googleScriptId = 'google-identity-services'
const googleScriptSource = 'https://accounts.google.com/gsi/client'
let googleScriptPromise: Promise<void> | null = null
let googleConfigLoader: (() => Promise<GoogleAuthConfig | null>) | null = null
let googleConfigPromise: Promise<GoogleAuthConfig | null> | null = null
let googleConfigLoadedAt = 0

function loadGoogleScript(): Promise<void> {
  if (window.google?.accounts.id) return Promise.resolve()
  if (googleScriptPromise) return googleScriptPromise
  googleScriptPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById(googleScriptId) as HTMLScriptElement | null
    const script = existing || document.createElement('script')
    const handleLoad = () => resolve()
    const handleError = () => {
      googleScriptPromise = null
      reject(new Error('Google Identity Services failed to load'))
    }
    script.addEventListener('load', handleLoad, { once: true })
    script.addEventListener('error', handleError, { once: true })
    if (!existing) {
      script.id = googleScriptId
      script.src = googleScriptSource
      script.async = true
      document.head.appendChild(script)
    }
  })
  return googleScriptPromise
}

function loadGoogleConfig(
  loader: () => Promise<GoogleAuthConfig | null>,
): Promise<GoogleAuthConfig | null> {
  const expired = Date.now() - googleConfigLoadedAt > 9 * 60 * 1000
  if (loader !== googleConfigLoader || !googleConfigPromise || expired) {
    googleConfigLoader = loader
    googleConfigPromise = loader()
    googleConfigLoadedAt = Date.now()
  }
  return googleConfigPromise
}

function clearGoogleConfig() {
  googleConfigLoader = null
  googleConfigPromise = null
  googleConfigLoadedAt = 0
}

export function GoogleAuthPanel({ mode }: { mode: 'login' | 'register' }) {
  const { t } = useTranslation()
  const router = useRouter()
  const getGoogleConfig = useAuthStore((state) => state.getGoogleConfig)
  const storeGoogleLogin = useAuthStore((state) => state.googleLogin)
  const isLoading = useAuthStore((state) => state.isLoading)
  const buttonRef = useRef<HTMLDivElement>(null)
  const loginRef = useRef(storeGoogleLogin)
  const [config, setConfig] = useState<GoogleAuthConfig | null>(null)
  const [pendingCredential, setPendingCredential] = useState<string | null>(null)
  const [currentPassword, setCurrentPassword] = useState('')
  const [localError, setLocalError] = useState<string | null>(null)
  const googleLogin = useCallback(async (credential: string, password?: string) => {
    const result = await storeGoogleLogin(credential, password)
    if (result.status === 'success') {
      clearGoogleConfig()
      const redirectPath = sessionStorage.getItem('redirectAfterLogin')
      if (redirectPath) sessionStorage.removeItem('redirectAfterLogin')
      router.push(redirectPath || '/notebooks')
    }
    return result
  }, [router, storeGoogleLogin])
  loginRef.current = googleLogin

  const handleResult = useCallback((result: GoogleLoginResult, linking: boolean) => {
    if (result.status === 'password_required') {
      setLocalError(null)
      return
    }
    if (result.status === 'error') {
      setLocalError(
        linking && result.error === 'auth.invalidCredentials'
          ? 'auth.googleLinkPasswordInvalid'
          : 'auth.googleSignInFailed',
      )
    }
  }, [])

  useEffect(() => {
    let active = true
    void loadGoogleConfig(getGoogleConfig).then((googleConfig) => {
      if (
        active &&
        googleConfig?.enabled &&
        googleConfig.client_id &&
        googleConfig.nonce
      ) {
        setConfig(googleConfig)
      }
    })
    return () => {
      active = false
    }
  }, [getGoogleConfig])

  useEffect(() => {
    const clientId = config?.client_id
    const nonce = config?.nonce
    if (!clientId || !nonce) return
    let active = true
    let identityApi: GoogleIdentityApi | null = null
    const button = buttonRef.current
    const initialize = async () => {
      try {
        await loadGoogleScript()
        if (!active || !button || !window.google?.accounts.id) return
        identityApi = window.google.accounts.id
        identityApi.initialize({
          client_id: clientId,
          nonce,
          auto_select: false,
          cancel_on_tap_outside: true,
          use_fedcm_for_prompt: true,
          use_fedcm_for_button: true,
          button_auto_select: false,
          callback: (response) => {
            setLocalError(null)
            void loginRef.current(response.credential).then((result) => {
              if (result.status === 'password_required') {
                setPendingCredential(response.credential)
              }
              handleResult(result, false)
            })
          },
        })
        const width = Math.min(400, Math.max(240, button.clientWidth))
        identityApi.renderButton(button, {
          theme: 'outline',
          size: 'large',
          shape: 'rectangular',
          text: mode === 'login' ? 'signin_with' : 'signup_with',
          width,
        })
        identityApi.prompt()
      } catch {
        if (active) setLocalError('auth.googleUnavailable')
      }
    }
    void initialize()
    return () => {
      active = false
      identityApi?.cancel()
      button?.replaceChildren()
    }
  }, [config, handleResult, mode])

  const linkAccount = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!pendingCredential || !currentPassword) return
    setLocalError(null)
    const result = await loginRef.current(pendingCredential, currentPassword)
    handleResult(result, true)
  }

  const cancelLink = () => {
    setPendingCredential(null)
    setCurrentPassword('')
    setLocalError(null)
  }

  if (!config) return null

  return (
    <div className={styles.googlePanel}>
      <div
        className={`${styles.googleButtonFrame} ${pendingCredential ? styles.googleButtonHidden : ''}`}
      >
        <div
          ref={buttonRef}
          className={styles.googleButton}
          aria-label={t('auth.googleButtonLabel')}
        />
      </div>
      {pendingCredential ? (
        <form className={styles.googleLinkForm} onSubmit={linkAccount}>
          <strong>{t('auth.googleLinkTitle')}</strong>
          <p>{t('auth.googleLinkDescription')}</p>
          <label htmlFor={`${mode}-google-current-password`}>
            {t('auth.passwordLabel')}
          </label>
          <input
            id={`${mode}-google-current-password`}
            className={styles.textInput}
            type="password"
            value={currentPassword}
            autoComplete="current-password"
            disabled={isLoading}
            required
            onChange={(event) => setCurrentPassword(event.target.value)}
          />
          <div className={styles.googleLinkActions}>
            <button className={styles.secondaryButton} type="button" onClick={cancelLink}>
              {t('auth.googleLinkCancel')}
            </button>
            <button className={styles.primaryButton} type="submit" disabled={isLoading || !currentPassword}>
              {isLoading ? t('auth.googleLinking') : t('auth.googleLinkSubmit')}
            </button>
          </div>
        </form>
      ) : null}
      {localError ? (
        <div className={styles.formError} role="alert">
          <AlertCircle aria-hidden="true" size={17} />
          <span>{t(localError)}</span>
        </div>
      ) : null}
      <div className={styles.authDivider}><span>{t('auth.orContinueWithEmail')}</span></div>
    </div>
  )
}
