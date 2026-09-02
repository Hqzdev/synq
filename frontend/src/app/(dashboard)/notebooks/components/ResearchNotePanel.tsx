'use client'

import { type KeyboardEvent, useCallback, useEffect, useMemo, useState } from 'react'

import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { Plus, Save, StickyNote } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { MarkdownEditor } from '@/components/ui/markdown-editor'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useUpdateNote } from '@/lib/hooks/use-notes'
import { useTranslation } from '@/lib/hooks/use-translation'
import type { NoteResponse } from '@/lib/types/api'
import { NoteEditorDialog } from './NoteEditorDialog'

interface ResearchNotePanelProps {
  notes?: NoteResponse[]
  isLoading: boolean
  notebookId: string
  selectedNoteId?: string
  onSelectedNoteChange?: (id: string) => void
  sharedContent?: string
  onContentChange?: (id: string, content: string) => void
  instanceId?: string
}

export function ResearchNotePanel({
  notes = [],
  isLoading,
  notebookId,
  selectedNoteId,
  onSelectedNoteChange,
  sharedContent,
  onContentChange,
  instanceId = 'default',
}: ResearchNotePanelProps) {
  const { t } = useTranslation()
  const [localSelectedId, setLocalSelectedId] = useState('')
  const [localContent, setLocalContent] = useState('')
  const [savedContent, setSavedContent] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const updateNote = useUpdateNote()
  const effectiveSelectedId = selectedNoteId ?? localSelectedId
  const selectedNote = notes.find((note) => note.id === effectiveSelectedId)
  const content = sharedContent ?? localContent

  const selectNote = useCallback((id: string) => {
    setLocalSelectedId(id)
    onSelectedNoteChange?.(id)
  }, [onSelectedNoteChange])

  const setContent = (value: string) => {
    setLocalContent(value)
    if (selectedNote) onContentChange?.(selectedNote.id, value)
  }

  useEffect(() => {
    if (notes[0] && !selectedNote) selectNote(notes[0].id)
  }, [notes, selectNote, selectedNote])

  useEffect(() => {
    const nextContent = selectedNote?.content ?? ''
    if (sharedContent === undefined) setLocalContent(nextContent)
    setSavedContent(nextContent)
  }, [selectedNote?.id, selectedNote?.content, sharedContent])

  useEffect(() => {
    const focusHeading = (event: Event) => {
      const detail = (event as CustomEvent<{ instanceId: string; heading: string }>).detail
      if (detail.instanceId !== instanceId) return
      const textarea = document.getElementById(`research-note-editor-${instanceId}`) as HTMLTextAreaElement | null
      if (!textarea) return
      const index = textarea.value.indexOf(detail.heading)
      textarea.focus()
      if (index >= 0) textarea.setSelectionRange(index, index + detail.heading.length)
    }
    window.addEventListener('workspace-note-heading', focusHeading)
    return () => window.removeEventListener('workspace-note-heading', focusHeading)
  }, [instanceId])

  const wordCount = useMemo(() => content.trim().split(/\s+/).filter(Boolean).length, [content])
  const isDirty = Boolean(selectedNote && content !== savedContent)

  const save = () => {
    if (!selectedNote || !isDirty) return
    updateNote.mutate(
      { id: selectedNote.id, data: { content } },
      { onSuccess: () => setSavedContent(content) }
    )
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 's') return
    event.preventDefault()
    save()
  }

  if (isLoading) return <div className="workspace-panel flex h-full items-center justify-center"><LoadingSpinner /></div>

  return (
    <section className="research-note-panel workspace-panel" onKeyDown={handleKeyDown}>
      <div className="research-note-toolbar">
        <div className="research-note-picker">
          <StickyNote className="size-4" />
          <Select value={selectedNote?.id} disabled={notes.length === 0} onValueChange={selectNote}>
            <SelectTrigger size="sm" className="w-[min(100%,260px)] border-0 bg-transparent px-2 text-xs text-[var(--workspace-muted)]" aria-label={t('common.notes')}>
              <SelectValue placeholder={t('notebooks.noNotesYet')} />
            </SelectTrigger>
            <SelectContent>
              {notes.map((note) => <SelectItem key={note.id} value={note.id}>{note.title || t('sources.untitledNote')}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="research-note-actions">
          <Button variant="ghost" size="sm" onClick={save} disabled={!isDirty || updateNote.isPending}><Save className="size-4" /><span>{updateNote.isPending ? t('common.saving') : isDirty ? t('common.save') : t('workspace.saved')}</span></Button>
          <Button variant="ghost" size="sm" onClick={() => setCreateOpen(true)}><Plus className="size-4" /><span>{t('common.writeNote')}</span></Button>
        </div>
      </div>
      {selectedNote ? <MarkdownEditor className="research-note-editor" value={content} onChange={(value) => setContent(value ?? '')} preview="edit" height={620} textareaId={`research-note-editor-${instanceId}`} name={`research-note-${instanceId}`} /> : <button type="button" className="research-note-empty" onClick={() => setCreateOpen(true)}><StickyNote className="size-7" /><strong>{t('notebooks.noNotesYet')}</strong><span>{t('sources.createFirstNote')}</span><span className="research-note-empty-action"><Plus className="size-4" />{t('common.writeNote')}</span></button>}
      <div className="research-note-footer"><span>{wordCount} {t('simpleUi.materials.words')}</span><span>{t('simpleUi.materials.markdown')}</span></div>
      <NoteEditorDialog open={createOpen} onOpenChange={setCreateOpen} notebookId={notebookId} onCreated={(note) => selectNote(note.id)} />
    </section>
  )
}
