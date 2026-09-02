'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

import { ExternalLink, FileQuestion, Link2, Loader2, Mic, Search, StickyNote } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { GeneratePodcastDialog } from '@/components/podcasts/GeneratePodcastDialog'
import { resolvePodcastAssetUrl } from '@/lib/api/podcasts'
import { sourcesApi } from '@/lib/api/sources'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useModalManager } from '@/lib/hooks/use-modal-manager'
import { usePodcastEpisodes } from '@/lib/hooks/use-podcasts'
import { useSearch } from '@/lib/hooks/use-search'
import { useSource } from '@/lib/hooks/use-sources'
import type { NoteResponse, SourceListResponse } from '@/lib/types/api'
import type { WorkspaceItem, WorkspaceItemConfig } from '@/lib/types/workspace'
import type { ContextSelections } from '@/lib/types/notebook-context'
import type { SourceBulkAction } from '@/lib/utils/source-context'
import { ChatColumn } from '../ChatColumn'
import { ResearchNotePanel } from '../ResearchNotePanel'
import { SourcesColumn } from '../SourcesColumn'

interface WorkspacePanelProps {
  item: WorkspaceItem
  notebookId: string
  notebookName: string
  notes?: NoteResponse[]
  notesLoading: boolean
  sources: SourceListResponse[]
  sourcesLoading: boolean
  contextSelections: ContextSelections
  onConfigChange: (patch: Partial<WorkspaceItemConfig>) => void
  onSourceContextChange: (sourceId: string, mode: 'full' | 'insights' | 'off') => void
  onBulkSourceContextChange: (mode: SourceBulkAction) => void
  onRefreshSources: () => void
  hasNextPage: boolean
  isFetchingNextPage: boolean
  fetchNextPage: () => unknown
  sharedDrafts: Record<string, string>
  onDraftChange: (noteId: string, content: string) => void
  onRequestNote: (noteId: string, heading?: string) => void
}

const EMPTY_SOURCE_VALUE = '__synq-empty-source__'
const EMPTY_NOTE_VALUE = '__synq-empty-note__'
const EMPTY_EPISODE_VALUE = '__synq-empty-episode__'

function EmptySelection({ label }: { label: string }) {
  return <div className="workspace-empty"><FileQuestion className="size-7" /><span>{label}</span></div>
}

