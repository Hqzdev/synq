'use client'

import { useEffect, useState } from 'react'
import { Github } from 'lucide-react'

import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { useTranslation } from '@/lib/hooks/use-translation'
import { useAuthStore } from '@/lib/stores/auth-store'
import styles from './auth.module.css'

type GitHubAuthPanelProps = {
  disabled?: boolean
  isRedirecting?: boolean
  onRedirectStart?: () => void
}

export function GitHubAuthPanel({
  disabled = false,
  isRedirecting = false,
  onRedirectStart,
}: GitHubAuthPanelProps) {
  const { t } = useTranslation()
  const getGitHubConfig = useAuthStore((state) => state.getGitHubConfig)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    let active = true
    void getGitHubConfig().then((config) => {
      if (active) setEnabled(config?.enabled === true)
    })
    return () => {
      active = false
    }
  }, [getGitHubConfig])

  if (!enabled) return null

  const startRedirect = () => {
    if (disabled) return
    onRedirectStart?.()
    window.setTimeout(() => window.location.assign('/api/auth/github/start'), 0)
  }

  return (
    <button
      className={styles.githubButton}
      type="button"
      disabled={disabled}
      aria-busy={isRedirecting}
      onClick={startRedirect}
    >
      {isRedirecting ? <><LoadingSpinner size="sm" /><span>{t('auth.redirectingToProvider')}</span></> : <><Github aria-hidden="true" size={18} strokeWidth={2.1} /><span>{t('auth.continueWithGitHub')}</span></>}
    </button>
  )
}
