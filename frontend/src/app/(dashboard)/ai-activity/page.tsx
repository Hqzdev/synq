'use client'

import Link from 'next/link'
import { useState } from 'react'

import { ListChecks, Loader2 } from '@/components/icons'
import { AppShell } from '@/components/layout/AppShell'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAiTasks } from '@/lib/hooks/use-ai-tasks'
import { useNotebooks } from '@/lib/hooks/use-notebooks'
import { useTranslation } from '@/lib/hooks/use-translation'

export default function AiActivityPage() {
  const { t } = useTranslation()
  const [notebookId, setNotebookId] = useState('')
  const [action, setAction] = useState('')
  const [status, setStatus] = useState('')
  const { data: notebooks = [] } = useNotebooks()
  const { data: tasks = [], isLoading } = useAiTasks({
    notebook_id: notebookId || undefined,
    action: action || undefined,
    status: status || undefined,
  })

  return (
    <AppShell>
      <div className="flex-1 overflow-y-auto">
        <div className="workspace-content max-w-5xl space-y-6">
          <PageHeader title={t('aiActivity.title')} description={t('aiActivity.description')} />
          <div className="grid gap-3 sm:grid-cols-3">
            <Filter value={notebookId} onChange={setNotebookId} label={t('aiActivity.allNotebooks')}>
              {notebooks.map((notebook) => <SelectItem key={notebook.id} value={notebook.id}>{notebook.name}</SelectItem>)}
            </Filter>
            <Filter value={action} onChange={setAction} label={t('aiActivity.allActions')}>
              <SelectItem value="summary.generate">{t('aiActivity.summary')}</SelectItem>
              <SelectItem value="summary.regenerate">{t('aiActivity.regeneration')}</SelectItem>
              <SelectItem value="summary.accept">summary.accept</SelectItem>
              <SelectItem value="note.trash">note.trash</SelectItem>
              <SelectItem value="note.restore">note.restore</SelectItem>
              <SelectItem value="note.revision.restore">note.revision.restore</SelectItem>
              <SelectItem value="source.process">{t('aiActivity.sourceProcessing')}</SelectItem>
              <SelectItem value="source.transform">source.transform</SelectItem>
              <SelectItem value="podcast.generate">{t('aiActivity.podcast')}</SelectItem>
            </Filter>
            <Filter value={status} onChange={setStatus} label={t('aiActivity.allStatuses')}>
              <SelectItem value="queued">{t('aiActivity.queued')}</SelectItem>
              <SelectItem value="running">{t('aiActivity.running')}</SelectItem>
              <SelectItem value="completed">{t('aiActivity.completed')}</SelectItem>
              <SelectItem value="failed">{t('aiActivity.failed')}</SelectItem>
            </Filter>
          </div>
          {isLoading ? (
            <div className="flex justify-center py-12"><Loader2 className="size-5 animate-spin" /></div>
          ) : tasks.length === 0 ? (
            <div className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">{t('aiActivity.empty')}</div>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => (
                <article key={task.id} className="rounded-lg border bg-card p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex gap-3">
                      <span className="rounded-md bg-muted p-2"><ListChecks className="size-4" /></span>
                      <div>
                        <div className="font-medium">{task.action}</div>
                        <div className="text-sm text-muted-foreground">{task.notebook_name || task.notebook_id}</div>
                      </div>
                    </div>
                    <Badge variant={task.status === 'failed' ? 'destructive' : 'outline'}>{task.status}</Badge>
                  </div>
                  <div className="mt-3 grid gap-2 text-sm text-muted-foreground sm:grid-cols-3">
                    <span>{task.created ? new Date(task.created).toLocaleString() : '—'}</span>
                    <span>{task.model_id || '—'}</span>
                    <span>{t('aiActivity.materials', { count: task.selected_material_ids.length })}</span>
                  </div>
                  {task.error ? <div className="mt-3 rounded bg-destructive/10 p-2 text-sm text-destructive">{task.error}</div> : null}
                  {task.target_type === 'note' && task.target_id ? (
                    <Link className="mt-3 inline-block text-sm text-primary underline" href={`/notebooks/${task.notebook_id}?modal=note&id=${encodeURIComponent(task.target_id)}`}>
                      {t('aiActivity.openResult')}
                    </Link>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  )
}

interface FilterProps {
  value: string
  onChange: (value: string) => void
  label: string
  children: React.ReactNode
}

function Filter({ value, onChange, label, children }: FilterProps) {
  return (
    <Select value={value || 'all'} onValueChange={(nextValue) => onChange(nextValue === 'all' ? '' : nextValue)}>
      <SelectTrigger className="w-full" aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{label}</SelectItem>
        {children}
      </SelectContent>
    </Select>
  )
}
