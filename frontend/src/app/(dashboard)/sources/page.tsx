'use client'

import { type DragEvent, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

import { EmptyState } from '@/components/common/EmptyState'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { FileText, LayoutGrid, Link2, List, Mic, Plus, StickyNote } from '@/components/icons'
import { AppShell } from '@/components/layout/AppShell'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useCreateDialogs } from '@/lib/hooks/use-create-dialogs'
import { useMaterials } from '@/lib/hooks/use-materials'
import { useModalManager } from '@/lib/hooks/use-modal-manager'
import { useTranslation } from '@/lib/hooks/use-translation'
import type { MaterialCategory, MaterialListItem, MaterialSort } from '@/lib/types/api'
import { cn } from '@/lib/utils'

type MaterialView = 'list' | 'grid'
type MaterialGroup = 'today' | 'yesterday' | 'thisWeek' | 'earlier'

const categories: Array<MaterialCategory | 'all'> = ['all', 'document', 'web', 'note', 'audio']
const sorts: MaterialSort[] = ['updated_desc', 'created_desc', 'created_asc', 'title_asc']

function isCategory(value: string | null): value is MaterialCategory | 'all' {
  return value !== null && categories.includes(value as MaterialCategory | 'all')
}

function isSort(value: string | null): value is MaterialSort {
  return value !== null && sorts.includes(value as MaterialSort)
}

function groupMaterial(item: MaterialListItem): MaterialGroup {
  const now = new Date()
  const date = new Date(item.updated)
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const startYesterday = new Date(startToday)
  startYesterday.setDate(startYesterday.getDate() - 1)
  const startWeek = new Date(startToday)
  startWeek.setDate(startWeek.getDate() - 6)
  if (date >= startToday) return 'today'
  if (date >= startYesterday) return 'yesterday'
  if (date >= startWeek) return 'thisWeek'
  return 'earlier'
}

