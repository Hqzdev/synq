import type { ReactNode } from 'react'

import { AdminNavigation } from '@/components/admin/AdminNavigation'
import { AppShell } from '@/components/layout/AppShell'
import { PageHeader } from '@/components/layout/PageHeader'

interface SettingsPageLayoutProps {
  title: string
  description: string
  actions?: ReactNode
  children: ReactNode
}

export function SettingsPageLayout({
  title,
  description,
  actions,
  children,
}: SettingsPageLayoutProps) {
  return (
    <AppShell>
      <div className="flex-1 overflow-y-auto">
        <div className="workspace-content settings-page-content">
          <div className="settings-page-stack">
            <AdminNavigation />
            <PageHeader title={title} description={description} actions={actions} />
            <div className="settings-page-body">{children}</div>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
