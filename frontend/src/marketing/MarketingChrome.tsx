'use client'

import { useState, type ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Check, ChevronDown, Languages as LanguagesIcon, Menu, Star, X } from 'lucide-react'
import { BrandLogo, BrandMark } from '@/components/brand/BrandLogo'
import '@/lib/i18n'
import { useTranslation } from '@/lib/hooks/use-translation'
import { languages } from '@/lib/locales'
import { marketingAssets, marketingLinks } from './marketing-manifest'
import styles from './marketing.module.css'

type ActionLinkProps = {
  href: string
  children: ReactNode
  primary?: boolean
  className?: string
}

const isExternal = (href: string) => href.startsWith('http')

export function ActionLink({ href, children, primary = false, className = '' }: ActionLinkProps) {
  const classes = `${primary ? styles.primaryAction : styles.secondaryAction} ${className}`

  if (isExternal(href)) {
    return <a className={classes} href={href} target="_blank" rel="noreferrer">{children}</a>
  }

  return <Link className={classes} href={href}>{children}</Link>
}

type NavigationGroupProps = {
  label: string
  labels: readonly string[]
  hrefs: readonly string[]
  onNavigate?: () => void
}

function NavigationGroup({ label, labels, hrefs, onNavigate }: NavigationGroupProps) {
  return <details className={styles.navigationGroup}>
    <summary>{label}<ChevronDown aria-hidden="true" size={15} strokeWidth={2.2} /></summary>
    <div className={styles.navigationPopover}>
      {hrefs.map((href, index) => <Link href={href} key={href} onClick={onNavigate}>{labels[index]}</Link>)}
    </div>
  </details>
}

function MarketingLanguageSwitcher() {
  const { language, setLanguage, t } = useTranslation()
  const currentLanguage = languages.find((item) => item.code === language) ?? languages[0]
  const currentLanguageCode = currentLanguage.code.split('-')[0].toUpperCase()

  return <details className={styles.languageSwitcher}>
    <summary aria-label={`${t('navigation.language')}: ${currentLanguage.label}`}>
      <LanguagesIcon aria-hidden="true" size={17} strokeWidth={2} />
      <span>{currentLanguageCode}</span>
      <ChevronDown aria-hidden="true" size={13} strokeWidth={2.2} />
    </summary>
    <div className={styles.languagePopover}>
      {languages.map((item) => <button
        type="button"
        key={item.code}
        data-active={item.code === currentLanguage.code}
        aria-current={item.code === currentLanguage.code ? 'true' : undefined}
        onClick={(event) => {
          event.currentTarget.closest('details')?.removeAttribute('open')
          void setLanguage(item.code)
        }}
      >
        <span>{item.label}</span>
        {item.code === currentLanguage.code ? <Check aria-hidden="true" size={15} strokeWidth={2.4} /> : null}
      </button>)}
    </div>
  </details>
}

