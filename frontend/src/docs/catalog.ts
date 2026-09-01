import fs from 'node:fs'
import path from 'node:path'
import { extractDocumentationHeadings } from './heading'
import { documentationManifest, documentationSections } from './manifest'
import type {
  DocumentationAdjacent,
  DocumentationArticleMetadata,
  DocumentationDocument,
  DocumentationSearchRecord,
  DocumentationSection,
} from './types'

const linkAliases: Record<string, string> = {
  'adding-sources': 'add-sources',
  'ai-chat-issues': 'troubleshooting',
  'ai-context-rag': 'ai-context-rag',
  'ai-providers': 'choose-a-provider',
  'api-configuration': 'register-models',
  'api-reference': 'api-and-mcp',
  advanced: 'maintenance',
  architecture: 'architecture',
  'chat-effectively': 'ask-with-evidence',
  'chat-vs-transformations': 'chat-ask-transformations',
  citations: 'work-with-citations',
  'connection-issues': 'troubleshooting',
  'creating-podcasts': 'create-podcasts',
  database: 'back-up-and-upgrade',
  'docker-compose': 'install-synq',
  'environment-reference': 'environment-reference',
  faq: 'troubleshooting',
  'from-source': 'install-synq',
  index: 'welcome',
  'interface-overview': 'create-your-workspace',
  'local-stt': 'embeddings-and-audio',
  'local-tts': 'embeddings-and-audio',
  'mcp-integration': 'api-and-mcp',
  'notebooks-sources-notes': 'sources-notebooks-notes',
  ollama: 'use-local-models',
  omlx: 'openai-compatible',
  'openai-compatible': 'openai-compatible',
  'podcasts-explained': 'create-podcasts',
  'quick-fixes': 'troubleshooting',
  'quick-start-cloud': 'choose-your-setup',
  'quick-start-external-ollama': 'use-local-models',
  'quick-start-local': 'use-local-models',
  'quick-start-openai': 'quickstart',
  'reverse-proxy': 'self-host-synq',
  search: 'search-your-sources',
  security: 'secure-your-installation',
  'single-container': 'choose-your-setup',
  transformations: 'run-transformations',
  'working-with-notes': 'create-notes',
}

