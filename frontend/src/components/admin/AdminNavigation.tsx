'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { cn } from '@/lib/utils'
import { useTranslation } from '@/lib/hooks/use-translation'

const sections = [
  { href: '/admin/ai', label: 'simpleUi.admin.ai' },
  { href: '/admin/processing', label: 'simpleUi.admin.processing' },
  { href: '/admin/templates', label: 'simpleUi.admin.templates' },
  { href: '/admin/maintenance', label: 'simpleUi.admin.maintenance' },
  { href: '/admin/technical', label: 'simpleUi.admin.technical' },
] as const

export function AdminNavigation() {
  const { t } = useTranslation()
  const pathname = usePathname()

  return (
    <nav aria-label={t('simpleUi.admin.sections')} className="-mb-px flex overflow-x-auto border-b border-border">
      {sections.map((section) => {
        const active = pathname === section.href
        return (
          <Link
            key={section.href}
            href={section.href}
            className={cn(
              'inline-flex shrink-0 items-center border-b-2 px-4 py-3 text-sm font-medium transition-colors',
              active
                ? 'border-brand-violet text-foreground'
                : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground'
            )}
          >
            {t(section.label)}
          </Link>
        )
      })}
    </nav>
  )
}
