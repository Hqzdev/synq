'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'

import { BrandLogo } from '@/components/brand/BrandLogo'
import { useTranslation } from '@/lib/hooks/use-translation'
import styles from './auth.module.css'

type AuthShellProps = {
  children: ReactNode
  description: string
  mode: 'login' | 'register'
  title: string
}

export function AuthShell({ children, description, mode, title }: AuthShellProps) {
  const { t } = useTranslation()
  const isLogin = mode === 'login'

  return (
    <main className={styles.authPage} data-mode={mode}>
      <header className={styles.topBar}>
        <Link className={styles.brandLink} href="/" aria-label={t('auth.backHome')}>
          <BrandLogo invertOnDark={false} markClassName={styles.brandMark} textClassName={styles.brandName} priority />
        </Link>
        <Link className={styles.headerAction} href={isLogin ? '/register' : '/login'}>
          {t(isLogin ? 'auth.signUp' : 'auth.logIn')}
        </Link>
      </header>

      <div className={styles.authLayout}>
        <section className={styles.formPanel}>
          <div className={styles.formPanelInner}>
            <h1>{title}</h1>
            <p className={styles.formDescription}>{description}</p>
            {children}
          </div>
        </section>
      </div>

      <footer className={styles.authFooter}>
        <Link href="/privacy">{t('auth.privacyLink')}</Link>
      </footer>
    </main>
  )
}
