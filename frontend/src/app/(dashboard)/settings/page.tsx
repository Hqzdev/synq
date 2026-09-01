'use client'

import { AppShell } from '@/components/layout/AppShell'
import { PageHeader } from '@/components/layout/PageHeader'
import { SettingsForm } from './components/SettingsForm'
import { useSettings } from '@/lib/hooks/use-settings'
import { Button } from '@/components/ui/button'
import { RefreshCw } from '@/components/icons'
import { useTranslation } from '@/lib/hooks/use-translation'
import { AdminNavigation } from '@/components/admin/AdminNavigation'

export default function SettingsPage() {
  const { t } = useTranslation()
  const { refetch } = useSettings()

  return (
    <AppShell>
      <div className="flex-1 overflow-y-auto">
        <div className="workspace-content workspace-content-standard">
          <div className="space-y-6">
            <AdminNavigation />
            <PageHeader
              title={t('simpleUi.admin.processing')}
              description={t('simpleUi.admin.processingDescription')}
              actions={
                <Button variant="outline" size="icon" aria-label={t('common.refresh')} onClick={() => refetch()}>
                  <RefreshCw className="h-4 w-4" />
                </Button>
              }
            />

            <SettingsForm />
          </div>
        </div>
      </div>
    </AppShell>
  )
}
