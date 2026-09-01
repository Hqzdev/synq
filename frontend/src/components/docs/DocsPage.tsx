'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useState } from 'react'
import ReactMarkdown, { type Components } from 'react-markdown'
import remarkDirective from 'remark-directive'
import remarkGfm from 'remark-gfm'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clipboard,
  FileText,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react'
import { BrandMark } from '@/components/brand/BrandLogo'
import type {
  DocumentationAdjacent,
  DocumentationArticleMetadata,
  DocumentationDocument,
  DocumentationSearchRecord,
  DocumentationSection,
} from '@/docs/types'
import { documentationHeadingId } from '@/docs/heading'
import { searchDocumentation } from '@/docs/search'
import { apiClient } from '@/lib/api/client'
import { useTheme } from '@/lib/stores/theme-store'
import { documentationCopy } from '@/lib/locales/documentation'
import {
  DocumentationApi,
  DocumentationCallout,
  DocumentationCodeBlock,
  DocumentationColumn,
  DocumentationColumns,
  DocumentationSteps,
  DocumentationTab,
  DocumentationTabs,
  remarkDocumentationDirectives,
  textFromReactNode,
} from './blocks'
import styles from './docs.module.css'

type DocsPageProps = {
  article: DocumentationDocument
  manifest: readonly DocumentationArticleMetadata[]
  sections: readonly DocumentationSection[]
  adjacent: DocumentationAdjacent
}

