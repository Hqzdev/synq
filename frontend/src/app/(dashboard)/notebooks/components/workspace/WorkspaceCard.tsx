'use client'

import type { KeyboardEvent, ReactNode } from 'react'

import { ClipboardPaste, Copy, Grip, MoreHorizontal, Scissors, Trash2 } from '@/components/icons'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { useTranslation } from '@/lib/hooks/use-translation'

interface WorkspaceCardProps {
  itemId: string
  title: string
  area: number
  selected: boolean
  canCreate: boolean
  canPaste: boolean
  children: ReactNode
  onSelect: () => void
  onDuplicate: () => void
  onCut: () => void
  onCopy: () => void
  onPaste: () => void
  onDelete: () => void
  onMove: (dx: number, dy: number) => void
}

function deltaForKey(key: string): [number, number] | null {
  if (key === 'ArrowLeft') return [-1, 0]
  if (key === 'ArrowRight') return [1, 0]
  if (key === 'ArrowUp') return [0, -1]
  if (key === 'ArrowDown') return [0, 1]
  return null
}

export function WorkspaceCard({
  itemId,
  title,
  area,
  selected,
  canCreate,
  canPaste,
  children,
  onSelect,
  onDuplicate,
  onCut,
  onCopy,
  onPaste,
  onDelete,
  onMove,
}: WorkspaceCardProps) {
  const { t } = useTranslation()
  const handleMove = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!event.altKey) return
    const delta = deltaForKey(event.key)
    if (!delta) return
    event.preventDefault()
    onMove(...delta)
  }



  return (
    <article
      className={cn('workspace-card', selected && 'workspace-card-selected')}
      onPointerDown={onSelect}
      data-testid="workspace-card"
      data-workspace-id={itemId}
      data-density={area === 1 ? 'compact' : area >= 4 ? 'expanded' : 'standard'}
    >
      <header className="workspace-card-header">
        <button
          type="button"
          className="workspace-drag-handle"
          aria-label={`Move ${title}`}
          onKeyDown={handleMove}
        >
          <Grip className="size-4" />
        </button>
        <strong className="workspace-card-title">{title}</strong>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="workspace-card-menu" aria-label={`Actions for ${title}`}>
              <MoreHorizontal className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem onSelect={onDuplicate} disabled={!canCreate}>
              <Copy />{t('workspace.duplicate')}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={onCut}>
              <Scissors />{t('workspace.cut')}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={onCopy}>
              <Copy />{t('workspace.copy')}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={onPaste} disabled={!canCreate || !canPaste}>
              <ClipboardPaste />{t('workspace.paste')}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={onDelete}>
              <Trash2 />{t('workspace.delete')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>
      <div className="workspace-card-content">{children}</div>
    </article>
  )
}
