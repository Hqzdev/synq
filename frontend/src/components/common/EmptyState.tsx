import { LucideIcon } from '@/components/icons'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  action?: React.ReactNode
  alignment?: 'start' | 'center'
  className?: string
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  alignment = 'center',
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'max-w-md py-12',
        alignment === 'center' ? 'mx-auto text-center' : 'text-left',
        className
      )}
    >
      <Icon
        className={cn(
          'mb-3 h-6 w-6 text-muted-foreground',
          alignment === 'center' && 'mx-auto'
        )}
      />
      <h3 className="mb-1 text-base font-medium text-foreground">{title}</h3>
      <p className="mb-4 text-sm leading-6 text-muted-foreground">{description}</p>
      {action}
    </div>
  )
}
