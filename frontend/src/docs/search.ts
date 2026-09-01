import type { DocumentationSearchRecord } from './types'

function includesEveryToken(value: string, tokens: string[]) {
  const normalized = value.toLocaleLowerCase()
  return tokens.every((token) => normalized.includes(token))
}

export function searchDocumentation(records: DocumentationSearchRecord[], query: string) {
  const tokens = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean)
  if (tokens.length === 0) return []
  return records
    .map((record) => {
      const title = record.title.toLocaleLowerCase()
      const headingText = record.headings.join(' ').toLocaleLowerCase()
      let score = 0
      if (includesEveryToken(title, tokens)) score += 12
      if (includesEveryToken(record.description, tokens)) score += 6
      if (includesEveryToken(headingText, tokens)) score += 4
      if (includesEveryToken(record.content, tokens)) score += 1
      return { record, score }
    })
    .filter((result) => result.score > 0)
    .sort((left, right) => right.score - left.score || left.record.order - right.record.order)
    .map((result) => result.record)
}