export function MarketingHeader() {
  const { t } = useTranslation()
  const [menuOpen, setMenuOpen] = useState(false)
  const featureItems = t('marketing.nav.featureItems', { returnObjects: true }) as unknown as string[]
  const useCaseItems = t('marketing.nav.useCaseItems', { returnObjects: true }) as unknown as string[]
  const resourceItems = t('marketing.nav.resourceItems', { returnObjects: true }) as unknown as string[]
  const companyItems = t('marketing.nav.companyItems', { returnObjects: true }) as unknown as string[]
  const closeMenu = () => setMenuOpen(false)

  return <header className={styles.header} data-marketing-header data-compact="false">
    <Link className={styles.logoLink} href={marketingLinks.home} aria-label={t('marketing.brand')}>
      <BrandLogo className={styles.fullLogo} invertOnDark={false} markClassName={styles.brandMark} textClassName={styles.brandName} priority />
      <BrandMark className={styles.symbolLogo} invertOnDark={false} priority />
    </Link>
    <nav className={styles.desktopNavigation} aria-label={t('marketing.nav.primary')}>
      <NavigationGroup label={t('marketing.nav.features')} labels={featureItems} hrefs={marketingLinks.features} />
      <NavigationGroup label={t('marketing.nav.useCases')} labels={useCaseItems} hrefs={marketingLinks.useCases} />
      <NavigationGroup label={t('marketing.nav.resources')} labels={resourceItems} hrefs={marketingLinks.resources} />
      <Link href={marketingLinks.pricing}>{t('marketing.nav.pricing')}</Link>
      <NavigationGroup label={t('marketing.nav.company')} labels={companyItems} hrefs={marketingLinks.company} />
    </nav>
    <div className={styles.headerActions}>
      <a className={styles.githubLink} href={marketingLinks.github} target="_blank" rel="noreferrer" aria-label={t('marketing.nav.github')}>
        <Image src={marketingAssets.github} width={24} height={24} alt="" />
        <span>{t('marketing.nav.githubStars')}</span>
        <Star aria-hidden="true" size={11} fill="currentColor" />
      </a>
      <MarketingLanguageSwitcher />
      <Link className={styles.signInButton} href={marketingLinks.signIn}>{t('marketing.nav.signIn')}</Link>
      <button
        className={styles.menuButton}
        type="button"
        aria-label={menuOpen ? t('marketing.nav.closeMenu') : t('marketing.nav.openMenu')}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((value) => !value)}
      >
        {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
    </div>
    <div className={styles.mobileNavigation} data-open={menuOpen}>
      <NavigationGroup label={t('marketing.nav.features')} labels={featureItems} hrefs={marketingLinks.features} onNavigate={closeMenu} />
      <NavigationGroup label={t('marketing.nav.useCases')} labels={useCaseItems} hrefs={marketingLinks.useCases} onNavigate={closeMenu} />
      <NavigationGroup label={t('marketing.nav.resources')} labels={resourceItems} hrefs={marketingLinks.resources} onNavigate={closeMenu} />
      <Link href={marketingLinks.pricing} onClick={closeMenu}>{t('marketing.nav.pricing')}</Link>
      <NavigationGroup label={t('marketing.nav.company')} labels={companyItems} hrefs={marketingLinks.company} onNavigate={closeMenu} />
      <Link href={marketingLinks.signIn} onClick={closeMenu}>{t('marketing.nav.signIn')}</Link>
    </div>
  </header>
}

const socialLinks = [
  { label: 'GitHub', href: marketingLinks.github, asset: marketingAssets.github, width: 20, height: 20 },
  { label: 'Mastodon', href: 'https://github.com/lfnovo/open-notebook/discussions', asset: marketingAssets.mastodon, width: 20, height: 21 },
  { label: 'Twitter', href: 'https://github.com/lfnovo/open-notebook', asset: marketingAssets.twitter, width: 21, height: 18 },
  { label: 'Slack', href: 'https://discord.gg/37XJPXfz2w', asset: marketingAssets.slack, width: 23, height: 23 },
  { label: 'LinkedIn', href: marketingLinks.github, asset: marketingAssets.linkedin, width: 24, height: 24 },
  { label: 'YouTube', href: marketingLinks.docs, asset: marketingAssets.youtube, width: 20, height: 14 },
] as const

export function MarketingFooter() {
  const { t } = useTranslation()
  const footerLinks = [
    { label: t('marketing.footer.about'), href: '/community' },
    { label: t('marketing.footer.contact'), href: '/community' },
    { label: t('marketing.footer.careers'), href: '/community', hiring: true },
    { label: t('marketing.footer.blog'), href: '/open-source' },
    { label: t('marketing.footer.security'), href: '/privacy' },
    { label: t('marketing.footer.privacy'), href: '/privacy' },
    { label: t('marketing.footer.terms'), href: '/privacy' },
  ] as const

  return <footer className={styles.footer}>
    <div className={styles.footerLogoRow}>
      <span />
      <BrandLogo invertOnDark={false} markClassName={styles.brandMark} textClassName={styles.brandName} />
      <span />
    </div>
    <nav className={styles.footerNavigation} aria-label={t('marketing.nav.resources')}>
      {footerLinks.map(({ label, href, ...item }) => <Link href={href} key={label}>
        {label}
        {'hiring' in item && item.hiring && <b>{t('marketing.footer.hiring')}</b>}
      </Link>)}
    </nav>
    <div className={styles.footerMeta}>
      <p>{t('marketing.footer.copyright')}</p>
      <div>{socialLinks.map(({ label, href, asset, width, height }) => <a href={href} target="_blank" rel="noreferrer" aria-label={label} key={label}><Image src={asset} width={width} height={height} alt="" /></a>)}</div>
    </div>
  </footer>
}
