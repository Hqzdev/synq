'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { ArrowLeft, LockKeyhole } from 'lucide-react'

import { BrandLogo } from '@/components/brand/BrandLogo'
import { useTranslation } from '@/lib/hooks/use-translation'
import styles from './auth.module.css'

type AuthShellProps = {
  children: ReactNode
  description: string
  eyebrow: string
  mode: 'login' | 'register'
  title: string
}

export function AuthShell({ children, description, eyebrow, mode, title }: AuthShellProps) {
  const { t } = useTranslation()

  return (
    <main className={styles.authPage} data-mode={mode}>
      <div className={styles.ambientGlow} aria-hidden="true" />
      <header className={styles.topBar}>
        <Link className={styles.brandLink} href="/" aria-label={`${t('auth.loginTitle')}: ${t('auth.backHome')}`}>
          <BrandLogo invertOnDark={false} markClassName={styles.brandMark} textClassName={styles.brandName} priority />
        </Link>
        <Link className={styles.backLink} href="/">
          <ArrowLeft aria-hidden="true" size={16} />
          <span>{t('auth.backHome')}</span>
        </Link>
      </header>

      <div className={styles.authLayout}>
        <aside className={styles.visualPanel} aria-label={t('auth.visualLabel')}>
          <div className={styles.visualGlow} aria-hidden="true" />
          <div className={styles.visualGrid} aria-hidden="true" />
          <div className={styles.windowBar}>
            <div className={styles.windowDots} aria-hidden="true"><span /><span /><span /></div>
            <span className={styles.windowStatus}>{t(mode === 'login' ? 'auth.visualModeLogin' : 'auth.visualModeRegister')}</span>
          </div>
          <div className={styles.visualContent}>
            <p className={styles.visualEyebrow}>{t('auth.visualEyebrow')}</p>
            <h2>{t('auth.visualTitle')}</h2>
            <p className={styles.visualDescription}>{t('auth.visualDescription')}</p>

            <div className={styles.researchFlow}>
              <div className={styles.researchNode}>
                <span>01</span>
                <div><strong>{t('auth.sourceNodeTitle')}</strong><small>{t('auth.sourceNodeDescription')}</small></div>
              </div>
              <div className={styles.flowLine}><i /><i /><i /></div>
              <div className={styles.researchNode}>
                <span>02</span>
                <div><strong>{t('auth.evidenceNodeTitle')}</strong><small>{t('auth.evidenceNodeDescription')}</small></div>
              </div>
              <div className={styles.flowLine}><i /><i /><i /></div>
              <div className={styles.researchNode}>
                <span>03</span>
                <div><strong>{t('auth.answerNodeTitle')}</strong><small>{t('auth.answerNodeDescription')}</small></div>
              </div>
            </div>

            <div className={styles.privacyRow}>
              <LockKeyhole aria-hidden="true" size={15} />
              <span>{t('auth.privacyStatus')}</span>
              <code>{t('auth.workspaceStatus')}</code>
            </div>
          </div>
        </aside>

        <section className={styles.formPanel}>
          <div className={styles.formPanelInner}>
            <p className={styles.formEyebrow}>{eyebrow}</p>
            <h1>{title}</h1>
            <p className={styles.formDescription}>{description}</p>
            {children}
          </div>
          <p className={styles.formMeta}>{t('auth.formMeta')}</p>
        </section>
      </div>
    </main>
  )
}
