import { render, screen, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'

import type { WorkspaceItem } from '@/lib/types/workspace'
import { NotebookWorkspace } from './NotebookWorkspace'

vi.mock('react-grid-layout', async () => {
  const React = await import('react')
  return {
    GridLayout: ({ children }: { children: ReactNode }) => <div data-testid="workspace-grid">{children}</div>,
    getCompactor: () => ({}),
    useContainerWidth: () => {
      const [mounted, setMounted] = React.useState(false)
      const containerRef = React.useRef<HTMLDivElement>(null)
      const measureWidth = React.useCallback(() => setMounted(true), [])
      return { width: 1200, containerRef, mounted, measureWidth }
    },
  }
})

vi.mock('@/lib/hooks/use-media-query', () => ({ useMediaQuery: () => false }))

vi.mock('@/lib/hooks/use-notebook-workspace', () => ({
  useNotebookWorkspace: () => ({
    query: { isLoading: false, isError: false },
    layout: {
      version: 1,
      auto_fit: true,
      preset: 'custom',
      items: [
        { id: 'default-note', type: 'note', x: 0, y: 0, w: 1, h: 3, config: {} },
        { id: 'default-sources', type: 'sources', x: 1, y: 0, w: 1, h: 1, config: {} },
      ],
    },
    selectedId: null,
    setSelectedId: vi.fn(),
    saveStatus: 'saved',
    hasClipboard: false,
    canUndo: false,
    canRedo: false,
    hasSpace: true,
    add: vi.fn(),
    remove: vi.fn(),
    duplicate: vi.fn(),
    copy: vi.fn(),
    cut: vi.fn(),
    paste: vi.fn(),
    updateConfig: vi.fn(),
    retrySave: vi.fn(),
    applyGrid: vi.fn(),
    toggleAutoFit: vi.fn(),
    applyMosaic: vi.fn(),
    applyFocus: vi.fn(),
    reset: vi.fn(),
    move: vi.fn(),
    resizeFromCorner: vi.fn(),
    undo: vi.fn(),
    redo: vi.fn(),
  }),
}))

vi.mock('./WorkspaceCard', () => ({
  WorkspaceCard: ({ children, itemId }: { children: ReactNode; itemId: string }) => <section data-testid={`card-${itemId}`}>{children}</section>,
}))

vi.mock('./WorkspacePanels', () => ({
  WorkspacePanel: ({ item }: { item: WorkspaceItem }) => <div>{item.id}</div>,
}))

describe('NotebookWorkspace', () => {
  it('measures and renders panels after the asynchronous layout becomes available', async () => {
    render(
      <NotebookWorkspace
        notebookId="notebook:test"
        notebookName="Test"
        notes={[]}
        notesLoading={false}
        sources={[]}
        sourcesLoading={false}
        contextSelections={{ sources: {}, notes: {} }}
        onSourceContextChange={vi.fn()}
        onBulkSourceContextChange={vi.fn()}
        onRefreshSources={vi.fn()}
        hasNextPage={false}
        isFetchingNextPage={false}
        fetchNextPage={vi.fn()}
      />
    )

    await waitFor(() => expect(screen.getByTestId('workspace-grid')).toBeInTheDocument())
    expect(screen.getByTestId('card-default-note')).toBeInTheDocument()
    expect(screen.getByTestId('card-default-sources')).toBeInTheDocument()
  })
})
