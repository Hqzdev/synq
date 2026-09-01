'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'

import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { AppShell } from '@/components/layout/AppShell'
import { useNotebook } from '@/lib/hooks/use-notebooks'
import { useNotes } from '@/lib/hooks/use-notes'
import { useNotebookSources } from '@/lib/hooks/use-sources'
import { useTranslation } from '@/lib/hooks/use-translation'
import type { ContextMode, ContextSelections, NoteContextMode } from '@/lib/types/notebook-context'
import {
  applyBulkSourceContext,
  computeNoteSelections,
  computeSourceSelections,
  type SourceBulkAction,
  type SourceContextDefault,
} from '@/lib/utils/source-context'
import { NotebookHeader } from '../components/NotebookHeader'
import { NotebookWorkspace } from '../components/workspace/NotebookWorkspace'

export type { ContextMode, ContextSelections, NoteContextMode }

export default function NotebookPage() {
  const { t } = useTranslation()
  const params = useParams()
  const notebookId = params?.id ? decodeURIComponent(params.id as string) : ''
  const { data: notebook, isLoading: notebookLoading } = useNotebook(notebookId)
  const {
    sources,
    isLoading: sourcesLoading,
    refetch: refetchSources,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useNotebookSources(notebookId)
  const { data: notes, isLoading: notesLoading } = useNotes(notebookId)
  const [contextSelections, setContextSelections] = useState<ContextSelections>({ sources: {}, notes: {} })
  const [sourceContextDefault, setSourceContextDefault] = useState<SourceContextDefault>('include')

  useEffect(() => {
    if (sources.length === 0) return
    setContextSelections((previous) => ({ ...previous, sources: computeSourceSelections(previous.sources, sources, sourceContextDefault) }))
  }, [sources, sourceContextDefault])

  useEffect(() => {
    if (!notes?.length) return
    setContextSelections((previous) => ({ ...previous, notes: computeNoteSelections(previous.notes, notes, 'include') }))
  }, [notes])

  const changeSourceContext = (sourceId: string, mode: ContextMode) => {
    setContextSelections((previous) => ({ ...previous, sources: { ...previous.sources, [sourceId]: mode } }))
  }

  const changeAllSources = (action: SourceBulkAction) => {
    setSourceContextDefault(action)
    setContextSelections((previous) => ({ ...previous, sources: applyBulkSourceContext(previous.sources, sources, action) }))
  }

  if (notebookLoading) return <AppShell><div className="flex h-full items-center justify-center"><LoadingSpinner size="lg" /></div></AppShell>

  if (!notebook) return <AppShell><div className="workspace-page"><h1 className="text-2xl font-bold">{t('notebooks.notFound')}</h1><p className="mt-3 text-muted-foreground">{t('notebooks.notFoundDesc')}</p></div></AppShell>

  return (
    <AppShell topbarStart={<NotebookHeader notebook={notebook} />}>
      <NotebookWorkspace
        notebookId={notebookId}
        notebookName={notebook.name}
        notes={notes}
        notesLoading={notesLoading}
        sources={sources}
        sourcesLoading={sourcesLoading}
        contextSelections={contextSelections}
        onSourceContextChange={changeSourceContext}
        onBulkSourceContextChange={changeAllSources}
        onRefreshSources={refetchSources}
        hasNextPage={Boolean(hasNextPage)}
        isFetchingNextPage={isFetchingNextPage}
        fetchNextPage={fetchNextPage}
      />
    </AppShell>
  )
}
