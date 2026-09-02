import type { DocumentationSearchHit, DocumentationSearchRecord } from './types'

const SEARCH_STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'can', 'do', 'for', 'how', 'i', 'in', 'is', 'it', 'my', 'of', 'on', 'or', 'the', 'to', 'what', 'where', 'with',
  'в', 'где', 'для', 'и', 'как', 'мне', 'мой', 'на', 'по', 'с', 'что', 'это',
])

function normalizeSearchValue(value: string) {
  return value.normalize('NFKD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase()
}

function tokenize(value: string) {
  const tokens = normalizeSearchValue(value).match(/[\p{L}\p{N}]+/gu) ?? []
  const meaningfulTokens = tokens.filter((token) => token.length > 1 && !SEARCH_STOP_WORDS.has(token))
  return [...new Set(meaningfulTokens.length > 0 ? meaningfulTokens : tokens)]
}

function matchingTokens(value: string, tokens: string[]) {
  const normalized = normalizeSearchValue(value)
  return tokens.filter((token) => normalized.includes(token))
}

function bestHeading(headings: string[], tokens: string[]) {
  return headings
    .map((heading) => ({ heading, matches: matchingTokens(heading, tokens).length }))
    .filter(({ matches }) => matches > 0)
    .sort((left, right) => right.matches - left.matches)[0]
}

function cleanExcerptSource(value: string) {
  return value
    .replace(/::+\w*(?:\{[^}]*\})?/g, ' ')
    .replace(/\[([^\]]+)]\([^)]+\)/g, '$1')
    .replace(/[`*_#>|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function createExcerpt(content: string, fallback: string, tokens: string[]) {
  const source = cleanExcerptSource(content) || cleanExcerptSource(fallback)
  if (!source) return ''
  const normalized = normalizeSearchValue(source)
  const candidates = tokens
    .map((token) => normalized.indexOf(token))
    .filter((position) => position >= 0)
  const matchPosition = candidates.length > 0 ? Math.min(...candidates) : 0
  const targetStart = Math.max(0, matchPosition - 76)
  const targetEnd = Math.min(source.length, targetStart + 240)
  const leadingSpace = targetStart > 0 ? source.indexOf(' ', targetStart) : 0
  const trailingSpace = targetEnd < source.length ? source.lastIndexOf(' ', targetEnd) : source.length
  const start = leadingSpace >= 0 ? leadingSpace : targetStart
  const end = trailingSpace > start ? trailingSpace : targetEnd
  const excerpt = source.slice(start, end).trim()
  return `${start > 0 ? '…' : ''}${excerpt}${end < source.length ? '…' : ''}`
}

export function searchDocumentation(records: DocumentationSearchRecord[], query: string): DocumentationSearchHit[] {
  const tokens = tokenize(query)
  if (tokens.length === 0) return []
  const normalizedQuery = normalizeSearchValue(query.trim())

  return records
    .map((record) => {
      const titleMatches = matchingTokens(record.title, tokens)
      const descriptionMatches = matchingTokens(record.description, tokens)
      const headingMatch = bestHeading(record.headings, tokens)
      const contentMatches = matchingTokens(record.content, tokens)
      const matchedTokens = new Set([
        ...titleMatches,
        ...descriptionMatches,
        ...(headingMatch ? matchingTokens(headingMatch.heading, tokens) : []),
        ...contentMatches,
      ])
      const normalizedTitle = normalizeSearchValue(record.title)
      const normalizedDescription = normalizeSearchValue(record.description)
      const normalizedHeadings = normalizeSearchValue(record.headings.join(' '))
      let score = titleMatches.length * 18
        + descriptionMatches.length * 8
        + (headingMatch?.matches ?? 0) * 12
        + contentMatches.length * 2
        + (matchedTokens.size / tokens.length) * 10
      if (normalizedQuery && normalizedTitle.includes(normalizedQuery)) score += 24
      if (normalizedQuery && normalizedDescription.includes(normalizedQuery)) score += 12
      if (normalizedQuery && normalizedHeadings.includes(normalizedQuery)) score += 16

      return {
        record,
        matchedHeading: headingMatch?.heading,
        excerpt: createExcerpt(record.content, record.description, tokens),
        score,
      }
    })
    .filter((result) => result.score > 0)
    .sort((left, right) => right.score - left.score || left.record.order - right.record.order)
}
