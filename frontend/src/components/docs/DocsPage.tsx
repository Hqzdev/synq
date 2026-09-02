'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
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
  Send,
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
  const [searchStatus, setSearchStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const [askOpen, setAskOpen] = useState(false)
  const [askQuery, setAskQuery] = useState('')
  const [askSubmittedQuery, setAskSubmittedQuery] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [pageCopied, setPageCopied] = useState(false)
  const [activeHeading, setActiveHeading] = useState(article.headings[0]?.id ?? '')
  const searchLoadedRef = useRef(false)
  const searchRequestRef = useRef<Promise<void> | null>(null)
  const askButtonRef = useRef<HTMLButtonElement>(null)
  const askInputRef = useRef<HTMLTextAreaElement>(null)
  const askPanelRef = useRef<HTMLElement>(null)

  const searchResults = useMemo(
    () => searchDocumentation(searchRecords, searchQuery).slice(0, 9),
    [searchQuery, searchRecords],
  )

  const askResults = useMemo(
    () => searchDocumentation(searchRecords, askSubmittedQuery).slice(0, 8),
    [askSubmittedQuery, searchRecords],
  )

  const loadSearchRecords = useCallback(() => {
    if (searchLoadedRef.current) return Promise.resolve()
    if (searchRequestRef.current) return searchRequestRef.current
    setSearchStatus('loading')
    const request = apiClient
      .get<DocumentationSearchRecord[]>('/docs/search-index', { baseURL: window.location.origin })
      .then((response) => {
        setSearchRecords(response.data)
        setSearchStatus('ready')
        searchLoadedRef.current = true
      })
      .catch(() => {
        setSearchRecords([])
        setSearchStatus('error')
      })
      .finally(() => {
        searchRequestRef.current = null
      })
    searchRequestRef.current = request
    return request
  }, [])

  const openSearch = useCallback(() => {
    setAskOpen(false)
    setSearchOpen(true)
    void loadSearchRecords()
  }, [loadSearchRecords])

  const openAsk = useCallback(() => {
    setSearchOpen(false)
    setSidebarOpen(false)
    setAskOpen(true)
    void loadSearchRecords()
  }, [loadSearchRecords])

  const closeAsk = useCallback(() => {
    setAskOpen(false)
    window.requestAnimationFrame(() => askButtonRef.current?.focus())
  }, [])

  const submitAsk = useCallback((event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const query = askQuery.trim()
    if (!query || searchStatus !== 'ready') return
    setAskSubmittedQuery(query)
    setAskQuery('')
  }, [askQuery, searchStatus])

  const handleAskPanelKeyDown = useCallback((event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Tab') return
    const focusable = Array.from(
      askPanelRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), textarea:not([disabled])') ?? [],
    )
    if (focusable.length === 0) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }, [])

  useEffect(() => setMounted(true), [])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        openSearch()
      }
      if (event.key === 'Escape') {
        if (askOpen) {
          closeAsk()
          return
        }
        setSearchOpen(false)
        setSidebarOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [askOpen, closeAsk, openSearch])

  useEffect(() => {
    if (!askOpen) return
    window.requestAnimationFrame(() => askInputRef.current?.focus())
  }, [askOpen])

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

      <button
        ref={askButtonRef}
        className={styles.askButton}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={askOpen}
        onClick={openAsk}
      >
        {labels.askSynq}
      </button>

      {askOpen && (
        <section
          ref={askPanelRef}
          className={styles.askPanel}
          role="dialog"
          aria-labelledby="docs-ask-title"
          onKeyDown={handleAskPanelKeyDown}
        >
          <header className={styles.askPanelHeader}>
            <div className={styles.askIdentity}>
              <span className={styles.askIdentityMark}><BrandMark /></span>
              <div>
                <h2 id="docs-ask-title">{labels.askTitle}</h2>
                <span>{labels.askEyebrow}</span>
              </div>
            </div>
            <button type="button" aria-label={labels.askClose} onClick={closeAsk}><X aria-hidden="true" size={18} /></button>
          </header>

          <div className={styles.askConversation} aria-live="polite">
            <div className={`${styles.askMessage} ${styles.askMessageAssistant}`}>
              <span className={styles.askAvatar}><BrandMark /></span>
              <div className={styles.askBubble}>
                <strong>{labels.askGreeting}</strong>
                <p>{labels.askDescription}</p>
              </div>
            </div>

            {askSubmittedQuery && (
              <div className={`${styles.askMessage} ${styles.askMessageUser}`}>
                <div className={styles.askBubble}><p>{askSubmittedQuery}</p></div>
              </div>
            )}

            {searchStatus === 'loading' && (
              <div className={`${styles.askMessage} ${styles.askMessageAssistant}`}>
                <span className={styles.askAvatar}><BrandMark /></span>
                <div className={styles.askBubble}><p>{labels.askLoading}</p></div>
              </div>
            )}

            {searchStatus === 'error' && (
              <div className={`${styles.askMessage} ${styles.askMessageAssistant}`}>
                <span className={styles.askAvatar}><BrandMark /></span>
                <div className={styles.askBubble}>
                  <p>{labels.askError}</p>
                  <button type="button" onClick={() => void loadSearchRecords()}>{labels.askRetry}</button>
                </div>
              </div>
            )}

            {searchStatus === 'ready' && askSubmittedQuery && askResults.length === 0 && (
              <div className={`${styles.askMessage} ${styles.askMessageAssistant}`}>
                <span className={styles.askAvatar}><BrandMark /></span>
                <div className={styles.askBubble}><p>{labels.askNoMatches}</p></div>
              </div>
            )}

            {searchStatus === 'ready' && askResults.length > 0 && (
              <div className={`${styles.askMessage} ${styles.askMessageAssistant}`}>
                <span className={styles.askAvatar}><BrandMark /></span>
                <div className={`${styles.askBubble} ${styles.askResults}`}>
                  <div className={styles.askResultsHeader}>
                    <h3>{labels.askResults}</h3>
                    <span>{askResults.length} {labels.askResultCount}</span>
                  </div>
                  <div className={styles.askResultList}>
                    {askResults.map((result) => {
                      const headingHash = result.matchedHeading ? `#${documentationHeadingId(result.matchedHeading)}` : ''
                      return (
                        <Link href={`/docs/${result.record.slug}${headingHash}`} key={result.record.slug} onClick={closeAsk}>
                          <span className={styles.askResultTitle}>{result.record.title}<ArrowRight aria-hidden="true" size={15} /></span>
                          {result.matchedHeading && <small>{labels.askMatchedSection}: {result.matchedHeading}</small>}
                          <p>{result.excerpt}</p>
                        </Link>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          <form className={styles.askComposer} onSubmit={submitAsk}>
            <div className={styles.askComposerField}>
              <label className={styles.srOnly} htmlFor="docs-ask-query">{labels.askTitle}</label>
              <textarea
                ref={askInputRef}
                id="docs-ask-query"
                rows={1}
                value={askQuery}
                placeholder={labels.askPlaceholder}
                onChange={(event) => setAskQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                    event.preventDefault()
                    event.currentTarget.form?.requestSubmit()
                  }
                }}
              />
              <button
                type="submit"
                aria-label={labels.askSubmit}
                title={labels.askSubmit}
                disabled={!askQuery.trim() || searchStatus !== 'ready'}
              >
                <Send aria-hidden="true" size={17} />
              </button>
            </div>
            <span>{labels.askHint}</span>
          </form>
        </section>
      )}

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
              {searchStatus === 'error' && <p>{labels.askError}</p>}
              {searchStatus === 'ready' && !searchQuery && <p>{labels.searchHint}</p>}
              {searchStatus === 'ready' && searchQuery && searchResults.length === 0 && <p>{labels.noMatches}</p>}
              {searchResults.map((result) => (
                <Link href={`/docs/${result.record.slug}`} key={result.record.slug} onClick={() => setSearchOpen(false)}>
                  <FileText aria-hidden="true" size={17} />
                  <span><strong>{result.record.title}</strong><small>{result.record.description}</small></span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
