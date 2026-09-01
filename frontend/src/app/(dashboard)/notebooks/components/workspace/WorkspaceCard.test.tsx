import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { WorkspaceCard } from './WorkspaceCard'

function renderCard() {
  const actions = {
    onSelect: vi.fn(),
    onDuplicate: vi.fn(),
    onCut: vi.fn(),
    onCopy: vi.fn(),
    onPaste: vi.fn(),
    onDelete: vi.fn(),
    onMove: vi.fn(),
  }
  render(<WorkspaceCard itemId="note-one" title="Research note" area={3} selected canCreate canPaste {...actions}><div>Content</div></WorkspaceCard>)
  return actions
}

describe('WorkspaceCard', () => {
  it('keeps card chrome limited to the drag handle and actions menu', () => {
    renderCard()

    expect(screen.getAllByRole('button')).toHaveLength(2)
    expect(screen.getByRole('button', { name: 'Move Research note' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Actions for Research note' })).toBeInTheDocument()
  })

  it('opens the only menu with all window operations', async () => {
    renderCard()
    fireEvent.keyDown(screen.getByRole('button', { name: 'Actions for Research note' }), { key: 'ArrowDown' })

    for (const label of ['workspace.duplicate', 'workspace.cut', 'workspace.copy', 'workspace.paste', 'workspace.delete']) expect(await screen.findByText(label)).toBeInTheDocument()
  })

  it('moves only with Alt+Arrow on the drag handle', () => {
    const actions = renderCard()

    fireEvent.keyDown(screen.getByRole('button', { name: 'Move Research note' }), { key: 'ArrowRight' })
    fireEvent.keyDown(screen.getByRole('button', { name: 'Move Research note' }), { key: 'ArrowRight', altKey: true })

    expect(actions.onMove).toHaveBeenCalledTimes(1)
    expect(actions.onMove).toHaveBeenCalledWith(1, 0)
  })
})