function MaterialsContent() {
  const { t, language } = useTranslation()
  const router = useRouter()
  const searchParams = useSearchParams()
  const { openSourceDialog } = useCreateDialogs()
  const { openModal } = useModalManager()
  const category = isCategory(searchParams.get('category')) ? searchParams.get('category') as MaterialCategory | 'all' : 'all'
  const sort = isSort(searchParams.get('sort')) ? searchParams.get('sort') as MaterialSort : 'updated_desc'
  const requestedView = searchParams.get('view')
  const view: MaterialView = requestedView === 'grid' ? 'grid' : 'list'
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [isFileDragActive, setIsFileDragActive] = useState(false)
  const dragDepthRef = useRef(0)
  const { data, isLoading, isFetching, isError, refetch } = useMaterials(category, sort)

  useEffect(() => {
    if (requestedView === 'list' || requestedView === 'grid') {
      localStorage.setItem('materials-view', requestedView)
      return
    }
    const storedView = localStorage.getItem('materials-view')
    if (storedView === 'grid') {
      const params = new URLSearchParams(searchParams.toString())
      params.set('view', 'grid')
      router.replace(`/sources?${params.toString()}`, { scroll: false })
    }
  }, [requestedView, router, searchParams])

  const updateParam = (key: 'category' | 'sort' | 'view', value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set(key, value)
    router.replace(`/sources?${params.toString()}`, { scroll: false })
  }

  const groups = useMemo(() => {
    const grouped: Record<MaterialGroup, MaterialListItem[]> = {
      today: [],
      yesterday: [],
      thisWeek: [],
      earlier: [],
    }
    data?.items.forEach((item) => grouped[groupMaterial(item)].push(item))
    return grouped
  }, [data?.items])

  const openMaterial = (item: MaterialListItem) => {
    setSelectedId(item.id)
    if (item.entity_type === 'podcast_episode') {
      router.push(`/podcasts?episode=${encodeURIComponent(item.id)}`)
      return
    }
    openModal(item.entity_type === 'note' ? 'note' : 'source', item.id)
  }

  const categoryLabel = (value: MaterialCategory | 'all') => {
    const labels = {
      all: t('simpleUi.materials.all'),
      document: t('simpleUi.materials.documents'),
      web: t('simpleUi.materials.webPages'),
      note: t('simpleUi.materials.notes'),
      audio: t('simpleUi.materials.audio'),
    }
    return labels[value]
  }

  const sortLabel = (value: MaterialSort) => {
    if (value === 'created_asc') return t('simpleUi.materials.oldestSort')
    if (value === 'title_asc') return t('simpleUi.materials.titleSort')
    return t('simpleUi.materials.recentSort')
  }

  const groupLabel = (value: MaterialGroup) => {
    if (value === 'today') return t('simpleUi.materials.today')
    if (value === 'yesterday') return t('simpleUi.materials.yesterday')
    if (value === 'thisWeek') return t('simpleUi.materials.thisWeek')
    return t('simpleUi.materials.earlier')
  }

  const materialIcon = (item: MaterialListItem) => {
    const icons = { document: FileText, web: Link2, note: StickyNote, audio: Mic }
    const Icon = icons[item.category]
    return <Icon className="size-[18px]" />
  }

  const hasFiles = (event: DragEvent<HTMLDivElement>) => Array.from(event.dataTransfer.types).includes('Files')

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    if (!hasFiles(event)) return
    event.preventDefault()
    dragDepthRef.current += 1
    setIsFileDragActive(true)
  }

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (!hasFiles(event)) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'copy'
  }

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (!hasFiles(event)) return
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1)
    if (dragDepthRef.current === 0) setIsFileDragActive(false)
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    if (!hasFiles(event)) return
    event.preventDefault()
    dragDepthRef.current = 0
    setIsFileDragActive(false)
    const files = Array.from(event.dataTransfer.files)
    if (files.length > 0) openSourceDialog(files)
  }

  const sourceTypeLabel = (item: MaterialListItem) => {
    if (item.category === 'web') return t('sources.type.link')
    if (item.category === 'note') return t('sources.type.text')
    return t('sources.type.file')
  }

  const materialMeta = (item: MaterialListItem) => {
    const date = new Intl.DateTimeFormat(language, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(item.updated))
    const searchable = item.entity_type === 'source' ? t('simpleUi.source.searchable') + ' ' + (item.metadata.is_searchable ? t('sources.yes') : t('sources.no')) : null
    return [item.entity_type === 'source' ? sourceTypeLabel(item) : categoryLabel(item.category), date, item.status, searchable].filter(Boolean).join(' · ')
  }

  const row = (item: MaterialListItem) => (
    <button
      key={`${item.entity_type}:${item.id}`}
      type="button"
      className={cn('material-row', `material-${item.category}`, selectedId === item.id && 'is-selected')}
      onClick={() => openMaterial(item)}
      onFocus={() => setSelectedId(item.id)}
    >
      <span className="material-icon"><span className="sr-only">{t('common.type')}</span>{materialIcon(item)}</span>
      <span className="min-w-0 flex-1 text-left">
        <span className="block truncate text-[14px] font-semibold text-foreground">{item.title}</span>
        <span className="mt-1 block truncate font-mono text-[11px] text-muted-foreground">{item.subtitle || materialMeta(item)}</span>
      </span>
      <span className="hidden shrink-0 font-mono text-[11px] text-muted-foreground sm:block">{materialMeta(item)}</span>
    </button>
  )

  const card = (item: MaterialListItem) => (
    <button
      key={`${item.entity_type}:${item.id}`}
      type="button"
      className={cn('material-card', `material-${item.category}`, selectedId === item.id && 'is-selected')}
      onClick={() => openMaterial(item)}
      onFocus={() => setSelectedId(item.id)}
    >
      <span className="material-icon"><span className="sr-only">{t('common.type')}</span>{materialIcon(item)}</span>
      <span className="mt-8 block text-left text-[15px] font-semibold text-foreground">{item.title}</span>
      <span className="mt-2 line-clamp-2 text-left text-[12px] leading-5 text-muted-foreground">{item.subtitle || materialMeta(item)}</span>
      <span className="mt-auto pt-6 text-left font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">{materialMeta(item)}</span>
    </button>
  )

  return (
    <AppShell>
      <div className="workspace-page materials-page" onDragEnter={handleDragEnter} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}>
        {isFileDragActive ? (
          <div className="materials-drop-overlay pointer-events-none fixed inset-0 z-40 grid place-items-center bg-background/70 p-6 text-center backdrop-blur-md" aria-live="polite">
            <div className="space-y-3">
              <FileText className="mx-auto size-10 text-foreground" aria-hidden="true" />
              <p className="text-lg font-semibold text-foreground">{t('simpleUi.materials.dropTitle')}</p>
              <p className="text-sm text-muted-foreground">{t('simpleUi.materials.dropDescription')}</p>
            </div>
          </div>
        ) : null}
        <header className="materials-header">
          <div className="flex items-center justify-between gap-6">
            <h1>{t('simpleUi.navigation.materials')}</h1>
            <Button onClick={() => openSourceDialog()} className="hidden sm:inline-flex">
              <Plus className="size-4" />
              {t('simpleUi.navigation.addMaterial')}
            </Button>
          </div>
          <h2>{t('simpleUi.materials.recent')}</h2>
          <div className="materials-toolbar">
            <div className="materials-filter-scroll">
              {categories.map((value) => (
                <button
                  key={value}
                  type="button"
                  data-category={value}
                  data-active={category === value}
                  className="material-filter"
                  onClick={() => updateParam('category', value)}
                >
                  {categoryLabel(value)}
                </button>
              ))}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Select
                value={sort}
                onValueChange={(value) => updateParam('sort', value)}
              >
                <SelectTrigger className="materials-sort" aria-label={t('simpleUi.materials.recentSort')}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {sorts.map((value) => <SelectItem key={value} value={value}>{sortLabel(value)}</SelectItem>)}
                </SelectContent>
              </Select>
              <button
                type="button"
                className="materials-view-toggle"
                aria-label={view === 'list' ? t('simpleUi.materials.gridView') : t('simpleUi.materials.listView')}
                onClick={() => updateParam('view', view === 'list' ? 'grid' : 'list')}
              >
                {view === 'list' ? <List className="size-[18px]" /> : <LayoutGrid className="size-[18px]" />}
              </button>
            </div>
          </div>
        </header>

        <div className="materials-body">
          {isLoading ? <div className="flex min-h-72 items-center justify-center"><LoadingSpinner /></div> : null}
          {isError ? (
            <div className="workspace-panel flex min-h-72 flex-col items-center justify-center gap-4">
              <p className="text-sm text-destructive">{t('sources.failedToLoad')}</p>
              <Button variant="outline" onClick={() => refetch()}>{t('common.refresh')}</Button>
            </div>
          ) : null}
          {!isLoading && !isError && data?.items.length === 0 ? (
            <div className="workspace-panel">
              <EmptyState icon={FileText} title={t('simpleUi.source.emptyTitle')} description={t('simpleUi.source.emptyDescription')} />
            </div>
          ) : null}
          {!isLoading && !isError && data && data.items.length > 0 ? (
            <div className={cn(view === 'grid' && 'materials-grid')}>
              {(Object.keys(groups) as MaterialGroup[]).map((group) => groups[group].length > 0 ? (
                <section key={group} className={cn('material-group', view === 'grid' && 'contents')}>
                  <div className={cn('material-group-title', view === 'grid' && 'col-span-full')}>{groupLabel(group)}</div>
                  <div className={cn(view === 'list' ? 'material-group-surface' : 'contents')}>
                    {groups[group].map(view === 'list' ? row : card)}
                  </div>
                </section>
              ) : null)}
            </div>
          ) : null}
          {isFetching && !isLoading ? <div className="py-4 text-center text-xs text-muted-foreground">{t('sources.loadingMore')}</div> : null}
        </div>
      </div>
    </AppShell>
  )
}

export default function MaterialsPage() {
  return <Suspense fallback={<AppShell><div className="flex h-full items-center justify-center"><LoadingSpinner /></div></AppShell>}><MaterialsContent /></Suspense>
}
