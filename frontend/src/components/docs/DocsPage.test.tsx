import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DocsPage } from './DocsPage'
import { extractDocumentationHeadings } from '@/docs/heading'
import { documentationManifest, documentationSections } from '@/docs/manifest'
import { apiClient } from '@/lib/api/client'
import type { DocumentationDocument, DocumentationSearchRecord } from '@/docs/types'

vi.mock('@/lib/api/client', () => ({
  apiClient: { get: vi.fn() },
}))

const markdown = `## Start here

Run the stack and confirm the services are ready.

\`\`\`bash
make start-all
\`\`\`

## Verify the result

Open SYNQ and inspect the result.`

const article: DocumentationDocument = {
  ...documentationManifest[0],
  markdown,
  headings: extractDocumentationHeadings(markdown),
}

const searchRecord: DocumentationSearchRecord = {
  ...documentationManifest[17],
  headings: ['Text search', 'Semantic search'],
  content: 'Find evidence with exact and semantic retrieval.',
}

describe('DocsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
    })
    vi.mocked(apiClient.get).mockResolvedValue({ data: [searchRecord] })
  })

  it('opens the lazy search index with Cmd K and returns matching pages', async () => {
    render(<DocsPage article={article} manifest={documentationManifest} sections={documentationSections} adjacent={{ next: documentationManifest[1] }} />)
    fireEvent.keyDown(window, { key: 'k', metaKey: true })
    expect(await screen.findByPlaceholderText('marketing.docs.searchPlaceholder')).toBeInTheDocument()
    await waitFor(() => expect(apiClient.get).toHaveBeenCalledTimes(1))
    fireEvent.change(screen.getByPlaceholderText('marketing.docs.searchPlaceholder'), { target: { value: 'semantic' } })
    expect(await within(screen.getByRole('dialog')).findByText('Search your sources')).toBeInTheDocument()
  })

  it('copies the original page markdown', async () => {
    render(<DocsPage article={article} manifest={documentationManifest} sections={documentationSections} adjacent={{}} />)
    fireEvent.click(screen.getByRole('button', { name: 'marketing.docs.copyPage' }))
    await waitFor(() => expect(navigator.clipboard.writeText).toHaveBeenCalledWith(expect.stringContaining('# Welcome to SYNQ')))
  })

  it('copies individual code blocks', async () => {
    render(<DocsPage article={article} manifest={documentationManifest} sections={documentationSections} adjacent={{}} />)
    fireEvent.click(screen.getByRole('button', { name: 'marketing.docs.copyCode' }))
    await waitFor(() => expect(navigator.clipboard.writeText).toHaveBeenCalledWith('make start-all'))
  })

  it('opens and closes the mobile documentation drawer', () => {
    render(<DocsPage article={article} manifest={documentationManifest} sections={documentationSections} adjacent={{}} />)
    const navigation = screen.getByRole('complementary', { name: 'marketing.docs.navigation' })
    const closedClass = navigation.className
    fireEvent.click(screen.getByRole('button', { name: 'marketing.docs.openNavigation' }))
    expect(navigation.className).not.toBe(closedClass)
    fireEvent.click(screen.getAllByRole('button', { name: 'marketing.docs.closeNavigation' })[0])
    expect(navigation.className).toBe(closedClass)
  })
})
