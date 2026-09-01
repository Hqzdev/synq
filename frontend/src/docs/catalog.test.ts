import { describe, expect, it } from 'vitest'
import { documentationRepository } from './catalog'
import { searchDocumentation } from './search'

describe('DocumentationRepository', () => {
  it('opens the welcome page by default', () => {
    expect(documentationRepository.getDocument()?.slug).toBe('welcome')
  })

  it('contains 32 ordered articles with unique slugs and titles', () => {
    const slugs = documentationRepository.manifest.map((article) => article.slug)
    const titles = documentationRepository.manifest.map((article) => article.title)
    expect(slugs).toHaveLength(32)
    expect(new Set(slugs).size).toBe(slugs.length)
    expect(new Set(titles).size).toBe(titles.length)
    expect(documentationRepository.manifest.map((article) => article.order)).toEqual(
      Array.from({ length: 32 }, (_, index) => index),
    )
  })

  it('keeps every article inside the requested content range', () => {
    const counts = documentationRepository.manifest.map((article) => ({
      slug: article.slug,
      words: documentationRepository.getWordCount(article.slug),
    }))
    const quickstart = counts.find((article) => article.slug === 'quickstart')
    expect(quickstart?.words).toBeGreaterThanOrEqual(600)
    expect(quickstart?.words).toBeLessThanOrEqual(900)
    counts.filter((article) => article.slug !== 'quickstart').forEach((article) => {
      expect(article.words, article.slug).toBeGreaterThanOrEqual(800)
      expect(article.words, article.slug).toBeLessThanOrEqual(1600)
    })
    const total = counts.reduce((sum, article) => sum + article.words, 0)
    expect(total).toBeGreaterThanOrEqual(30000)
    expect(total).toBeLessThanOrEqual(40000)
  })

  it('keeps adjacent documentation pages available', () => {
    const adjacent = documentationRepository.getAdjacent('install-synq')
    expect(adjacent.previous?.slug).toBe('choose-your-setup')
    expect(adjacent.next?.slug).toBe('create-your-workspace')
  })

  it('builds headings and resolves internal links', () => {
    documentationRepository.manifest.forEach((article) => {
      expect(documentationRepository.getDocument(article.slug)?.headings.length, article.slug).toBeGreaterThan(0)
    })
    expect(documentationRepository.getBrokenInternalLinks()).toEqual([])
  })

  it('contains no previous product branding', () => {
    documentationRepository.manifest.forEach((article) => {
      const document = documentationRepository.getDocument(article.slug)
      expect(document?.markdown).not.toMatch(/Open Notebook/i)
    })
  })

  it('finds provider setup guides from the lazy search index', () => {
    const results = searchDocumentation(documentationRepository.getSearchIndex(), 'OpenAI credential')
    expect(results.map((article) => article.slug)).toContain('connect-openai')
  })
})
