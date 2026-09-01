'use client'

import Link from 'next/link'

import { AppShell } from '@/components/layout/AppShell'
import { PageHeader } from '@/components/layout/PageHeader'
import { ArrowRight, Bot, FileText, LayoutTemplate, Server, Wrench } from '@/components/icons'
import { useTranslation } from '@/lib/hooks/use-translation'

const sections = [
  { href: '/admin/ai', title: 'simpleUi.admin.ai', description: 'simpleUi.admin.aiDescription', icon: Bot },
  { href: '/admin/processing', title: 'simpleUi.admin.processing', description: 'simpleUi.admin.processingDescription', icon: FileText },
  { href: '/admin/templates', title: 'simpleUi.admin.templates', description: 'simpleUi.admin.templatesDescription', icon: LayoutTemplate },
  { href: '/admin/maintenance', title: 'simpleUi.admin.maintenance', description: 'simpleUi.admin.maintenanceDescription', icon: Wrench },
  { href: '/admin/technical', title: 'simpleUi.admin.technical', description: 'simpleUi.admin.technicalDescription', icon: Server },
] as const

export default function AdminPage() {
  const { t } = useTranslation()

  return (
    <AppShell>
      <div className="flex-1 overflow-y-auto">
        <div className="workspace-content workspace-content-standard">
          <PageHeader
            eyebrow={t('simpleUi.admin.profileTitle')}
            title={t('simpleUi.admin.title')}
            description={t('simpleUi.admin.description')}
          />
          <div className="mt-8 border-y border-border/80">
            {sections.map((section) => (
              <Link
                key={section.href}
                href={section.href}
                className="group grid grid-cols-[24px_minmax(0,1fr)_auto] items-start gap-4 border-b border-border/80 px-1 py-5 transition-colors last:border-b-0 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              >
                <section.icon className="mt-0.5 h-4 w-4 text-muted-foreground transition-colors group-hover:text-foreground" />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">{t(section.title)}</span>
                  <span className="mt-1 block text-sm leading-6 text-muted-foreground">{t(section.description)}</span>
                </span>
                <ArrowRight className="mt-0.5 h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  )
}
