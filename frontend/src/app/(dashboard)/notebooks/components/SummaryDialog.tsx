'use client'

import { useEffect, useMemo, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { Loader2, Sparkles } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useAiTask, useCreateSummary } from '@/lib/hooks/use-ai-tasks'
import { useModalManager } from '@/lib/hooks/use-modal-manager'
import { useSources } from '@/lib/hooks/use-sources'
import { useTranslation } from '@/lib/hooks/use-translation'
import type { SummaryCreateRequest } from '@/lib/types/api'

interface SummaryDialogProps {
  notebookId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SummaryDialog({ notebookId, open, onOpenChange }: SummaryDialogProps) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { openModal } = useModalManager()
  const { data: sources = [] } = useSources(notebookId)
  const [detail, setDetail] = useState<SummaryCreateRequest['detail']>('brief')
  const [vocabulary, setVocabulary] = useState<SummaryCreateRequest['vocabulary']>('simple')
  const [taskId, setTaskId] = useState<string>()
  const createSummary = useCreateSummary(notebookId)
  const { data: task } = useAiTask(taskId)
  const skippedSources = useMemo(
    () => sources.filter((source) => source.status && source.status !== 'completed'),
    [sources]
  )
  const readyCount = sources.length - skippedSources.length
  const isWorking = createSummary.isPending || task?.status === 'queued' || task?.status === 'running'

  useEffect(() => {
    if (task?.status === 'completed' && task.target_id) {
      queryClient.invalidateQueries({ queryKey: ['notes', notebookId] })
      onOpenChange(false)
      openModal('note', task.target_id)
      setTaskId(undefined)
    }
    if (task?.status === 'failed') {
      toast.error(task.error || t('aiSummary.failed'))
      setTaskId(undefined)
    }
  }, [notebookId, onOpenChange, openModal, queryClient, t, task])

  const create = async () => {
    const newTask = await createSummary.mutateAsync({ detail, vocabulary })
    setTaskId(newTask.id)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t('aiSummary.title')}</DialogTitle>
          <DialogDescription>{t('aiSummary.description')}</DialogDescription>
        </DialogHeader>
        <div className="space-y-5 py-2">
          <Choice
            label={t('aiSummary.length')}
            value={detail}
            options={[
              ['brief', t('aiSummary.brief')],
              ['detailed', t('aiSummary.detailed')],
            ]}
            onChange={(value) => setDetail(value as SummaryCreateRequest['detail'])}
          />
          <Choice
            label={t('aiSummary.vocabulary')}
            value={vocabulary}
            options={[
              ['simple', t('aiSummary.simple')],
              ['academic', t('aiSummary.academic')],
            ]}
            onChange={(value) => setVocabulary(value as SummaryCreateRequest['vocabulary'])}
          />
          <div className="rounded-md border bg-muted/30 p-3 text-sm">
            <div>{t('aiSummary.materialCount', { count: readyCount })}</div>
            {skippedSources.length > 0 ? (
              <div className="mt-2 text-muted-foreground">
                {t('aiSummary.skipped')}: {skippedSources.map((source) => `${source.title || source.id} (${source.status})`).join(', ')}
              </div>
            ) : null}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isWorking}>
            {t('common.cancel')}
          </Button>
          <Button onClick={create} disabled={isWorking || readyCount === 0}>
            {isWorking ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
            {isWorking ? t('aiSummary.generating') : t('aiSummary.create')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

interface ChoiceProps {
  label: string
  value: string
  options: Array<[string, string]>
  onChange: (value: string) => void
}

function Choice({ label, value, options, onChange }: ChoiceProps) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">{label}</legend>
      <div className="grid grid-cols-2 gap-2">
        {options.map(([option, title]) => (
          <Button
            key={option}
            type="button"
            variant={value === option ? 'default' : 'outline'}
            onClick={() => onChange(option)}
          >
            {title}
          </Button>
        ))}
      </div>
    </fieldset>
  )
}
