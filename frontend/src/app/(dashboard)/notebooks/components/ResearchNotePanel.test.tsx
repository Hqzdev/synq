import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { NoteResponse } from '@/lib/types/api'
import { ResearchNotePanel } from './ResearchNotePanel'

const mocks = vi.hoisted(() => ({
  updateNote: vi.fn(),
}))

vi.mock('@/lib/hooks/use-notes', () => ({
  useUpdateNote: () => ({ isPending: false, mutate: mocks.updateNote }),
}))

vi.mock('@/components/ui/markdown-editor', () => ({
  MarkdownEditor: ({ value, onChange, textareaId }: { value: string; onChange: (value: string) => void; textareaId: string }) => (
    <textarea id={textareaId} aria-label="note-editor" value={value} onChange={(event) => onChange(event.target.value)} />
  ),
}))

vi.mock('./NoteEditorDialog', () => ({
  NoteEditorDialog: ({ open, onCreated }: { open: boolean; onCreated?: (note: NoteResponse) => void }) => open ? (
    <button type="button" onClick={() => onCreated?.(createNote('note:new', 'New note', 'New body'))}>complete-create</button>
  ) : null,
}))

function createNote(id: string, title: string, content: string): NoteResponse {
  return {
    id,
    title,
    content,
    note_type: 'human',
    status: 'accepted',
    citations: [],
    revision_count: 0,
    created: '2026-08-31T00:00:00Z',
    updated: '2026-08-31T00:00:00Z',
  }
}

const notes = [
  createNote('note:first', 'First note', 'First body'),
  createNote('note:second', 'Second note', 'Second body'),
]

function renderPanel(props: Partial<Parameters<typeof ResearchNotePanel>[0]> = {}) {
  return render(
    <ResearchNotePanel
      notes={notes}
      isLoading={false}
      notebookId="notebook:test"
      selectedNoteId="note:first"
      {...props}
    />
  )
}

describe('ResearchNotePanel', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.updateNote.mockImplementation((_variables, options) => options?.onSuccess?.())
  })

  it('opens an existing note from the visible picker', () => {
    const onSelectedNoteChange = vi.fn()
    renderPanel({ onSelectedNoteChange })

    fireEvent.click(screen.getByRole('combobox', { name: 'common.notes' }))
    fireEvent.click(screen.getByRole('option', { name: 'Second note' }))

    expect(onSelectedNoteChange).toHaveBeenCalledWith('note:second')
  })

  it('edits and saves the selected note with the keyboard shortcut', async () => {
    renderPanel()

    const editor = await screen.findByRole('textbox', { name: 'note-editor' })
    fireEvent.change(editor, { target: { value: 'Updated body' } })
    fireEvent.keyDown(editor, { key: 's', metaKey: true })

    expect(mocks.updateNote).toHaveBeenCalledWith(
      { id: 'note:first', data: { content: 'Updated body' } },
      expect.objectContaining({ onSuccess: expect.any(Function) })
    )
    await waitFor(() => expect(screen.getByRole('button', { name: 'workspace.saved' })).toBeDisabled())
  })

  it('repairs a missing note selection with the first available note', async () => {
    const onSelectedNoteChange = vi.fn()
    renderPanel({ selectedNoteId: 'note:missing', onSelectedNoteChange })

    await waitFor(() => expect(onSelectedNoteChange).toHaveBeenCalledWith('note:first'))
  })

  it('selects a newly created note immediately', () => {
    const onSelectedNoteChange = vi.fn()
    renderPanel({ onSelectedNoteChange })

    fireEvent.click(screen.getByRole('button', { name: 'common.writeNote' }))
    fireEvent.click(screen.getByRole('button', { name: 'complete-create' }))

    expect(onSelectedNoteChange).toHaveBeenLastCalledWith('note:new')
  })

  it('shows a creation action when the notebook has no notes', () => {
    renderPanel({ notes: [], selectedNoteId: '' })

    expect(screen.getAllByText('notebooks.noNotesYet')).toHaveLength(2)
    expect(screen.getAllByText('common.writeNote')).toHaveLength(2)
  })
})
