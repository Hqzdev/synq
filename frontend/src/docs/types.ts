export type DocumentationSection = {
  id: string
  title: string
  description: string
  order: number
}

export type DocumentationArticleMetadata = {
  sectionId: string
  slug: string
  title: string
  description: string
  order: number
}

export type DocumentationHeading = {
  id: string
  title: string
  level: 2 | 3
}

export type DocumentationDocument = DocumentationArticleMetadata & {
  markdown: string
  headings: DocumentationHeading[]
}

export type DocumentationSearchRecord = DocumentationArticleMetadata & {
  headings: string[]
  content: string
}

export type DocumentationAdjacent = {
  previous?: DocumentationArticleMetadata
  next?: DocumentationArticleMetadata
}
