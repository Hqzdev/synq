import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { NotebookResponse } from '@/lib/types/api'
import { NotebookHeader } from './NotebookHeader'

const updateNotebook = {
  mutate: vi.fn(),
  mutateAsync: vi.fn(),
}

vi.mock('@/lib/hooks/use-notebooks', () => ({
  useUpdateNotebook: () => updateNotebook,
}))

vi.mock('./NotebookDeleteDialog', () => ({
  NotebookDeleteDialog: ({ open }: { open: boolean }) => <div data-testid="delete-dialog" data-open={open} />,
}))

vi.mock('./SummaryDialog', () => ({
  SummaryDialog: ({ open }: { open: boolean }) => <div data-testid="summary-dialog" data-open={open} />,
}))

const notebook: NotebookResponse = {
  id: 'notebook:one',
  name: 'IELTS research notebook with a long descriptive title',
  description: '',
  archived: false,
  created: '2026-08-31T00:00:00Z',
  updated: '2026-08-31T00:00:00Z',
  source_count: 3,
  note_count: 2,
}

describe('NotebookHeader', () => {
  beforeEach(() => {
    updateNotebook.mutate.mockReset()
    updateNotebook.mutateAsync.mockReset()
  })

  it('renders a branded summary action separately from notebook actions', () => {
    render(<NotebookHeader notebook={notebook} />)

    const summaryButton = screen.getByRole('button', { name: 'aiSummary.create' })
    const actionsButton = screen.getByRole('button', { name: 'common.actions' })

    expect(summaryButton).toHaveClass('brand-action', 'notebook-summary-button')
    expect(summaryButton.querySelector('svg')).toBeNull()
    expect(actionsButton).toHaveClass('notebook-topbar-menu')
    expect(actionsButton).toHaveAttribute('aria-haspopup', 'menu')

    fireEvent.click(summaryButton)

    expect(screen.getByTestId('summary-dialog')).toHaveAttribute('data-open', 'true')
  })

  it('keeps the full notebook name available while displaying and editing', () => {
    render(<NotebookHeader notebook={notebook} />)

    fireEvent.click(screen.getByTitle(notebook.name))

    expect(screen.getByDisplayValue(notebook.name)).toHaveAttribute('title', notebook.name)
  })
})