function markdownToSearchText(markdown: string) {
  return markdown
    .replace(/```[\s\S]*?```|~~~[\s\S]*?~~~/g, ' ')
    .replace(/\[([^\]]+)]\([^)]+\)/g, '$1')
    .replace(/[#>*_`~|-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export class DocumentationRepository {
  readonly sections: readonly DocumentationSection[]
  readonly manifest: readonly DocumentationArticleMetadata[]
  private readonly contentDirectory: string
  private readonly documentCache = new Map<string, DocumentationDocument>()

  constructor(
    sections: readonly DocumentationSection[] = documentationSections,
    manifest: readonly DocumentationArticleMetadata[] = documentationManifest,
    contentDirectory = path.join(process.cwd(), 'content', 'docs'),
  ) {
    this.sections = [...sections].sort((left, right) => left.order - right.order)
    this.manifest = [...manifest].sort((left, right) => left.order - right.order)
    this.contentDirectory = contentDirectory
    this.validate()
  }

  getArticle(slug = 'welcome') {
    return this.manifest.find((article) => article.slug === slug)
  }

  getDocument(slug = 'welcome') {
    const metadata = this.getArticle(slug)
    if (!metadata) return undefined
    const cached = this.documentCache.get(metadata.slug)
    if (cached) return cached
    const rawMarkdown = this.readMarkdown(metadata.slug)
    const markdown = this.normalizeMarkdown(rawMarkdown, metadata)
    const document = { ...metadata, markdown, headings: extractDocumentationHeadings(markdown) }
    this.documentCache.set(metadata.slug, document)
    return document
  }

  getSectionArticles(sectionId: string) {
    return this.manifest.filter((article) => article.sectionId === sectionId)
  }

  getAdjacent(slug: string): DocumentationAdjacent {
    const index = this.manifest.findIndex((article) => article.slug === slug)
    return {
      previous: index > 0 ? this.manifest[index - 1] : undefined,
      next: index >= 0 && index < this.manifest.length - 1 ? this.manifest[index + 1] : undefined,
    }
  }

  getSearchIndex(): DocumentationSearchRecord[] {
    return this.manifest.map((metadata) => {
      const document = this.getDocument(metadata.slug)
      if (!document) throw new Error(`Missing document for ${metadata.slug}`)
      return {
        ...metadata,
        headings: document.headings.map((heading) => heading.title),
        content: markdownToSearchText(document.markdown),
      }
    })
  }

  getWordCount(slug: string) {
    return this.readMarkdown(slug).split(/\s+/).filter(Boolean).length
  }

  getBrokenInternalLinks() {
    const slugs = new Set(this.manifest.map((article) => article.slug))
    const broken: string[] = []
    for (const article of this.manifest) {
      const document = this.getDocument(article.slug)
      if (!document) continue
      for (const match of document.markdown.matchAll(/\]\(\/docs\/([^#)]+)(?:#[^)]+)?\)/g)) {
        if (!slugs.has(match[1])) broken.push(`${article.slug}:${match[1]}`)
      }
    }
    return broken
  }

  private validate() {
    this.validateUnique(this.sections.map((section) => section.id), 'section id')
    this.validateUnique(this.sections.map((section) => section.order), 'section order')
    this.validateUnique(this.manifest.map((article) => article.slug), 'article slug')
    this.validateUnique(this.manifest.map((article) => article.order), 'article order')
    const sectionIds = new Set(this.sections.map((section) => section.id))
    this.manifest.forEach((article, index) => {
      if (article.order !== index) throw new Error(`Documentation order must be contiguous at ${article.slug}`)
      if (!sectionIds.has(article.sectionId)) throw new Error(`Unknown section ${article.sectionId} for ${article.slug}`)
      const filePath = path.join(this.contentDirectory, `${article.slug}.md`)
      if (!fs.existsSync(filePath)) throw new Error(`Missing documentation file ${filePath}`)
      if (!fs.readFileSync(filePath, 'utf8').trim()) throw new Error(`Empty documentation file ${filePath}`)
    })
  }

  private validateUnique(values: readonly (string | number)[], label: string) {
    if (new Set(values).size !== values.length) throw new Error(`Duplicate documentation ${label}`)
  }

  private readMarkdown(slug: string) {
    return fs.readFileSync(path.join(this.contentDirectory, `${slug}.md`), 'utf8').trim()
  }

  private normalizeMarkdown(markdown: string, metadata: DocumentationArticleMetadata) {
    const withoutRepeatedDescription = markdown.startsWith(metadata.description)
      ? markdown.slice(metadata.description.length).trimStart()
      : markdown
    return withoutRepeatedDescription.replace(/\]\(([^)\s]+)\)/g, (link, href: string) => {
      if (/^(https?:|mailto:|#|\/)/.test(href)) return link
      const [target, hash = ''] = href.split('#')
      if (target.endsWith('.md')) {
        const alias = path.posix.basename(target, '.md')
        const slug = linkAliases[alias]
        if (slug) return `](/docs/${slug}${hash ? `#${hash}` : ''})`
      }
      const repositoryPath = target.replace(/^(\.\.\/)+/, '')
      return `](https://github.com/lfnovo/open-notebook/blob/main/${repositoryPath}${hash ? `#${hash}` : ''})`
    })
  }
}

export const documentationRepository = new DocumentationRepository()

export type {
  DocumentationAdjacent,
  DocumentationArticleMetadata,
  DocumentationDocument,
  DocumentationHeading,
  DocumentationSearchRecord,
  DocumentationSection,
} from './types'
