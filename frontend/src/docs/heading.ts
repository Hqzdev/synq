import type { DocumentationHeading } from './types'

export function cleanDocumentationHeading(source: string) {
  return source
    .replace(/\[([^\]]+)]\([^)]+\)/g, '$1')
    .replace(/[`*_~]/g, '')
    .replace(/<[^>]+>/g, '')
    .trim()
}

export function documentationHeadingId(source: string) {
  return cleanDocumentationHeading(source)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-') || 'section'
}

export function extractDocumentationHeadings(markdown: string): DocumentationHeading[] {
  const headings: DocumentationHeading[] = []
  let fenced = false
  for (const line of markdown.split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) {
      fenced = !fenced
      continue
    }
    if (fenced) continue
    const match = /^(##|###)\s+(.+)$/.exec(line)
    if (!match) continue
    const title = cleanDocumentationHeading(match[2])
    headings.push({ id: documentationHeadingId(title), title, level: match[1].length as 2 | 3 })
  }
  return headings
}
