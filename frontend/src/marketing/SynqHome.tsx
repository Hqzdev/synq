'use client'

import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import {
  Bot,
  ChevronRight,
  Cloud,
  FileCheck2,
  FileCode2,
  Laptop,
  LifeBuoy,
  LockKeyhole,
  PackageCheck,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react'
import '@/lib/i18n'
import { useTranslation } from '@/lib/hooks/use-translation'
import { ActionLink } from './MarketingChrome'
import { homeSections, marketingAssets, marketingLinks, type HomeSection } from './marketing-manifest'
import styles from './marketing.module.css'

type PipelineCard = {
  title: string
  command: string
  result: string
}

type TextCard = {
  title: string
  body: string
}

type Stat = {
  value: string
  label: string
}

type Testimonial = {
  name: string
  role: string
  handle: string
  quote: string
}

const trustBrands = [
  { name: 'NVIDIA', asset: marketingAssets.brands.nvidia },
  { name: 'D. E. Shaw & Co.', asset: marketingAssets.brands.deShaw },
  { name: 'Resolve.ai', asset: marketingAssets.brands.resolve },
  { name: 'Fellow', asset: marketingAssets.brands.fellow, caseStudy: true },
  { name: 'PostHog', asset: marketingAssets.brands.posthog, caseStudy: true },
  { name: 'Microsoft', asset: marketingAssets.brands.microsoft },
  { name: 'CoreWeave', asset: marketingAssets.brands.coreweave },
  { name: 'detaso', asset: marketingAssets.brands.detaso },
  { name: 'neo4j', asset: marketingAssets.brands.neo4j },
  { name: 'Arcesium', asset: marketingAssets.brands.arcesium },
] as const

const testimonialVisuals = [
  { asset: marketingAssets.brands.posthog, kind: 'logo' },
  { asset: marketingAssets.brands.fellow, kind: 'logo' },
  { asset: marketingAssets.avatars.justin, kind: 'avatar' },
  { asset: marketingAssets.avatars.guy, kind: 'avatar' },
  { asset: marketingAssets.avatars.adam, kind: 'avatar' },
  { asset: marketingAssets.avatars.luke, kind: 'avatar' },
  { asset: marketingAssets.avatars.britt, kind: 'avatar' },
  { asset: marketingAssets.avatars.eric, kind: 'avatar' },
] as const

function TerminalPanel() {
  const { t } = useTranslation()
  const lines = t('marketing.home.hero.terminalLines', { returnObjects: true }) as unknown as string[]

  return <div className={styles.heroTerminal} aria-label={t('marketing.home.hero.terminalLabel')}>
    <div className={styles.terminalHeader}>
      <span className={styles.windowDots}><i /><i /><i /></span>
      <span>{t('marketing.home.hero.terminalLabel')}</span>
      <code>{t('marketing.home.hero.terminalHash')}</code>
    </div>
    <div className={styles.terminalLines}>
      {lines.map((line, index) => <p data-tone={line.startsWith('✓') || line.startsWith('⚡') ? 'success' : line.startsWith('●') ? 'muted' : 'command'} key={line} style={{ '--line-index': index } as CSSProperties}>{line}{index === lines.length - 2 && <i className={styles.terminalCursor} />}</p>)}
    </div>
    <div className={styles.terminalRuntime}>
      <span><LockKeyhole aria-hidden="true" size={14} />{t('marketing.home.hero.pinned')}</span>
      <code>{t('marketing.home.hero.runtimePython')}</code>
      <code>{t('marketing.home.hero.runtimeNode')}</code>
      <code>{t('marketing.home.hero.runtimePostgres')}</code>
    </div>
  </div>
}

function HeroSection() {
  const { t } = useTranslation()

  return <section className={styles.heroSection} data-reveal>
    <div className={styles.heroGlow} aria-hidden="true" />
    <div className={styles.heroContent}>
      <div className={styles.heroCopy}>
        <h1>
          <span>{t('marketing.home.hero.lineOne')}</span>
          <span>{t('marketing.home.hero.lineTwoLead')} <b>{t('marketing.home.hero.lineTwoAccent')}</b></span>
          <span className={styles.gradientText}>{t('marketing.home.hero.lineThree')}</span>
        </h1>
        <p><strong>{t('marketing.home.hero.bodyLead')}</strong> {t('marketing.home.hero.body')}</p>
        <div className={styles.heroActions}>
          <ActionLink href={marketingLinks.getStarted} primary>{t('marketing.home.hero.getStarted')}</ActionLink>
          <ActionLink href={marketingLinks.demo}>{t('marketing.home.hero.demo')}</ActionLink>
        </div>
      </div>
      <TerminalPanel />
    </div>
  </section>
}

function LogoGridSection() {
  const { t } = useTranslation()

  return <section className={styles.logoSection} data-reveal>
    <p>{t('marketing.home.trust.title')}</p>
    <div className={styles.logoGrid}>
      {trustBrands.map((brand) => <div key={brand.name}>
        <Image src={brand.asset} width={180} height={48} alt={brand.name} />
        {'caseStudy' in brand && brand.caseStudy && <Link href="/community">{t('marketing.home.trust.caseStudy')}</Link>}
      </div>)}
    </div>
  </section>
}

const versionRows = [
  ['annual report', 'saved', 'open tab', 'missing'],
  ['interview audio', 'local file', 'transcript', 'missing'],
  ['policy brief', 'bookmark', 'open tab', 'missing'],
  ['meeting notes', 'notes app', 'copied text', 'missing'],
  ['research paper', 'downloads', 'open tab', 'missing'],
] as const

function DriftCard() {
  const { t } = useTranslation()

  return <article className={styles.comparisonCard}>
    <p className={styles.orangeEyebrow}>{t('marketing.home.comparison.driftEyebrow')}</p>
    <h3>{t('marketing.home.comparison.driftTitle')}</h3>
    <p>{t('marketing.home.comparison.driftBody')}</p>
    <div className={styles.versionTable}>
      <div className={styles.versionHeader}><span /><span><Laptop aria-hidden="true" size={16} />{t('marketing.home.comparison.laptop')}</span><span><RefreshCw aria-hidden="true" size={16} />{t('marketing.home.comparison.ci')}</span><span><Bot aria-hidden="true" size={16} />{t('marketing.home.comparison.agent')}</span></div>
      {versionRows.map((row, rowIndex) => <div className={styles.versionRow} key={row[0]}>
        {row.map((cell, columnIndex) => <code data-mismatch={(rowIndex + columnIndex) % 3 === 0 && columnIndex > 0} key={`${row[0]}-${columnIndex}`}>{cell}</code>)}
      </div>)}
    </div>
    <div className={styles.warningLine}><i />{t('marketing.home.comparison.nothingMatches')}</div>
  </article>
}

function WeightCard() {
  const { t } = useTranslation()

  return <article className={styles.comparisonCard}>
    <p className={styles.orangeEyebrow}>{t('marketing.home.comparison.weightEyebrow')}</p>
    <h3>{t('marketing.home.comparison.weightTitle')}</h3>
    <p>{t('marketing.home.comparison.weightBody')}</p>
    <div className={styles.weightGroup}>
      <div className={styles.weightTitle}><strong>{t('marketing.home.comparison.without')}</strong><code>{t('marketing.home.comparison.dockerWeight')}</code></div>
      <div className={styles.weightLine}><code>browser tabs</code><span>12 open · 4 windows</span></div>
      <div className={styles.weightLine} data-heavy><code>downloads folder</code><b>27 files</b></div>
      <div className={styles.weightLine} data-heavy><code>chat history</code><b>6 threads</b></div>
      <div className={styles.weightLine} data-heavy><code>notes app</code><b>3 drafts</b></div>
      <div className={styles.versus}>{t('marketing.home.comparison.versus')}</div>
      <div className={styles.weightTitle}><strong>{t('marketing.home.comparison.with')}</strong><code>{t('marketing.home.comparison.manifestWeight')}</code></div>
      <div className={styles.weightLine} data-light><code>policy review</code><span>12 sources · <b>7 citations</b></span></div>
    </div>
  </article>
}

function ComparisonSection() {
  const { t } = useTranslation()

  return <section className={styles.comparisonSection} data-reveal>
    <div className={styles.centeredHeading}>
      <h2>{t('marketing.home.comparison.titleLead')} <span className={styles.gradientText}>{t('marketing.home.comparison.titleAccent')}</span></h2>
      <p>{t('marketing.home.comparison.body')}</p>
    </div>
    <div className={styles.comparisonGrid}><DriftCard /><WeightCard /></div>
  </section>
}

function ManifestGraphSection() {
  const { t } = useTranslation()
  const targets = [
    { title: t('marketing.home.manifest.laptop'), subtitle: t('marketing.home.manifest.laptopSub'), Icon: Laptop },
    { title: t('marketing.home.manifest.ci'), subtitle: t('marketing.home.manifest.ciSub'), Icon: RefreshCw },
    { title: t('marketing.home.manifest.cloud'), subtitle: t('marketing.home.manifest.cloudSub'), Icon: Cloud },
    { title: t('marketing.home.manifest.agent'), subtitle: t('marketing.home.manifest.agentSub'), Icon: Bot },
  ] as const

  return <section className={`${styles.darkSection} ${styles.manifestSection}`} data-reveal>
    <div className={styles.darkContainer}>
      <div className={styles.darkHeading}>
        <p className={styles.purpleEyebrow}>{t('marketing.home.manifest.eyebrow')}</p>
        <h2>{t('marketing.home.manifest.titleOne')}<br />{t('marketing.home.manifest.titleTwo')}<br /><span className={styles.gradientText}>{t('marketing.home.manifest.titleThree')}</span></h2>
        <p>{t('marketing.home.manifest.body')}</p>
        <Link href="/how-it-works">{t('marketing.home.manifest.guide')}</Link>
      </div>
      <div className={styles.manifestGraph}>
        <article className={styles.manifestCard}>
          <p>{t('marketing.home.manifest.source')}</p>
          <h3><FileCode2 aria-hidden="true" />{t('marketing.home.manifest.file')}</h3>
          <pre><span># notebook context</span>{'\n'}<b>[sources]</b>{'\n'}<b>reports</b> = &quot;12&quot;{'\n'}<b>interviews</b> = &quot;4&quot;</pre>
          <code>context:<b>policy-review</b></code>
        </article>
        <div className={styles.manifestConnections} aria-hidden="true"><i /><i /><i /><i /></div>
        <div className={styles.targetGrid}>
          {targets.map(({ title, subtitle, Icon }) => {
            return <article key={title}>
              <Icon aria-hidden="true" />
              <div><h3>{title}</h3><p>{subtitle}</p></div>
              <code>context:<b>policy-review</b></code>
            </article>
          })}
        </div>
      </div>
    </div>
  </section>
}

function PipelineSection() {
  const { t } = useTranslation()
  const cards = t('marketing.home.pipeline.cards', { returnObjects: true }) as unknown as PipelineCard[]

  return <section className={`${styles.darkSection} ${styles.pipelineSection}`} data-reveal>
    <div className={styles.darkContainer}>
      <div className={styles.pipelineHeading}>
        <h2>{t('marketing.home.pipeline.titleLead')} <span className={styles.gradientText}>{t('marketing.home.pipeline.titleAccent')}</span></h2>
        <p>{t('marketing.home.pipeline.body')}</p>
        <Link href="/developers/api">{t('marketing.home.pipeline.guide')}</Link>
      </div>
      <div className={styles.pipelineCards}>
        {cards.map((card, index) => <article key={card.title} data-active={index === 0}>
          <h3>{card.title}</h3>
          <code><b>$</b> {card.command.replace('$ ', '')}</code>
          <p>{card.result}</p>
          {index < cards.length - 1 && <ChevronRight aria-hidden="true" />}
        </article>)}
      </div>
      <div className={styles.shipCard}>
        <div className={styles.shipTitle}><h3>{t('marketing.home.pipeline.ship')}</h3><code>notebook:<b>policy-review</b></code></div>
        <div className={styles.shipColumns}>
          <article><h4>{t('marketing.home.pipeline.standardImage')}</h4><code><b>01</b> Save the synthesis as a note</code><p>citations remain attached</p></article>
          <article><h4>{t('marketing.home.pipeline.imageless')}</h4><pre><span># repeatable workflow</span>{'\n'}<b>input:</b>{'\n'}  context: &quot;selected sources&quot;{'\n'}<b>output:</b> decision brief</pre><p>{t('marketing.home.pipeline.noImages')}</p></article>
        </div>
      </div>
    </div>
  </section>
}

const supplyIcons = [FileCheck2, ShieldCheck, PackageCheck] as const

function SupplyChainSection() {
  const { t } = useTranslation()
  const features = t('marketing.home.supply.features', { returnObjects: true }) as unknown as TextCard[]
  const graphNodes = ['annual report', 'interview', 'policy brief', 'meeting notes', 'research paper', 'dataset']

  return <section className={styles.supplySection} data-reveal>
    <div className={styles.supplyCopy}>
      <h2>{t('marketing.home.supply.titleLead')} <span className={styles.gradientText}>{t('marketing.home.supply.titleAccent')}</span></h2>
      <p>{t('marketing.home.supply.body')}</p>
      <Link href="/privacy">{t('marketing.home.supply.guide')}</Link>
      <div className={styles.supplyFeatures}>
        {features.map((feature, index) => {
          const Icon = supplyIcons[index]
          return <article key={feature.title}><span><Icon aria-hidden="true" /></span><div><h3>{feature.title}</h3><p>{feature.body}</p></div></article>
        })}
      </div>
    </div>
    <div className={styles.sbomCard}>
      <div><span><i />{t('marketing.home.supply.graphTitle')}</span><code>{t('marketing.home.supply.packages')}</code></div>
      <div className={styles.dependencyGraph}>
        <span className={styles.appNode}>answer</span>
        {graphNodes.map((node, index) => <span className={styles.dependencyNode} data-node={index} key={node}>{node}</span>)}
        {Array.from({ length: 18 }, (_, index) => <i data-line={index} key={index} />)}
      </div>
      <p>{t('marketing.home.supply.inspect')}</p>
    </div>
  </section>
}

const enterpriseIcons = [ShieldCheck, LockKeyhole, FileCheck2, LifeBuoy] as const

function EnterpriseSection() {
  const { t } = useTranslation()
  const cards = t('marketing.home.enterprise.cards', { returnObjects: true }) as unknown as TextCard[]

  return <section className={`${styles.darkSection} ${styles.enterpriseSection}`} data-reveal>
    <div className={styles.darkContainer}>
      <div className={styles.enterpriseHeading}>
        <p className={styles.purpleEyebrow}>{t('marketing.home.enterprise.eyebrow')}</p>
        <h2>{t('marketing.home.enterprise.titleLead')}<br /><span className={styles.gradientText}>{t('marketing.home.enterprise.titleAccent')}</span> {t('marketing.home.enterprise.titleTail')}</h2>
        <p>{t('marketing.home.enterprise.body')}</p>
      </div>
      <div className={styles.enterpriseGrid}>
        {cards.map((card, index) => {
          const Icon = enterpriseIcons[index]
          return <article key={card.title}><span><Icon aria-hidden="true" /></span><h3>{card.title}</h3><p>{card.body}</p></article>
        })}
      </div>
      <div className={styles.enterpriseCta}>
        <div><h3>{t('marketing.home.enterprise.ctaTitle')}</h3><p>{t('marketing.home.enterprise.ctaBody')}</p></div>
        <ActionLink href={marketingLinks.demo} primary>{t('marketing.home.enterprise.cta')}</ActionLink>
      </div>
    </div>
  </section>
}

function TestimonialVisual({ index, name }: { index: number; name: string }) {
  const visual = testimonialVisuals[index]
  if (visual.kind === 'logo') return <Image className={styles.testimonialLogo} src={visual.asset} width={124} height={36} alt={name} />
  return <Image className={styles.testimonialAvatar} src={visual.asset} width={48} height={48} alt={name} />
}

function SocialProofSection() {
  const { t } = useTranslation()
  const stats = t('marketing.home.social.stats', { returnObjects: true }) as unknown as Stat[]
  const testimonials = t('marketing.home.social.testimonials', { returnObjects: true }) as unknown as Testimonial[]

  return <section className={styles.socialSection} data-reveal>
    <div className={styles.socialHeading}>
      <h2>{t('marketing.home.social.titleLead')} <span className={styles.gradientText}>{t('marketing.home.social.titleAccent')}</span></h2>
      <p>{t('marketing.home.social.body')}</p>
    </div>
    <div className={styles.statsRow}>{stats.map((stat) => <div key={stat.value}><strong>{stat.value}</strong><p>{stat.label}</p></div>)}</div>
    <div className={styles.testimonialGrid}>
      {testimonials.map((testimonial, index) => <figure key={testimonial.name} data-featured={index < 2}>
        <figcaption>
          <TestimonialVisual index={index} name={testimonial.name} />
          <div><strong>{testimonial.name}</strong><code>{testimonial.role}</code><a href={marketingLinks.github} target="_blank" rel="noreferrer">{testimonial.handle}</a></div>
        </figcaption>
        <blockquote>{testimonial.quote}</blockquote>
      </figure>)}
    </div>
  </section>
}

function AgentCtaSection() {
  const { t } = useTranslation()
  const actions = [
    { label: t('marketing.home.agent.chatgpt'), href: marketingLinks.chatgpt, Icon: Sparkles },
    { label: t('marketing.home.agent.claude'), href: marketingLinks.claude, Icon: Terminal },
    { label: t('marketing.home.agent.perplexity'), href: marketingLinks.perplexity, Icon: Search },
  ] as const

  return <section className={styles.agentSection} data-reveal>
    <div className={styles.agentAura} aria-hidden="true" />
    <h2>{t('marketing.home.agent.title')}</h2>
    <p>{t('marketing.home.agent.body')}</p>
    <div>{actions.map(({ label, href, Icon }) => <a href={href} target="_blank" rel="noreferrer" key={label}><Icon aria-hidden="true" />{label}</a>)}</div>
  </section>
}

function HomeSectionRenderer({ section }: { section: HomeSection }) {
  if (section.type === 'hero') return <HeroSection />
  if (section.type === 'logoGrid') return <LogoGridSection />
  if (section.type === 'comparison') return <ComparisonSection />
  if (section.type === 'manifestGraph') return <ManifestGraphSection />
  if (section.type === 'pipeline') return <PipelineSection />
  if (section.type === 'supplyChain') return <SupplyChainSection />
  if (section.type === 'enterprise') return <EnterpriseSection />
  if (section.type === 'socialProof') return <SocialProofSection />
  return <AgentCtaSection />
}

export function SynqHome() {
  return <>{homeSections.map((section) => <HomeSectionRenderer section={section} key={section.type} />)}</>
}
