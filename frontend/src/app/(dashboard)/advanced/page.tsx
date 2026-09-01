'use client'

import { AppShell } from '@/components/layout/AppShell'
import { PageHeader } from '@/components/layout/PageHeader'
import { RebuildEmbeddings } from './components/RebuildEmbeddings'
import { useTranslation } from '@/lib/hooks/use-translation'
import { AdminNavigation } from '@/components/admin/AdminNavigation'

export default function AdvancedPage() {
  const { t } = useTranslation()
  return (
    <AppShell>
      <div className="flex-1 overflow-y-auto">
        <div className="workspace-content workspace-content-standard">
          <div className="space-y-6">
            <AdminNavigation />
            <PageHeader
              title={t('simpleUi.admin.maintenance')}
              description={t('simpleUi.admin.maintenanceDescription')}
            />

            <RebuildEmbeddings />
          </div>
        </div>
      </div>
    </AppShell>
  )
}
