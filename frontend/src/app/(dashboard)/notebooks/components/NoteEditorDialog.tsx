'use client'

import { Controller, useForm, useWatch } from 'react-hook-form'
import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useAcceptNote, useCreateNote, useDeleteNote, useNote, useRegenerateNote, useRestoreNote, useUpdateNote } from '@/lib/hooks/use-notes'
import { QUERY_KEYS } from '@/lib/api/query-client'
import { MarkdownEditor } from '@/components/ui/markdown-editor'
import { InlineEdit } from '@/components/common/InlineEdit'
import { cn } from "@/lib/utils";
import { useTranslation } from '@/lib/hooks/use-translation'
import { useModalManager } from '@/lib/hooks/use-modal-manager'
import { ContentUnavailable } from '@/components/common/ContentUnavailable'
import { isNotFoundError } from '@/lib/utils/error-handler'
import type { NoteResponse } from '@/lib/types/api'

const createNoteSchema = z.object({
  title: z.string().optional(),
  content: z.string().min(1, 'Content is required'),
})

type CreateNoteFormData = z.infer<typeof createNoteSchema>

interface NoteEditorDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  notebookId: string
  note?: { id: string; title: string | null; content: string | null }
  onCreated?: (note: NoteResponse) => void
}

export function NoteEditorDialog({ open, onOpenChange, notebookId, note, onCreated }: NoteEditorDialogProps) {
  const { t } = useTranslation()
  const createNote = useCreateNote()
  const updateNote = useUpdateNote()
  const acceptNote = useAcceptNote()
  const regenerateNote = useRegenerateNote()
  const restoreNote = useRestoreNote()
  const deleteNote = useDeleteNote()
  const queryClient = useQueryClient()
  const { openModal } = useModalManager()
  const isEditing = Boolean(note)

  // Ensure note ID has 'note:' prefix for API calls
  const noteIdWithPrefix = note?.id
    ? (note.id.includes(':') ? note.id : `note:${note.id}`)
    : ''

  const {
    data: fetchedNote,
    isLoading: noteLoading,
    isError: noteError,
    error: noteFetchError,
  } = useNote(noteIdWithPrefix, { enabled: open && !!note?.id })
  const isAiDraft = fetchedNote?.note_type === 'ai' && fetchedNote.status === 'draft'
  const isAiTrashed = fetchedNote?.note_type === 'ai' && fetchedNote.status === 'trashed'
  const citationMaterialIds = (fetchedNote?.citations ?? [])
    .map((citation) => citation.material_id)
    .filter((materialId): materialId is string =>
      typeof materialId === 'string' && /^(source|note|episode):/.test(materialId)
    )
  // When editing, a failed fetch means we must not render the editor: the
  // note may have been deleted (dangling chat/ask references) and offering
  // an empty editor would invite ghost edits.
  const noteUnavailable = isEditing && noteError
  const isSaving = isEditing ? updateNote.isPending : createNote.isPending
  const {
    handleSubmit,
    control,
    formState: { errors },
    reset,
    setValue,
  } = useForm<CreateNoteFormData>({
    resolver: zodResolver(createNoteSchema),
    defaultValues: {
      title: '',
      content: '',
    },
  })
  const watchTitle = useWatch({ control, name: 'title' })
  const [isEditorFullscreen, setIsEditorFullscreen] = useState(false)

  useEffect(() => {
    if (!open) {
      reset({ title: '', content: '' })
      return
    }

    const source = fetchedNote ?? note
    const title = source?.title ?? ''
    const content = source?.content ?? ''

    reset({ title, content })
  }, [open, note, fetchedNote, reset])

  useEffect(() => {
    if (!open) return

    const observer = new MutationObserver(() => {
      setIsEditorFullscreen(!!document.querySelector('.w-md-editor-fullscreen'))
    })
    observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [open])

  const onSubmit = async (data: CreateNoteFormData) => {
    if (note) {
      await updateNote.mutateAsync({
        id: noteIdWithPrefix,
        data: {
          title: data.title || undefined,
          content: data.content,
        },
      })
      // Only invalidate notebook-specific queries if we have a notebookId
      if (notebookId) {
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.notes(notebookId) })
      }
    } else {
      // Creating a note requires a notebookId
      if (!notebookId) {
        console.error('Cannot create note without notebook_id')
        return
      }
      const createdNote = await createNote.mutateAsync({
        title: data.title || undefined,
        content: data.content,
        note_type: 'human',
        notebook_id: notebookId,
      })
      onCreated?.(createdNote)
    }
    reset()
    onOpenChange(false)
  }

  const handleClose = () => {
    reset()
    setIsEditorFullscreen(false)
    onOpenChange(false)
  }

  const handleAccept = async () => {
    await acceptNote.mutateAsync(noteIdWithPrefix)
    handleClose()
  }

  const handleRegenerate = async () => {
    await regenerateNote.mutateAsync(noteIdWithPrefix)
    handleClose()
  }

  const handleDelete = async () => {
    await deleteNote.mutateAsync(noteIdWithPrefix)
    handleClose()
  }

  const handleRestore = async () => {
    await restoreNote.mutateAsync(noteIdWithPrefix)
    handleClose()
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className={cn(
          "sm:max-w-3xl w-full h-[90vh] max-h-[90vh] overflow-hidden p-0 flex flex-col",
          isEditorFullscreen && "!max-w-screen !max-h-screen border-none w-screen h-screen"
      )}>
        <DialogTitle className="sr-only">
          {isEditing ? t('sources.editNote') : t('sources.createNote')}
        </DialogTitle>
        {noteUnavailable ? (
          <ContentUnavailable
            variant={isNotFoundError(noteFetchError) ? 'not-found' : 'error'}
            onClose={handleClose}
          />
        ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-1 min-h-0 flex-col min-w-0">
          {isEditing && noteLoading ? (
            <div className="flex-1 flex items-center justify-center py-10">
              <span className="text-sm text-muted-foreground">{t('common.loading')}</span>
            </div>
          ) : (
            <>
              <div className="border-b px-6 py-4">
                <InlineEdit
                  id="note-title"
                  name="title"
                  value={watchTitle ?? ''}
                  onSave={(value) => setValue('title', value || '')}
                  placeholder={t('sources.addTitle')}
                  emptyText={t('sources.untitledNote')}
                  className="text-xl font-semibold"
                  inputClassName="text-xl font-semibold"
                />
              </div>

              <div className={cn(
                  "flex-1 min-h-0 overflow-y-auto",
                  !isEditorFullscreen && "px-6 py-4")
              }>
                <Controller
                  control={control}
                  name="content"
                  render={({ field }) => (
                    <MarkdownEditor
                      key={note?.id ?? 'new'}
                      textareaId="note-content"
                      value={field.value}
                      onChange={field.onChange}
                      height={420}
                      placeholder={t('sources.writeNotePlaceholder')}
                      className={cn(
                          "w-full h-full min-h-[420px] overflow-hidden [&_.w-md-editor]:!static [&_.w-md-editor]:!w-full [&_.w-md-editor]:!h-full [&_.w-md-editor-content]:overflow-y-auto",
                          !isEditorFullscreen && "rounded-md border"
                      )}
                    />
                  )}
                />
                {errors.content && (
                  <p className="text-sm text-destructive mt-1">{errors.content.message}</p>
                )}
                {citationMaterialIds.length > 0 ? (
                  <div className="mt-4 rounded-md border p-3">
                    <div className="mb-2 text-sm font-medium">{t('common.references')}</div>
                    <div className="flex flex-wrap gap-2">
                      {citationMaterialIds.map((materialId) => {
                        if (materialId.startsWith('episode:')) {
                          return <a key={materialId} href="/podcasts" className="rounded-md border px-3 py-1 text-sm text-primary hover:underline">{materialId}</a>
                        }
                        const modalType = materialId.startsWith('note:') ? 'note' : 'source'
                        return <button key={materialId} type="button" onClick={() => openModal(modalType, materialId)} className="rounded-md border px-3 py-1 text-sm text-primary hover:underline">{materialId}</button>
                      })}
                    </div>
                  </div>
                ) : null}
              </div>
            </>
          )}

          <div className="border-t px-6 py-4 flex items-center justify-between gap-2">
            <div className="flex gap-2">
              {isAiDraft ? (
                <>
                  <Button type="button" onClick={handleAccept}>{t('aiSummary.accept')}</Button>
                  <Button type="button" variant="outline" onClick={handleRegenerate}>{t('aiSummary.regenerate')}</Button>
                  <Button type="button" variant="destructive" onClick={handleDelete}>{t('common.delete')}</Button>
                </>
              ) : null}
              {isAiTrashed ? (
                <Button type="button" onClick={handleRestore}>{t('aiSummary.restore')}</Button>
              ) : null}
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={handleClose}>{t('common.cancel')}</Button>
              <Button
                type="submit"
                disabled={isSaving || (isEditing && noteLoading)}
              >
                {isSaving
                  ? isEditing ? `${t('common.saving')}...` : `${t('common.creating')}...`
                  : isEditing
                    ? t('sources.saveNote')
                    : t('sources.createNoteBtn')}
              </Button>
            </div>
          </div>
        </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
