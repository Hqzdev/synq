'use client'

import { useState } from 'react'

import { InlineEdit } from '@/components/common/InlineEdit'
import { Archive, ArchiveRestore, ChevronDown, Trash2 } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useUpdateNotebook } from '@/lib/hooks/use-notebooks'
import { useTranslation } from '@/lib/hooks/use-translation'
import type { NotebookResponse } from '@/lib/types/api'
import { NotebookDeleteDialog } from './NotebookDeleteDialog'
import { SummaryDialog } from './SummaryDialog'

interface NotebookHeaderProps {
  notebook: NotebookResponse
}

export function NotebookHeader({ notebook }: NotebookHeaderProps) {
  const { t } = useTranslation()
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showSummaryDialog, setShowSummaryDialog] = useState(false)
  const updateNotebook = useUpdateNotebook()

  const updateName = async (name: string) => {
    if (!name || name === notebook.name) return
    await updateNotebook.mutateAsync({ id: notebook.id, data: { name } })
  }

  const toggleArchive = () => {
    updateNotebook.mutate({ id: notebook.id, data: { archived: !notebook.archived } })
  }

  return (
    <>
      <div className="notebook-topbar-title">
        <InlineEdit
          id="notebook-name"
          name="notebook-name"
          value={notebook.name}
          onSave={updateName}
          className="notebook-topbar-name"
          inputClassName="notebook-topbar-name"
          placeholder={t('notebooks.namePlaceholder')}
          title={notebook.name}
        />
        <Button variant="brand" size="sm" className="notebook-summary-button" onClick={() => setShowSummaryDialog(true)}>
          {t('aiSummary.create')}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="notebook-topbar-menu" aria-label={t('common.actions')}>
              <ChevronDown className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-52">
            <DropdownMenuItem onSelect={toggleArchive}>
              {notebook.archived ? <ArchiveRestore className="size-4" /> : <Archive className="size-4" />}
              {notebook.archived ? t('notebooks.unarchive') : t('notebooks.archive')}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => setShowDeleteDialog(true)}>
              <Trash2 className="size-4" />
              {t('common.delete')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <NotebookDeleteDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        notebookId={notebook.id}
        notebookName={notebook.name}
        redirectAfterDelete
      />
      <SummaryDialog
        notebookId={notebook.id}
        open={showSummaryDialog}
        onOpenChange={setShowSummaryDialog}
      />
    </>
  )
}
