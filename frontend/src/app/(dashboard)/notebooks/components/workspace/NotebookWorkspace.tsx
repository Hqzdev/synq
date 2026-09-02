'use client'

import { useCallback, useEffect, useMemo, useState, type KeyboardEvent as ReactKeyboardEvent, type Ref } from 'react'
import { getCompactor, GridLayout, useContainerWidth, type Layout, type LayoutItem, type ResizeHandleAxis } from 'react-grid-layout'
import { toast } from 'sonner'

import { ChevronDown, LayoutGrid, Plus, Redo2, Undo2 } from '@/components/icons'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useMediaQuery } from '@/lib/hooks/use-media-query'
import { useNotebookWorkspace } from '@/lib/hooks/use-notebook-workspace'
import { useTranslation } from '@/lib/hooks/use-translation'
import type { NoteResponse, SourceListResponse } from '@/lib/types/api'
import type { ContextSelections } from '@/lib/types/notebook-context'
import type { SourceBulkAction } from '@/lib/utils/source-context'
import type { WorkspaceResizeCorner, WorkspaceWindowType } from '@/lib/types/workspace'
import { WORKSPACE_WINDOW_TYPES, WorkspaceLayoutEngine } from '@/lib/types/workspace'
import { WorkspaceCard } from './WorkspaceCard'
import { WorkspacePanel } from './WorkspacePanels'

const fixedCompactor = getCompactor(null, false, true)
const verticalFixedCompactor = getCompactor('vertical', false, true)

interface NotebookWorkspaceProps {
  notebookId: string
  notebookName: string
  notes?: NoteResponse[]
  notesLoading: boolean
  sources: SourceListResponse[]
  sourcesLoading: boolean
  contextSelections: ContextSelections
  onSourceContextChange: (sourceId: string, mode: 'full' | 'insights' | 'off') => void
  onBulkSourceContextChange: (mode: SourceBulkAction) => void
  onRefreshSources: () => void
  hasNextPage: boolean
  isFetchingNextPage: boolean
  fetchNextPage: () => unknown
}

function deltaForKey(key: string): [number, number] | null {
  if (key === 'ArrowLeft') return [-1, 0]
  if (key === 'ArrowRight') return [1, 0]
  if (key === 'ArrowUp') return [0, -1]
  if (key === 'ArrowDown') return [0, 1]
  return null
}

function acceptsWorkspaceShortcut(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return true
  return !target.closest('input, textarea, select, [contenteditable="true"], [role="textbox"]')
}

