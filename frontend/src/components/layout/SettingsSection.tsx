import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

interface SettingsSectionProps {
  title: string
  description?: string
  children: ReactNode
  action?: ReactNode
  tone?: 'default' | 'danger'
  className?: string
}

export function SettingsSection({
  title,
  description,
  children,
  action,
  tone = 'default',
  className,
}: SettingsSectionProps) {
  return (
    <section
      className={cn(
        'grid gap-5 border-b border-border/80 py-6 first:pt-0 last:border-b-0 last:pb-0 md:grid-cols-[minmax(0,220px)_minmax(0,1fr)] md:gap-10',
        className
      )}
    >
      <div className="min-w-0">
        <h2
          className={cn(
            'text-sm font-semibold leading-5 text-foreground',
            tone === 'danger' && 'text-destructive'
          )}
        >
          {title}
        </h2>
        {description ? (
          <p className="mt-1 text-sm leading-5 text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      <div className="min-w-0">
        {children}
        {action ? <div className="mt-4">{action}</div> : null}
      </div>
    </section>
  )
}
