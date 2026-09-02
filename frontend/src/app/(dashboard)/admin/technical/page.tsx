'use client'

import Link from 'next/link'

import { SettingsPageLayout } from '@/components/layout/SettingsPageLayout'
import { SettingsSection } from '@/components/layout/SettingsSection'
import { SystemInfo } from '../../advanced/components/SystemInfo'
import { Button } from '@/components/ui/button'
import { ExternalLink } from '@/components/icons'
import { useTranslation } from '@/lib/hooks/use-translation'

export default function TechnicalDetailsPage() {
  const { t } = useTranslation()

  return (
    <SettingsPageLayout
      title={t('simpleUi.admin.technical')}
      description={t('simpleUi.admin.technicalDescription')}
    >
      <SystemInfo />
      <SettingsSection
        title={t('simpleUi.admin.documentation')}
        description={t('simpleUi.admin.technicalDescription')}
      >
        <Button asChild variant="outline" className="gap-2">
          <Link href="https://github.com/Hqzdev/synq/tree/main/docs" target="_blank" rel="noreferrer">
            {t('simpleUi.admin.documentation')}
            <ExternalLink className="h-4 w-4" />
          </Link>
        </Button>
      </SettingsSection>
    </SettingsPageLayout>
  )
}
