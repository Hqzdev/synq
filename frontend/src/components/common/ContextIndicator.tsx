'use client'

import { FileText, StickyNote } from '@/components/icons'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { useTranslation } from '@/lib/hooks/use-translation'

interface ContextIndicatorProps {
  sourcesInsights: number
  sourcesFull: number
  notesCount: number
  tokenCount?: number
  charCount?: number
  className?: string
}

export function ContextIndicator({
  sourcesInsights,
  sourcesFull,
  notesCount,
  className,
}: ContextIndicatorProps) {
  const { t } = useTranslation()
  const materialCount = sourcesInsights + sourcesFull

  if (materialCount === 0 && notesCount === 0) return null

  return (
    <div className={cn('flex shrink-0 items-center gap-2 border-t bg-muted/30 px-3 py-2', className)}>
      {materialCount > 0 && (
        <Badge variant="outline" className="flex items-center gap-1 text-xs">
          <FileText className="h-3 w-3" />
          {materialCount} {t('simpleUi.ask.materials')}
        </Badge>
      )}
      {notesCount > 0 && (
        <Badge variant="outline" className="flex items-center gap-1 text-xs">
          <StickyNote className="h-3 w-3" />
          {notesCount} {t('simpleUi.ask.notes')}
        </Badge>
      )}
    </div>
  )
}
