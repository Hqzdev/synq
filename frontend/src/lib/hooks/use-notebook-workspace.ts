'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'

import { notebooksApi } from '@/lib/api/notebooks'
import {
  WorkspaceClipboard,
  WorkspaceLayoutEngine,
  type WorkspaceItemConfig,
  type WorkspaceLayout,
  type WorkspaceSaveStatus,
  type WorkspaceResizeCorner,
  type WorkspaceWindowType,
} from '@/lib/types/workspace'

const SAVE_DELAY = 500
const HISTORY_LIMIT = 50

export function useNotebookWorkspace(notebookId: string) {
  const query = useQuery({
    queryKey: ['notebook-workspace', notebookId],
    queryFn: () => notebooksApi.getWorkspaceLayout(notebookId),
    enabled: Boolean(notebookId),
  })
  const mutation = useMutation({
    mutationFn: (layout: WorkspaceLayout) => notebooksApi.updateWorkspaceLayout(notebookId, layout),
  })
  const saveLayout = mutation.mutate
  const [layout, setLayout] = useState<WorkspaceLayout | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [saveStatus, setSaveStatus] = useState<WorkspaceSaveStatus>('saved')
  const [historyVersion, setHistoryVersion] = useState(0)
  const [hasClipboard, setHasClipboard] = useState(false)
  const past = useRef<WorkspaceLayout[]>([])
  const future = useRef<WorkspaceLayout[]>([])
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const saveGeneration = useRef(0)

  useEffect(() => {
    if (!query.data) return
    setLayout(WorkspaceLayoutEngine.clone(query.data))
    setSelectedId(query.data.items[0]?.id ?? null)
    setHasClipboard(Boolean(WorkspaceClipboard.read(notebookId)))
    past.current = []
    future.current = []
    setHistoryVersion((value) => value + 1)
  }, [notebookId, query.data])

  useEffect(() => () => {
    if (saveTimer.current) clearTimeout(saveTimer.current)
  }, [])

  const persist = useCallback((next: WorkspaceLayout) => {
    if (saveTimer.current) clearTimeout(saveTimer.current)
    const generation = saveGeneration.current + 1
    saveGeneration.current = generation
    setSaveStatus('saving')
    saveTimer.current = setTimeout(() => {
      saveLayout(next, {
        onSuccess: () => {
          if (saveGeneration.current === generation) setSaveStatus('saved')
        },
        onError: () => {
          if (saveGeneration.current === generation) setSaveStatus('failed')
        },
      })
    }, SAVE_DELAY)
  }, [saveLayout])

  const commit = useCallback((next: WorkspaceLayout) => {
    if (!layout || !WorkspaceLayoutEngine.isValid(next)) return false
    past.current = [...past.current.slice(-(HISTORY_LIMIT - 1)), WorkspaceLayoutEngine.clone(layout)]
    future.current = []
    setLayout(next)
    setHistoryVersion((value) => value + 1)
    persist(next)
    return true
  }, [layout, persist])

  const undo = useCallback(() => {
    if (!layout) return
    const previous = past.current.at(-1)
    if (!previous) return
    past.current = past.current.slice(0, -1)
    future.current = [WorkspaceLayoutEngine.clone(layout), ...future.current].slice(0, HISTORY_LIMIT)
    setLayout(previous)
    setHistoryVersion((value) => value + 1)
    persist(previous)
  }, [layout, persist])

  const redo = useCallback(() => {
    if (!layout) return
    const next = future.current[0]
    if (!next) return
    future.current = future.current.slice(1)
    past.current = [...past.current, WorkspaceLayoutEngine.clone(layout)].slice(-HISTORY_LIMIT)
    setLayout(next)
    setHistoryVersion((value) => value + 1)
    persist(next)
  }, [layout, persist])

  const add = useCallback((type: WorkspaceWindowType, config: WorkspaceItemConfig = {}) => {
    if (!layout) return false
    const next = WorkspaceLayoutEngine.add(layout, type, config)
    if (!next) return false
    const added = next.items.at(-1)
    if (added) setSelectedId(added.id)
    return commit(next)
  }, [commit, layout])

  const remove = useCallback((id: string) => {
    if (!layout) return false
    const next = WorkspaceLayoutEngine.remove(layout, id)
    if (selectedId === id) setSelectedId(next.items[0]?.id ?? null)
    return commit(next)
  }, [commit, layout, selectedId])

  const duplicate = useCallback((id: string) => {
    if (!layout) return false
    const source = layout.items.find((item) => item.id === id)
    if (!source) return false
    const next = WorkspaceLayoutEngine.duplicate(layout, source)
    if (!next) return false
    setSelectedId(next.items.at(-1)?.id ?? id)
    return commit(next)
  }, [commit, layout])

  const copy = useCallback((id: string) => {
    const source = layout?.items.find((item) => item.id === id)
    if (!source) return false
    WorkspaceClipboard.write(notebookId, source)
    setHasClipboard(true)
    return true
  }, [layout, notebookId])

  const cut = useCallback((id: string) => {
    if (!copy(id)) return false
    return remove(id)
  }, [copy, remove])

  const paste = useCallback(() => {
    if (!layout) return false
    const source = WorkspaceClipboard.read(notebookId)
    if (!source) return false
    const next = WorkspaceLayoutEngine.duplicate(layout, source)
    if (!next) return false
    setSelectedId(next.items.at(-1)?.id ?? null)
    return commit(next)
  }, [commit, layout, notebookId])

  const updateConfig = useCallback((id: string, patch: Partial<WorkspaceItemConfig>) => {
    if (!layout) return false
    const item = layout.items.find((entry) => entry.id === id)
    if (!item) return false
    const unchanged = Object.entries(patch).every(([key, value]) => item.config[key as keyof WorkspaceItemConfig] === value)
    if (unchanged) return true
    return commit(WorkspaceLayoutEngine.updateConfig(layout, id, patch))
  }, [commit, layout])

  const retrySave = useCallback(() => {
    if (layout) persist(layout)
  }, [layout, persist])

  const applyGrid = useCallback((grid: import('react-grid-layout').Layout) => {
    if (!layout) return false
    const next = WorkspaceLayoutEngine.fromGrid(layout, grid)
    return next ? commit(next) : false
  }, [commit, layout])

  const toggleAutoFit = useCallback(() => {
    if (layout) commit({ ...layout, auto_fit: !layout.auto_fit })
  }, [commit, layout])

  const applyMosaic = useCallback(() => {
    if (layout) commit(WorkspaceLayoutEngine.mosaic(layout))
  }, [commit, layout])

  const applyFocus = useCallback(() => {
    if (!layout || !selectedId) return false
    const next = WorkspaceLayoutEngine.focus(layout, selectedId)
    return next ? commit(next) : false
  }, [commit, layout, selectedId])

  const reset = useCallback(() => {
    const next = WorkspaceLayoutEngine.defaultLayout()
    setSelectedId(next.items[0]?.id ?? null)
    return layout ? commit(next) : false
  }, [commit, layout])

  const move = useCallback((id: string, dx: number, dy: number) => {
    if (!layout) return false
    const next = WorkspaceLayoutEngine.move(layout, id, dx, dy)
    return next ? commit(next) : false
  }, [commit, layout])

  const resizeFromCorner = useCallback((id: string, corner: WorkspaceResizeCorner, dx: number, dy: number) => {
    if (!layout) return false
    const next = WorkspaceLayoutEngine.resizeFromCorner(layout, id, corner, dx, dy)
    return next ? commit(next) : false
  }, [commit, layout])

  return {
    query,
    layout,
    selectedId,
    setSelectedId,
    saveStatus,
    hasClipboard,
    canUndo: historyVersion >= 0 && past.current.length > 0,
    canRedo: historyVersion >= 0 && future.current.length > 0,
    hasSpace: layout ? WorkspaceLayoutEngine.hasSpace(layout) : false,
    add,
    remove,
    duplicate,
    copy,
    cut,
    paste,
    updateConfig,
    retrySave,
    applyGrid,
    toggleAutoFit,
    applyMosaic,
    applyFocus,
    reset,
    move,
    resizeFromCorner,
    undo,
    redo,
  }
}