export function DocsPage({ article, manifest, sections, adjacent }: DocsPageProps) {
  const labels = documentationCopy
  const { isDark, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchRecords, setSearchRecords] = useState<DocumentationSearchRecord[]>([])
  const [searchStatus, setSearchStatus] = useState<'idle' | 'loading' | 'ready'>('idle')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [pageCopied, setPageCopied] = useState(false)
  const [activeHeading, setActiveHeading] = useState(article.headings[0]?.id ?? '')

  const searchResults = useMemo(
    () => searchDocumentation(searchRecords, searchQuery).slice(0, 9),
    [searchQuery, searchRecords],
  )

  const openSearch = useCallback(() => {
    setSearchOpen(true)
    if (searchStatus !== 'idle') return
    setSearchStatus('loading')
    void apiClient
      .get<DocumentationSearchRecord[]>('/docs/search-index', { baseURL: window.location.origin })
      .then((response) => setSearchRecords(response.data))
      .catch(() => setSearchRecords([]))
      .finally(() => setSearchStatus('ready'))
  }, [searchStatus])

  useEffect(() => setMounted(true), [])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        openSearch()
      }
      if (event.key === 'Escape') {
        setSearchOpen(false)
        setSidebarOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [openSearch])

  useEffect(() => {
    if (!searchOpen && !sidebarOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [searchOpen, sidebarOpen])

  useEffect(() => {
    const updateActiveHeading = () => {
      let current = article.headings[0]?.id ?? ''
      for (const heading of article.headings) {
        const element = document.getElementById(heading.id)
        if (!element || element.getBoundingClientRect().top > 128) break
        current = heading.id
      }
      setActiveHeading(current)
    }
    updateActiveHeading()
    window.addEventListener('scroll', updateActiveHeading, { passive: true })
    return () => window.removeEventListener('scroll', updateActiveHeading)
  }, [article.headings])

  const copyPage = async () => {
    await navigator.clipboard.writeText(`# ${article.title}\n\n${article.description}\n\n${article.markdown}`)
    setPageCopied(true)
    window.setTimeout(() => setPageCopied(false), 1600)
  }

  const closeSidebar = () => setSidebarOpen(false)
  const toggleTheme = () => setTheme(isDark ? 'light' : 'dark')

  return (
    <main className={styles.docs}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link className={styles.brand} href="/" aria-label={labels.brand}>
            <BrandMark className={styles.brandMark} priority />
            <span>{labels.brand}</span>
          </Link>

          <nav className={styles.primaryNav} aria-label={labels.headerNavigation}>
            <Link href="/">{labels.home}</Link>
            <Link href="/developers/api">{labels.api}</Link>
            <Link href="/product/notebooks">{labels.product}</Link>
            <Link className={styles.activeNav} href="/docs" aria-current="page">{labels.docs}</Link>
            <Link href="/community"><span>{labels.resources}</span><ChevronDown aria-hidden="true" size={14} /></Link>
          </nav>

          <div className={styles.headerActions}>
            <button className={styles.searchButton} type="button" onClick={openSearch}>
              <span>{labels.search}</span>
              <Search aria-hidden="true" size={18} />
            </button>
            <Link className={styles.openButton} href="/login">
              <span>{labels.openSynq}</span>
              <ArrowUpRight aria-hidden="true" size={15} />
            </Link>
            <button className={styles.themeButton} type="button" aria-label={labels.switchTheme} title={labels.switchTheme} onClick={toggleTheme}>
              {mounted && isDark ? <Sun aria-hidden="true" size={19} /> : <Moon aria-hidden="true" size={19} />}
            </button>
            <button className={styles.menuButton} type="button" aria-label={labels.openNavigation} onClick={() => setSidebarOpen(true)}>
              <Menu aria-hidden="true" size={20} />
            </button>
          </div>
        </div>
      </header>

      <button className={`${styles.drawerBackdrop} ${sidebarOpen ? styles.drawerBackdropOpen : ''}`} type="button" aria-label={labels.closeNavigation} onClick={closeSidebar} />

      <div className={styles.layout}>
        <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ''}`} aria-label={labels.navigation}>
          <div className={styles.drawerHeader}>
            <span>{labels.docs}</span>
            <button type="button" aria-label={labels.closeNavigation} onClick={closeSidebar}><X aria-hidden="true" size={20} /></button>
          </div>
          {sections.map((section) => (
            <section className={styles.navigationGroup} key={section.id}>
              <h2>{section.title}</h2>
              <nav>
                {manifest.filter((item) => item.sectionId === section.id).map((item) => (
                  <Link
                    className={item.slug === article.slug ? styles.currentPage : ''}
                    href={`/docs/${item.slug}`}
                    aria-current={item.slug === article.slug ? 'page' : undefined}
                    key={item.slug}
                    onClick={closeSidebar}
                  >
                    {item.title}
                  </Link>
                ))}
              </nav>
            </section>
          ))}
        </aside>

        <article className={styles.article}>
          <header className={styles.articleHeader}>
            <h1>{article.title}</h1>
            <p>{article.description}</p>
          </header>

          <div className={styles.markdown}>
            <ReactMarkdown
              remarkPlugins={[remarkGfm, remarkDirective, remarkDocumentationDirectives]}
              components={{
                h2: ({ children }) => <h2 id={documentationHeadingId(textFromReactNode(children))}>{children}</h2>,
                h3: ({ children }) => <h3 id={documentationHeadingId(textFromReactNode(children))}>{children}</h3>,
                a: ({ href, children }) => href?.startsWith('/')
                  ? <Link href={href}>{children}</Link>
                  : <a href={href} target="_blank" rel="noreferrer">{children}</a>,
                pre: ({ children }) => <DocumentationCodeBlock>{children}</DocumentationCodeBlock>,
                table: ({ children }) => <div className={styles.tableWrap}><table>{children}</table></div>,
                'docs-api': DocumentationApi,
                'docs-callout': DocumentationCallout,
                'docs-column': DocumentationColumn,
                'docs-columns': DocumentationColumns,
                'docs-steps': DocumentationSteps,
                'docs-tab': DocumentationTab,
                'docs-tabs': DocumentationTabs,
              } as Components}
            >
              {article.markdown}
            </ReactMarkdown>
          </div>

          <nav className={styles.adjacent} aria-label={labels.articleNavigation}>
            {adjacent.previous ? (
              <Link href={`/docs/${adjacent.previous.slug}`}>
                <ArrowLeft aria-hidden="true" size={17} />
                <span><small>{labels.previous}</small>{adjacent.previous.title}</span>
              </Link>
            ) : <span />}
            {adjacent.next ? (
              <Link href={`/docs/${adjacent.next.slug}`}>
                <span><small>{labels.next}</small>{adjacent.next.title}</span>
                <ArrowRight aria-hidden="true" size={17} />
              </Link>
            ) : <span />}
          </nav>
        </article>

        <aside className={styles.outline} aria-label={labels.onThisPage}>
          <span className={styles.srOnly}>{labels.onThisPage}</span>
          <nav>
            {article.headings.map((heading, index) => (
              <a
                className={`${heading.level === 3 ? styles.outlineNested : ''} ${activeHeading === heading.id ? styles.activeHeading : ''}`}
                href={`#${heading.id}`}
                key={`${heading.id}-${index}`}
              >
                {heading.title}
              </a>
            ))}
          </nav>
          <button className={styles.copyPageButton} type="button" onClick={copyPage}>
            {pageCopied ? <Check aria-hidden="true" size={16} /> : <Clipboard aria-hidden="true" size={16} />}
            <span>{pageCopied ? labels.copied : labels.copyPage}</span>
          </button>
        </aside>
      </div>

      <Link className={styles.askButton} href="/search">{labels.askSynq}</Link>

      {searchOpen && (
        <div className={styles.searchOverlay} role="dialog" aria-modal="true" aria-label={labels.searchDialog} onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSearchOpen(false)
        }}>
          <div className={styles.searchPanel}>
            <div className={styles.searchInput}>
              <Search aria-hidden="true" size={19} />
              <input
                autoFocus
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder={labels.searchPlaceholder}
              />
              <button type="button" aria-label={labels.closeSearch} onClick={() => setSearchOpen(false)}><X aria-hidden="true" size={18} /></button>
            </div>
            <div className={styles.searchResults}>
              {searchStatus === 'loading' && <p>{labels.loadingSearch}</p>}
              {searchStatus === 'ready' && !searchQuery && <p>{labels.searchHint}</p>}
              {searchStatus === 'ready' && searchQuery && searchResults.length === 0 && <p>{labels.noMatches}</p>}
              {searchResults.map((result) => (
                <Link href={`/docs/${result.slug}`} key={result.slug} onClick={() => setSearchOpen(false)}>
                  <FileText aria-hidden="true" size={17} />
                  <span><strong>{result.title}</strong><small>{result.description}</small></span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
