import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DocsPage } from './DocsPage'
import { extractDocumentationHeadings } from '@/docs/heading'
import { documentationManifest, documentationSections } from '@/docs/manifest'
import { apiClient } from '@/lib/api/client'
import { documentationCopy } from '@/lib/locales/documentation'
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
    expect(await screen.findByPlaceholderText(documentationCopy.searchPlaceholder)).toBeInTheDocument()
    await waitFor(() => expect(apiClient.get).toHaveBeenCalledTimes(1))
    fireEvent.change(screen.getByPlaceholderText(documentationCopy.searchPlaceholder), { target: { value: 'semantic' } })
    expect(await within(screen.getByRole('dialog')).findByText('Search your sources')).toBeInTheDocument()
  })

  it('opens Ask SYNQ in place, loads the index once, and restores focus on close', async () => {
    render(<DocsPage article={article} manifest={documentationManifest} sections={documentationSections} adjacent={{}} />)
    const askButton = screen.getByRole('button', { name: documentationCopy.askSynq })

    fireEvent.click(askButton)
    const dialog = await screen.findByRole('dialog', { name: documentationCopy.askTitle })
    await waitFor(() => expect(apiClient.get).toHaveBeenCalledTimes(1))
    expect(askButton).toHaveAttribute('aria-expanded', 'true')

    fireEvent.click(within(dialog).getByRole('button', { name: documentationCopy.askClose }))
    await waitFor(() => expect(askButton).toHaveFocus())
    fireEvent.click(askButton)
    await waitFor(() => expect(apiClient.get).toHaveBeenCalledTimes(1))
  })

  it('returns documentation excerpts and closes after selecting a result', async () => {
    render(<DocsPage article={article} manifest={documentationManifest} sections={documentationSections} adjacent={{}} />)
    fireEvent.click(screen.getByRole('button', { name: documentationCopy.askSynq }))
    const input = await screen.findByPlaceholderText(documentationCopy.askPlaceholder)
    await waitFor(() => expect(apiClient.get).toHaveBeenCalledTimes(1))

    fireEvent.change(input, { target: { value: 'How does semantic search work?' } })
    fireEvent.click(screen.getByRole('button', { name: documentationCopy.askSubmit }))

    const dialog = screen.getByRole('dialog', { name: documentationCopy.askTitle })
    expect(input).toHaveValue('')
    expect(within(dialog).getByText('How does semantic search work?')).toBeInTheDocument()
    const result = await within(dialog)
      .findByRole('link', { name: /Search your sources/ })
    expect(result).toHaveAttribute('href', expect.stringContaining(`/docs/${searchRecord.slug}`))
    expect(result).toHaveTextContent('Find evidence with exact and semantic retrieval.')
    fireEvent.click(result)
    expect(screen.queryByRole('dialog', { name: documentationCopy.askTitle })).toBeNull()
  })

  it('shows an index error and retries without leaving documentation', async () => {
    vi.mocked(apiClient.get)
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce({ data: [searchRecord] })
    render(<DocsPage article={article} manifest={documentationManifest} sections={documentationSections} adjacent={{}} />)

    fireEvent.click(screen.getByRole('button', { name: documentationCopy.askSynq }))
    expect(await screen.findByText(documentationCopy.askError)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: documentationCopy.askRetry }))

    await waitFor(() => expect(apiClient.get).toHaveBeenCalledTimes(2))
    expect(await screen.findByText(documentationCopy.askHint)).toBeInTheDocument()
  })

  it('closes Ask SYNQ with Escape and returns focus to the trigger', async () => {
    render(<DocsPage article={article} manifest={documentationManifest} sections={documentationSections} adjacent={{}} />)
    const askButton = screen.getByRole('button', { name: documentationCopy.askSynq })
    fireEvent.click(askButton)
    await screen.findByRole('dialog', { name: documentationCopy.askTitle })

    fireEvent.keyDown(window, { key: 'Escape' })

    await waitFor(() => expect(screen.queryByRole('dialog', { name: documentationCopy.askTitle })).toBeNull())
    await waitFor(() => expect(askButton).toHaveFocus())
  })

  it('copies the original page markdown', async () => {
    render(<DocsPage article={article} manifest={documentationManifest} sections={documentationSections} adjacent={{}} />)
    fireEvent.click(screen.getByRole('button', { name: documentationCopy.copyPage }))
    await waitFor(() => expect(navigator.clipboard.writeText).toHaveBeenCalledWith(expect.stringContaining('# Welcome to SYNQ')))
  })

  it('copies individual code blocks', async () => {
    render(<DocsPage article={article} manifest={documentationManifest} sections={documentationSections} adjacent={{}} />)
    fireEvent.click(screen.getByRole('button', { name: documentationCopy.copyCode }))
    await waitFor(() => expect(navigator.clipboard.writeText).toHaveBeenCalledWith('make start-all'))
  })

  it('opens and closes the mobile documentation drawer', () => {
    render(<DocsPage article={article} manifest={documentationManifest} sections={documentationSections} adjacent={{}} />)
    const navigation = screen.getByRole('complementary', { name: documentationCopy.navigation })
    const closedClass = navigation.className
    fireEvent.click(screen.getByRole('button', { name: documentationCopy.openNavigation }))
    expect(navigation.className).not.toBe(closedClass)
    fireEvent.click(screen.getAllByRole('button', { name: documentationCopy.closeNavigation })[0])
    expect(navigation.className).toBe(closedClass)
  })
})
