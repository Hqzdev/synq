'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'

import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { useTranslation } from '@/lib/hooks/use-translation'
import { useAuthStore } from '@/lib/stores/auth-store'
import styles from './auth.module.css'

type GoogleAuthPanelProps = {
  disabled?: boolean
  isRedirecting?: boolean
  onRedirectStart?: () => void
}

export function GoogleAuthPanel({
  disabled = false,
  isRedirecting = false,
  onRedirectStart,
}: GoogleAuthPanelProps) {
  const { t } = useTranslation()
  const getGoogleConfig = useAuthStore((state) => state.getGoogleConfig)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    let active = true
    void getGoogleConfig().then((config) => {
      if (active) setEnabled(config?.enabled === true)
    })
    return () => {
      active = false
    }
  }, [getGoogleConfig])

  if (!enabled) return null

  const startRedirect = () => {
    if (disabled) return
    onRedirectStart?.()
    window.setTimeout(() => window.location.assign('/api/auth/google/start'), 0)
  }

  return (
    <div className={styles.googlePanel}>
      <button
        className={styles.googleRedirectButton}
        type="button"
        disabled={disabled}
        aria-busy={isRedirecting}
        onClick={startRedirect}
      >
        {isRedirecting ? <><LoadingSpinner size="sm" /><span>{t('auth.redirectingToProvider')}</span></> : <><Image alt="" aria-hidden="true" height={18} src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" unoptimized width={18} /><span>{t('auth.continueWithGoogle')}</span></>}
      </button>
    </div>
  )
}
