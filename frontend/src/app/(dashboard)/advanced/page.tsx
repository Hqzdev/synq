'use client'

import { SettingsPageLayout } from '@/components/layout/SettingsPageLayout'
import { RebuildEmbeddings } from './components/RebuildEmbeddings'
import { useTranslation } from '@/lib/hooks/use-translation'

export default function AdvancedPage() {
  const { t } = useTranslation()
  return (
    <SettingsPageLayout
      title={t('simpleUi.admin.maintenance')}
      description={t('simpleUi.admin.maintenanceDescription')}
    >
      <RebuildEmbeddings />
    </SettingsPageLayout>
  )
}
