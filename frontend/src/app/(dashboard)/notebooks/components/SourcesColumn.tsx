'use client'

import { useCallback, useRef, useState } from 'react'

import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { EmptyState } from '@/components/common/EmptyState'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { FileText, Link2, ListChecks, Loader2, Plus } from '@/components/icons'
import { AddExistingSourceDialog } from '@/components/sources/AddExistingSourceDialog'
import { AddSourceDialog } from '@/components/sources/AddSourceDialog'
import { SourceCard } from '@/components/sources/SourceCard'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useModalManager } from '@/lib/hooks/use-modal-manager'
import { useDeleteSource, useRemoveSourceFromNotebook, useRetrySource } from '@/lib/hooks/use-sources'
import { useTranslation } from '@/lib/hooks/use-translation'
import type { SourceListResponse } from '@/lib/types/api'
import type { ContextMode } from '@/lib/types/notebook-context'
import type { SourceBulkAction } from '@/lib/utils/source-context'

interface SourcesColumnProps {
  sources?: SourceListResponse[]
  isLoading: boolean
  notebookId: string
  notebookName?: string
  onRefresh?: () => void
  contextSelections?: Record<string, ContextMode>
  onContextModeChange?: (sourceId: string, mode: ContextMode) => void
  onBulkContextModeChange?: (action: SourceBulkAction) => void
  hasNextPage?: boolean
  isFetchingNextPage?: boolean
  fetchNextPage?: () => void
}

export function SourcesColumn({
  sources,
  isLoading,
  notebookId,
  onRefresh,
  contextSelections,
  onContextModeChange,
  onBulkContextModeChange,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
}: SourcesColumnProps) {
  const { t } = useTranslation()
  const [addDialogOpen, setAddDialogOpen] = useState(false)
  const [addExistingDialogOpen, setAddExistingDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [sourceToDelete, setSourceToDelete] = useState<string | null>(null)
  const [removeDialogOpen, setRemoveDialogOpen] = useState(false)
  const [sourceToRemove, setSourceToRemove] = useState<string | null>(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const { openModal } = useModalManager()
  const deleteSource = useDeleteSource()
  const retrySource = useRetrySource()
  const removeFromNotebook = useRemoveSourceFromNotebook()

  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current
    if (!container || !hasNextPage || isFetchingNextPage || !fetchNextPage) return
    if (container.scrollHeight - container.scrollTop - container.clientHeight < 200) fetchNextPage()
  }, [fetchNextPage, hasNextPage, isFetchingNextPage])

  const confirmDelete = async () => {
    if (!sourceToDelete) return
    await deleteSource.mutateAsync(sourceToDelete)
    setDeleteDialogOpen(false)
    setSourceToDelete(null)
    onRefresh?.()
  }

  const confirmRemove = async () => {
    if (!sourceToRemove) return
    await removeFromNotebook.mutateAsync({ notebookId, sourceId: sourceToRemove })
    setRemoveDialogOpen(false)
    setSourceToRemove(null)
  }

  return (
    <>
      <section className="notebook-sources-panel workspace-panel">
        <div className="notebook-panel-header">
          <strong>{t('navigation.sources')}</strong>
          <div>
            {onBulkContextModeChange && sources?.length ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label={t('sources.bulkContext')}>
                    <ListChecks className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onBulkContextModeChange('insights')}>{t('sources.includeAllInsights')}</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onBulkContextModeChange('full')}>{t('sources.includeAllFull')}</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onBulkContextModeChange('exclude')}>{t('sources.excludeAllFromContext')}</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label={t('sources.addSource')}>
                  <Plus className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setAddDialogOpen(true)}>
                  <Plus className="size-4" />
                  {t('sources.addSource')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setAddExistingDialogOpen(true)}>
                  <Link2 className="size-4" />
                  {t('sources.addExistingTitle')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div ref={scrollContainerRef} className="notebook-sources-scroll" onScroll={handleScroll}>
          {isLoading ? (
            <div className="flex h-full items-center justify-center"><LoadingSpinner /></div>
          ) : !sources?.length ? (
            <EmptyState icon={FileText} title={t('sources.noSourcesYet')} description={t('sources.createFirstSource')} />
          ) : (
            <div className="notebook-source-list">
              {sources.map((source, index) => (
                <div className="notebook-source-row" key={source.id}>
                  <span className="notebook-source-index">{index + 1}</span>
                  <SourceCard
                    source={source}
                    className="notebook-source-card"
                    onClick={(sourceId) => openModal('source', sourceId)}
                    onDelete={(sourceId) => {
                      setSourceToDelete(sourceId)
                      setDeleteDialogOpen(true)
                    }}
                    onRetry={(sourceId) => retrySource.mutate(sourceId)}
                    onRefreshContent={(sourceId) => retrySource.mutate(sourceId)}
                    onRemoveFromNotebook={(sourceId) => {
                      setSourceToRemove(sourceId)
                      setRemoveDialogOpen(true)
                    }}
                    onRefresh={onRefresh}
                    showRemoveFromNotebook
                    contextMode={contextSelections?.[source.id]}
                    onContextModeChange={onContextModeChange ? (mode) => onContextModeChange(source.id, mode) : undefined}
                  />
                </div>
              ))}
              {isFetchingNextPage ? <div className="flex justify-center py-4"><Loader2 className="size-5 animate-spin" /></div> : null}
            </div>
          )}
        </div>

        <Button variant="ghost" className="notebook-add-source-link" onClick={() => setAddDialogOpen(true)}>
          <Plus className="size-4" />
          {t('sources.addSource')}
        </Button>
      </section>

      <AddSourceDialog open={addDialogOpen} onOpenChange={setAddDialogOpen} defaultNotebookId={notebookId} />
      <AddExistingSourceDialog
        open={addExistingDialogOpen}
        onOpenChange={setAddExistingDialogOpen}
        notebookId={notebookId}
        onSuccess={onRefresh}
      />
      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title={t('sources.delete')}
        description={t('sources.deleteConfirm')}
        confirmText={t('common.delete')}
        onConfirm={confirmDelete}
        isLoading={deleteSource.isPending}
        confirmVariant="destructive"
      />
      <ConfirmDialog
        open={removeDialogOpen}
        onOpenChange={setRemoveDialogOpen}
        title={t('sources.removeFromNotebook')}
        description={t('sources.removeConfirm')}
        confirmText={t('common.remove')}
        onConfirm={confirmRemove}
        isLoading={removeFromNotebook.isPending}
        confirmVariant="default"
      />
    </>
  )
}
