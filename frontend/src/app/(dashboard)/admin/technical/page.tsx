'use client'

import Link from 'next/link'

import { AppShell } from '@/components/layout/AppShell'
import { PageHeader } from '@/components/layout/PageHeader'
import { SettingsSection } from '@/components/layout/SettingsSection'
import { AdminNavigation } from '@/components/admin/AdminNavigation'
import { SystemInfo } from '../../advanced/components/SystemInfo'
import { Button } from '@/components/ui/button'
import { ExternalLink } from '@/components/icons'
import { useTranslation } from '@/lib/hooks/use-translation'

export default function TechnicalDetailsPage() {
  const { t } = useTranslation()

  return (
    <AppShell>
      <div className="flex-1 overflow-y-auto">
        <div className="workspace-content workspace-content-standard">
          <AdminNavigation />
          <PageHeader
            title={t('simpleUi.admin.technical')}
            description={t('simpleUi.admin.technicalDescription')}
            className="mt-6"
          />
          <div className="space-y-6 pt-6">
            <SystemInfo />
            <SettingsSection
              title={t('simpleUi.admin.documentation')}
              description={t('simpleUi.admin.technicalDescription')}
            >
              <Button asChild variant="outline" className="gap-2">
                <Link href="https://github.com/lfnovo/open-notebook/tree/main/docs" target="_blank" rel="noreferrer">
                  {t('simpleUi.admin.documentation')}
                  <ExternalLink className="h-4 w-4" />
                </Link>
              </Button>
            </SettingsSection>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
