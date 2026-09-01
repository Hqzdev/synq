'use client'

import Link from 'next/link'
import { ArrowRight, BookOpen, Database, FileSearch, MessageSquareText, Mic2 } from 'lucide-react'
import '@/lib/i18n'
import { useTranslation } from '@/lib/hooks/use-translation'
import type { MarketingPage as MarketingPageData } from './content'
import { SynqHome } from './SynqHome'
import { ActionLink, MarketingFooter, MarketingHeader } from './MarketingChrome'
import { MarketingMotion } from './MarketingMotion'
import styles from './marketing.module.css'

const secondaryIcons = [BookOpen, FileSearch, MessageSquareText] as const

function Schema({ page }: { page: MarketingPageData }) {
  const value = page.path === 'faq'
    ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: page.sections.map((section) => ({ '@type': 'Question', name: section.title, acceptedAnswer: { '@type': 'Answer', text: section.body } })) }
    : page.path === ''
      ? { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'SYNQ', applicationCategory: 'ResearchApplication', operatingSystem: 'Web', description: page.description, license: 'https://opensource.org/license/mit' }
      : null

  return value ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(value) }} /> : null
}

function SecondaryVisual({ page }: { page: MarketingPageData }) {
  const visualIcons = page.visual === 'podcasts' ? [Mic2, MessageSquareText, FileSearch] : page.visual === 'providers' ? [Database, MessageSquareText, FileSearch] : secondaryIcons

  return <div className={styles.secondaryVisual}>
    <div className={styles.secondaryVisualHeader}><span /><span /><span /><code>synq · {page.visual}</code></div>
    <div className={styles.secondaryVisualBody}>
      {page.sections.map((section, index) => {
        const Icon = visualIcons[index]
        return <article key={section.title}><Icon aria-hidden="true" /><span>0{index + 1}</span><h3>{section.title}</h3><p>{section.items[0]}</p></article>
      })}
    </div>
  </div>
}

function SecondaryPage({ page }: { page: MarketingPageData }) {
  const { t } = useTranslation()
  const key = page.path.replaceAll('/', '.') || 'home'
  const translate = (field: string, fallback: string) => t(`marketing.pages.${key}.${field}`, { defaultValue: fallback })

  return <>
    <section className={styles.secondaryHero} data-reveal>
      <div className={styles.secondaryHeroCopy}>
        <p className={styles.monoEyebrow}>{translate('eyebrow', page.eyebrow)}</p>
        <h1>{translate('headline', page.headline)}</h1>
        <p>{translate('body', page.body)}</p>
        <div className={styles.heroActions}>
          <ActionLink href={page.primaryHref} primary>{translate('primaryLabel', page.primaryLabel)}</ActionLink>
          <ActionLink href={page.secondaryHref}>{translate('secondaryLabel', page.secondaryLabel)}</ActionLink>
        </div>
      </div>
      <SecondaryVisual page={page} />
    </section>
    <section className={styles.secondaryDark} data-reveal>
      <div>
        <p className={styles.purpleEyebrow}>{t('marketing.secondary.eyebrow')}</p>
        <h2>{translate('title', page.title)}</h2>
        <p>{translate('description', page.description)}</p>
        <Link href={page.secondaryHref}>{t('marketing.secondary.explore')} <ArrowRight aria-hidden="true" /></Link>
      </div>
      <div className={styles.secondaryDarkCards}>{page.sections.map((section, index) => <article key={section.title}><span>0{index + 1}</span><h3>{section.title}</h3><p>{section.body}</p></article>)}</div>
    </section>
    <section className={styles.secondaryIntro} data-reveal>
      <p className={styles.monoEyebrow}>{t('marketing.secondary.why')}</p>
      <h2>{translate('title', page.title)}</h2>
      <p>{translate('description', page.description)}</p>
    </section>
    <section className={styles.secondaryCards}>
      {page.sections.map((section, index) => <article data-reveal key={section.title}>
        <span>0{index + 1}</span>
        <h3>{section.title}</h3>
        <p>{section.body}</p>
        <ul>{section.items.map((item) => <li key={item}><span />{item}</li>)}</ul>
      </article>)}
    </section>
    <section className={styles.secondaryClosing} data-reveal>
      <div><p className={styles.monoEyebrow}>{t('marketing.secondary.closingEyebrow')}</p><h2>{t('marketing.secondary.closingTitle')}</h2><p>{t('marketing.secondary.closingBody')}</p></div>
      <ActionLink href="/install" primary>{t('marketing.secondary.closingAction')}</ActionLink>
    </section>
  </>
}

export function MarketingPage({ page }: { page: MarketingPageData }) {
  return <main className={styles.marketing}>
    <MarketingMotion />
    <Schema page={page} />
    <MarketingHeader />
    {page.path === '' ? <SynqHome /> : <SecondaryPage page={page} />}
    <MarketingFooter />
  </main>
}
