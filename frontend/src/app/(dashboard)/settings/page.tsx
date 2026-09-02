'use client'

import { SettingsPageLayout } from '@/components/layout/SettingsPageLayout'
import { SettingsForm } from './components/SettingsForm'
import { useSettings } from '@/lib/hooks/use-settings'
import { Button } from '@/components/ui/button'
import { RefreshCw } from '@/components/icons'
import { useTranslation } from '@/lib/hooks/use-translation'

export default function SettingsPage() {
  const { t } = useTranslation()
  const { refetch } = useSettings()

  return (
    <SettingsPageLayout
      title={t('simpleUi.admin.processing')}
      description={t('simpleUi.admin.processingDescription')}
      actions={<Button variant="outline" size="icon" aria-label={t('common.refresh')} onClick={() => refetch()}><RefreshCw className="h-4 w-4" /></Button>}
    >
      <SettingsForm />
    </SettingsPageLayout>
  )
}
