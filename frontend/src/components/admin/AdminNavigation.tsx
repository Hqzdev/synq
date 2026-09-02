'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { CSSProperties } from 'react'

import { cn } from '@/lib/utils'
import { useTranslation } from '@/lib/hooks/use-translation'

const sections = [
  { href: '/admin/ai', paths: ['/admin/ai', '/settings/api-keys'], label: 'simpleUi.admin.ai' },
  { href: '/admin/processing', paths: ['/admin/processing', '/settings'], label: 'simpleUi.admin.processing' },
  { href: '/admin/templates', paths: ['/admin/templates', '/transformations'], label: 'simpleUi.admin.templates' },
  { href: '/admin/maintenance', paths: ['/admin/maintenance', '/advanced'], label: 'simpleUi.admin.maintenance' },
  { href: '/admin/technical', paths: ['/admin/technical'], label: 'simpleUi.admin.technical' },
] as const

export function AdminNavigation() {
  const { t } = useTranslation()
  const pathname = usePathname()
  const activeIndex = Math.max(0, sections.findIndex((section) => section.paths.some((path) => path === pathname)))
  const indicatorStyle = {
    '--section-count': sections.length,
    '--section-index': activeIndex,
  } as CSSProperties

  return (
    <nav aria-label={t('simpleUi.admin.sections')} className="workspace-section-navigation">
      <div className="workspace-section-navigation-track" style={indicatorStyle}>
        {sections.map((section) => {
          const active = section.paths.some((path) => path === pathname)
          return (
            <Link
              key={section.href}
              href={section.href}
              data-active={active}
              className={cn(
                'workspace-section-navigation-link',
                active
                  ? 'text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {t(section.label)}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