function DocumentPanel({ item, sources, onConfigChange }: Pick<WorkspacePanelProps, 'item' | 'sources' | 'onConfigChange'>) {
  const sourceId = item.config.source_id ?? ''
  const { data: source, isLoading } = useSource(sourceId)
  const { openModal } = useModalManager()
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const page = item.config.page ?? 1
  const isPdf = source?.asset?.file_path?.toLowerCase().endsWith('.pdf') ?? false

  useEffect(() => {
    if (!sourceId || !isPdf) { setPdfUrl(null); return }
    let active = true
    let objectUrl = ''
    sourcesApi.downloadFile(sourceId).then((response) => {
      if (!active) return
      objectUrl = URL.createObjectURL(response.data)
      setPdfUrl(objectUrl)
    }).catch(() => setPdfUrl(null))
    return () => {
      active = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [isPdf, sourceId])

  return (
    <div className="workspace-simple-panel">
      <Select value={sourceId || EMPTY_SOURCE_VALUE} onValueChange={(value) => onConfigChange({ source_id: value === EMPTY_SOURCE_VALUE ? null : value, page: 1 })}>
        <SelectTrigger size="sm" className="w-full text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={EMPTY_SOURCE_VALUE}>Choose a source</SelectItem>
          {sources.map((entry) => <SelectItem key={entry.id} value={entry.id}>{entry.title || 'Untitled source'}</SelectItem>)}
        </SelectContent>
      </Select>
      {isLoading ? <Loader2 className="workspace-spinner size-5" /> : null}
      {!sourceId ? <EmptySelection label="Choose a document or PDF" /> : null}
      {sourceId && !isLoading && !source ? <EmptySelection label="This source is no longer available" /> : null}
      {source && isPdf && pdfUrl ? <div className="workspace-pdf"><div><Button variant="outline" size="sm" onClick={() => onConfigChange({ page: Math.max(1, page - 1) })}>−</Button><span>Page {page}</span><Button variant="outline" size="sm" onClick={() => onConfigChange({ page: page + 1 })}>+</Button></div><iframe title={source.title || 'PDF document'} src={`${pdfUrl}#page=${page}&view=FitH`} /></div> : null}
      {source && !isPdf ? <div className="workspace-document-body"><div className="workspace-document-title"><strong>{source.title || 'Untitled source'}</strong><Button variant="ghost" size="icon" onClick={() => openModal('source', source.id)}><ExternalLink className="size-4" /></Button></div><div className="workspace-document-text">{source.full_text || 'No extracted text available.'}</div></div> : null}
    </div>
  )
}

function SearchPanel({ item, onConfigChange }: Pick<WorkspacePanelProps, 'item' | 'onConfigChange'>) {
  const search = useSearch()
  const searchMutate = search.mutate
  const { openModal } = useModalManager()
  const query = item.config.query ?? ''
  const mode = item.config.mode ?? 'text'
  const initialQuery = useRef(query)

  const runSearch = () => {
    if (!query.trim()) return
    searchMutate({
      query: query.trim(),
      type: mode,
      limit: 20,
      search_sources: item.config.search_sources ?? true,
      search_notes: item.config.search_notes ?? true,
      minimum_score: 0,
    })
  }

  useEffect(() => {
    const value = initialQuery.current.trim()
    if (!value) return
    searchMutate({ query: value, type: mode, limit: 20, search_sources: item.config.search_sources ?? true, search_notes: item.config.search_notes ?? true, minimum_score: 0 })
  }, [item.config.search_notes, item.config.search_sources, mode, searchMutate])

  return (
    <div className="workspace-simple-panel">
      <div className="workspace-search-row">
        <Input value={query} placeholder="Search everything" onChange={(event) => onConfigChange({ query: event.target.value })} onKeyDown={(event) => { if (event.key === 'Enter') runSearch() }} />
        <Button size="icon" onClick={runSearch} disabled={search.isPending}><Search className="size-4" /></Button>
      </div>
      <div className="workspace-segmented">
        <button type="button" data-active={mode === 'text'} onClick={() => onConfigChange({ mode: 'text' })}>Text</button>
        <button type="button" data-active={mode === 'vector'} onClick={() => onConfigChange({ mode: 'vector' })}>Vector</button>
      </div>
      <div className="workspace-result-list">
        {search.data?.results.map((result) => (
          <button key={`${result.type}-${result.id}`} type="button" onClick={() => openModal(result.type === 'note' ? 'note' : 'source', result.parent_id || result.id)}>
            <strong>{result.title || 'Untitled result'}</strong>
            <span>{Math.round(result.final_score * 100)}%</span>
          </button>
        ))}
        {!search.isPending && search.data?.results.length === 0 ? <EmptySelection label="No results" /> : null}
      </div>
    </div>
  )
}

function OutlinePanel({ item, notes = [], onConfigChange, onRequestNote }: Pick<WorkspacePanelProps, 'item' | 'notes' | 'onConfigChange' | 'onRequestNote'>) {
  const noteId = item.config.note_id ?? notes[0]?.id ?? ''
  const note = notes.find((entry) => entry.id === noteId)
  const headings = useMemo(() => (note?.content ?? '').split('\n').flatMap((line) => {
    const match = /^(#{1,6})\s+(.+)$/.exec(line)
    return match ? [{ level: match[1].length, title: match[2] }] : []
  }), [note?.content])

  return (
    <div className="workspace-simple-panel">
      <Select value={noteId || EMPTY_NOTE_VALUE} onValueChange={(value) => onConfigChange({ note_id: value === EMPTY_NOTE_VALUE ? null : value })}>
        <SelectTrigger size="sm" className="w-full text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={EMPTY_NOTE_VALUE}>Choose a note</SelectItem>
          {notes.map((entry) => <SelectItem key={entry.id} value={entry.id}>{entry.title || 'Untitled note'}</SelectItem>)}
        </SelectContent>
      </Select>
      <div className="workspace-outline-list">
        {headings.map((heading, index) => <button key={`${heading.title}-${index}`} type="button" style={{ paddingLeft: `${12 + (heading.level - 1) * 14}px` }} onClick={() => onRequestNote(noteId, heading.title)}>{heading.title}</button>)}
        {note && headings.length === 0 ? <EmptySelection label="No Markdown headings" /> : null}
        {!note ? <EmptySelection label="Choose an available note" /> : null}
      </div>
    </div>
  )
}

function CitationsPanel({ sources, contextSelections }: Pick<WorkspacePanelProps, 'sources' | 'contextSelections'>) {
  const { openModal } = useModalManager()
  const active = sources.filter((source) => contextSelections.sources[source.id] !== 'off')
  return <div className="workspace-citations-list">{active.map((source, index) => <button key={source.id} type="button" onClick={() => openModal('source', source.id)}><span>{index + 1}</span><Link2 className="size-4" /><strong>{source.title || 'Untitled source'}</strong></button>)}{active.length === 0 ? <EmptySelection label="No context sources selected" /> : null}</div>
}

function PodcastPanel({ item, onConfigChange }: Pick<WorkspacePanelProps, 'item' | 'onConfigChange'>) {
  const { episodes, isLoading } = usePodcastEpisodes()
  const [createOpen, setCreateOpen] = useState(false)
  const [audioUrl, setAudioUrl] = useState<string | undefined>()
  const episodeId = item.config.episode_id ?? ''
  const episode = episodes.find((entry) => entry.id === episodeId)

  useEffect(() => {
    let active = true
    resolvePodcastAssetUrl(episode?.audio_url ?? episode?.audio_file).then((url) => { if (active) setAudioUrl(url) })
    return () => { active = false }
  }, [episode?.audio_file, episode?.audio_url])

  return (
    <div className="workspace-simple-panel">
      <div className="workspace-podcast-picker"><Select value={episodeId || EMPTY_EPISODE_VALUE} onValueChange={(value) => onConfigChange({ episode_id: value === EMPTY_EPISODE_VALUE ? null : value })}><SelectTrigger size="sm" className="min-w-0 flex-1 text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value={EMPTY_EPISODE_VALUE}>Choose an episode</SelectItem>{episodes.map((entry) => <SelectItem key={entry.id} value={entry.id}>{entry.name}</SelectItem>)}</SelectContent></Select><Button variant="outline" size="sm" onClick={() => setCreateOpen(true)}>Create</Button></div>
      {isLoading ? <Loader2 className="workspace-spinner size-5" /> : null}
      {!episode ? <EmptySelection label="Choose a podcast episode" /> : <div className="workspace-podcast"><Mic className="size-8" /><strong>{episode.name}</strong><span>{episode.job_status ?? 'unknown'}</span>{audioUrl ? <audio controls src={audioUrl} /> : null}</div>}
      <GeneratePodcastDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  )
}

export function WorkspacePanel(props: WorkspacePanelProps) {
  const { item } = props
  if (item.type === 'note') {
    const noteId = item.config.note_id ?? ''
    return <ResearchNotePanel notes={props.notes} isLoading={props.notesLoading} notebookId={props.notebookId} selectedNoteId={noteId} onSelectedNoteChange={(id) => props.onConfigChange({ note_id: id })} sharedContent={noteId ? props.sharedDrafts[noteId] : undefined} onContentChange={(id, content) => props.onDraftChange(id, content)} instanceId={item.id} />
  }
  if (item.type === 'sources') return <SourcesColumn sources={props.sources} isLoading={props.sourcesLoading} notebookId={props.notebookId} notebookName={props.notebookName} onRefresh={props.onRefreshSources} contextSelections={props.contextSelections.sources} onContextModeChange={props.onSourceContextChange} onBulkContextModeChange={props.onBulkSourceContextChange} hasNextPage={props.hasNextPage} isFetchingNextPage={props.isFetchingNextPage} fetchNextPage={props.fetchNextPage} />
  if (item.type === 'chat') return <ChatColumn notebookId={props.notebookId} contextSelections={props.contextSelections} sources={props.sources} sourcesLoading={props.sourcesLoading} sessionId={item.config.session_id ?? undefined} onSessionChange={(sessionId) => props.onConfigChange({ session_id: sessionId })} />
  if (item.type === 'document') return <DocumentPanel {...props} />
  if (item.type === 'search') return <SearchPanel {...props} />
  if (item.type === 'outline') return <OutlinePanel {...props} />
  if (item.type === 'citations') return <CitationsPanel {...props} />
  if (item.type === 'podcast') return <PodcastPanel {...props} />
  return <div className="workspace-empty"><StickyNote className="size-7" /></div>
}
