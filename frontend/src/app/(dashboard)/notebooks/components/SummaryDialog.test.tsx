import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { SummaryDialog } from './SummaryDialog'

const createSummary = vi.fn()

vi.mock('@/lib/hooks/use-ai-tasks', () => ({
  useCreateSummary: () => ({ isPending: false, mutateAsync: createSummary }),
  useAiTask: () => ({ data: undefined }),
}))

vi.mock('@/lib/hooks/use-modal-manager', () => ({
  useModalManager: () => ({ openModal: vi.fn() }),
}))

vi.mock('@/lib/hooks/use-sources', () => ({
  useSources: () => ({
    data: [
      { id: 'source:ready', title: 'Ready PDF', status: 'completed' },
      { id: 'source:pending', title: 'Photo', status: 'running' },
    ],
  }),
}))

describe('SummaryDialog', () => {
  beforeEach(() => {
    createSummary.mockReset()
    createSummary.mockResolvedValue({ id: 'ai_task:one' })
  })

  it('shows skipped sources and submits required style settings', async () => {
    const queryClient = new QueryClient()
    render(
      <QueryClientProvider client={queryClient}>
        <SummaryDialog notebookId="notebook:one" open onOpenChange={vi.fn()} />
      </QueryClientProvider>
    )

    expect(screen.getByText(/Photo \(running\)/)).toBeInTheDocument()
    fireEvent.click(screen.getByText('aiSummary.detailed'))
    fireEvent.click(screen.getByText('aiSummary.academic'))
    fireEvent.click(screen.getByText('aiSummary.create'))

    await waitFor(() => {
      expect(createSummary).toHaveBeenCalledWith({
        detail: 'detailed',
        vocabulary: 'academic',
      })
    })
  })
})