export function NotebookWorkspace(props: NotebookWorkspaceProps) {
  const { t } = useTranslation()
  const windowLabels: Record<WorkspaceWindowType, string> = {
    note: t('workspace.noteWindow'),
    sources: t('workspace.sourcesWindow'),
    chat: t('workspace.chatWindow'),
    document: t('workspace.documentWindow'),
    search: t('workspace.searchWindow'),
    outline: t('workspace.outlineWindow'),
    citations: t('workspace.citationsWindow'),
    podcast: t('workspace.podcastWindow'),
  }
  const workspace = useNotebookWorkspace(props.notebookId)
  const isMobile = useMediaQuery('(max-width: 767px)')
  const { width, containerRef, mounted, measureWidth } = useContainerWidth({ measureBeforeMount: true })
  const [interaction, setInteraction] = useState<LayoutItem | null>(null)
  const [sharedDrafts, setSharedDrafts] = useState<Record<string, string>>({})
  const layoutReady = Boolean(workspace.layout)

  useEffect(() => {
    if (!layoutReady || isMobile) return
    const frame = window.requestAnimationFrame(measureWidth)
    return () => window.cancelAnimationFrame(frame)
  }, [isMobile, layoutReady, measureWidth])

  useEffect(() => {
    if (!props.notes) return
    setSharedDrafts((previous) => {
      const next = { ...previous }
      for (const note of props.notes ?? []) if (!(note.id in next)) next[note.id] = note.content ?? ''
      return next
    })
  }, [props.notes])

  useEffect(() => {
    if (workspace.saveStatus !== 'failed') return
    toast.error(t('workspace.saveFailed'), { action: { label: t('workspace.retry'), onClick: workspace.retrySave } })
  }, [t, workspace.retrySave, workspace.saveStatus])

  const reject = useCallback(() => toast.error(t('workspace.noSpace')), [t])
  const addWindow = useCallback((type: WorkspaceWindowType) => {
    if (!workspace.add(type)) reject()
  }, [reject, workspace])

  const deleteWindow = useCallback((id: string) => {
    if (!workspace.remove(id)) return
    toast.success(t('workspace.windowDeleted'), { action: { label: t('workspace.undo'), onClick: workspace.undo } })
  }, [t, workspace])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!acceptsWorkspaceShortcut(event.target)) return
      const modifier = event.metaKey || event.ctrlKey
      const key = event.key.toLowerCase()
      if (modifier && key === 'z') {
        event.preventDefault()
        if (event.shiftKey) workspace.redo()
        else workspace.undo()
        return
      }
      if (!workspace.selectedId) return
      if (modifier && key === 'c') { event.preventDefault(); workspace.copy(workspace.selectedId) }
      if (modifier && key === 'x') { event.preventDefault(); workspace.cut(workspace.selectedId) }
      if (modifier && key === 'v') { event.preventDefault(); if (!workspace.paste()) reject() }
      if (event.key === 'Delete' || event.key === 'Backspace') { event.preventDefault(); deleteWindow(workspace.selectedId) }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [deleteWindow, reject, workspace])

  const requestNote = useCallback((noteId: string, heading?: string) => {
    if (!workspace.layout) return
    const noteWindow = workspace.layout.items.find((item) => item.type === 'note' && item.config.note_id === noteId)
    if (!noteWindow) {
      if (!workspace.add('note', { note_id: noteId })) { reject(); return }
      return
    }
    workspace.setSelectedId(noteWindow.id)
    if (heading) window.setTimeout(() => window.dispatchEvent(new CustomEvent('workspace-note-heading', { detail: { instanceId: noteWindow?.id, heading } })), 0)
  }, [reject, workspace])

  const gridLayout = useMemo(() => workspace.layout ? WorkspaceLayoutEngine.toGrid(workspace.layout.items) : [], [workspace.layout])
  const rowHeight = Math.max(150, Math.min(250, Math.floor((typeof window === 'undefined' ? 900 : window.innerHeight - 245) / 4)))

  if (workspace.query.isLoading || !workspace.layout) return <div className="workspace-loading">{t('common.loading')}</div>
  if (workspace.query.isError) return <div className="workspace-loading">{t('common.error')}</div>

  const renderCard = (itemId: string) => {
    const item = workspace.layout?.items.find((entry) => entry.id === itemId)
    if (!item) return null
    return (
      <WorkspaceCard
        itemId={item.id}
        title={windowLabels[item.type]}
        area={item.w * item.h}
        selected={workspace.selectedId === item.id}
        canCreate={workspace.hasSpace}
        canPaste={workspace.hasClipboard}
        onSelect={() => workspace.setSelectedId(item.id)}
        onDuplicate={() => { if (!workspace.duplicate(item.id)) reject() }}
        onCut={() => workspace.cut(item.id)}
        onCopy={() => workspace.copy(item.id)}
        onPaste={() => { if (!workspace.paste()) reject() }}
        onDelete={() => deleteWindow(item.id)}
        onMove={(dx, dy) => { if (!workspace.move(item.id, dx, dy)) reject() }}
      >
        <WorkspacePanel
          {...props}
          item={item}
          onConfigChange={(patch) => workspace.updateConfig(item.id, patch)}
          sharedDrafts={sharedDrafts}
          onDraftChange={(noteId, content) => setSharedDrafts((previous) => ({ ...previous, [noteId]: content }))}
          onRequestNote={requestNote}
        />
      </WorkspaceCard>
    )
  }

  const onStop = (next: Layout) => {
    setInteraction(null)
    if (!workspace.applyGrid(next)) reject()
  }

  const resizeHandle = (axis: ResizeHandleAxis, ref: Ref<HTMLElement>) => {
    const corner = axis as WorkspaceResizeCorner
    const handleKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
      const delta = deltaForKey(event.key)
      if (!delta) return
      const itemId = event.currentTarget.closest('.react-grid-item')?.querySelector<HTMLElement>('[data-workspace-id]')?.dataset.workspaceId
      if (!itemId) return
      event.preventDefault()
      if (!workspace.resizeFromCorner(itemId, corner, ...delta)) reject()
    }
    const selectItem = (event: React.PointerEvent<HTMLButtonElement>) => {
      const itemId = event.currentTarget.closest('.react-grid-item')?.querySelector<HTMLElement>('[data-workspace-id]')?.dataset.workspaceId
      if (itemId) workspace.setSelectedId(itemId)
    }
    return (
      <button
        type="button"
        ref={ref as Ref<HTMLButtonElement>}
        className="workspace-corner-resize"
        data-axis={corner}
        aria-label={t('workspace.resizeCorner', { corner: corner.toUpperCase() })}
        onKeyDown={handleKeyDown}
        onPointerDown={selectItem}
      />
    )
  }

  return (
    <div className="modular-workspace">
      <div className="workspace-toolbar">
        <div className={`workspace-save-state workspace-save-${workspace.saveStatus}`}><span />{t(`workspace.${workspace.saveStatus}`)}</div>
        <div className="workspace-toolbar-actions">
          <Button variant="ghost" size="icon" onClick={workspace.undo} disabled={!workspace.canUndo} aria-label={t('workspace.undo')}><Undo2 className="size-4" /></Button>
          <Button variant="ghost" size="icon" onClick={workspace.redo} disabled={!workspace.canRedo} aria-label={t('workspace.redo')}><Redo2 className="size-4" /></Button>
          <button type="button" className="workspace-auto-fit" data-active={workspace.layout.auto_fit} onClick={workspace.toggleAutoFit}><span />{t('workspace.autoFit')}</button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="outline" size="sm"><LayoutGrid className="size-4" />{t('workspace.layout')}<ChevronDown className="size-3.5" /></Button></DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={workspace.applyMosaic}>{t('workspace.mosaic')}</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => { if (!workspace.applyFocus()) reject() }} disabled={!workspace.selectedId}>{t('workspace.focusSelected')}</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={workspace.reset}>{t('workspace.resetDefault')}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {interaction ? <div className="workspace-size-indicator">{interaction.w}×{interaction.h}</div> : null}

      {isMobile ? (
        <div className="workspace-mobile-tabs">
          {WorkspaceLayoutEngine.sorted(workspace.layout.items).map((item) => <div key={item.id} className="workspace-mobile-slide">{renderCard(item.id)}</div>)}
        </div>
      ) : (
        <div ref={containerRef} className="workspace-grid-wrap">
          {mounted ? (
            <GridLayout
              width={width}
              layout={gridLayout}
              gridConfig={{ cols: 2, rowHeight, margin: [14, 14], containerPadding: [0, 0], maxRows: 4 }}
              dragConfig={{ enabled: true, bounded: true, handle: '.workspace-drag-handle', cancel: '.workspace-card-content, .workspace-card-menu, .workspace-corner-resize' }}
              resizeConfig={{ enabled: true, handles: ['nw', 'ne', 'sw', 'se'], handleComponent: resizeHandle }}
              compactor={workspace.layout.auto_fit ? verticalFixedCompactor : fixedCompactor}
              onDrag={(_layout, _old, current) => setInteraction(current)}
              onResize={(_layout, _old, current) => setInteraction(current)}
              onDragStop={onStop}
              onResizeStop={onStop}
              autoSize={false}
              className="workspace-grid"
            >
              {workspace.layout.items.map((item) => <div key={item.id}>{renderCard(item.id)}</div>)}
            </GridLayout>
          ) : null}
        </div>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger asChild><Button className="notebook-workspace-add-button" size="icon" disabled={!workspace.hasSpace} aria-label={t('workspace.addWindow')}><Plus className="size-5" /></Button></DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="end" className="workspace-window-catalog">
          {WORKSPACE_WINDOW_TYPES.map((type) => <DropdownMenuItem key={type} onSelect={() => addWindow(type)}><span className={`workspace-catalog-dot workspace-catalog-${type}`} />{windowLabels[type]}</DropdownMenuItem>)}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
