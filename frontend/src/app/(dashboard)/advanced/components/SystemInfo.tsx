'use client'

import { useEffect, useState } from 'react'
import { SettingsSection } from '@/components/layout/SettingsSection'
import { ExternalLink } from '@/components/icons'
import { getConfig } from '@/lib/config'
import { useTranslation } from '@/lib/hooks/use-translation'

export function SystemInfo() {
  const { t } = useTranslation()
  const [config, setConfig] = useState<{
    version: string
    latestVersion?: string | null
    hasUpdate?: boolean
  } | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadConfig = async () => {
      try {
        const cfg = await getConfig()
        setConfig(cfg)
      } catch (error) {
        console.error('Failed to load config:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadConfig()
  }, [])

  if (isLoading) {
    return (
      <SettingsSection title={t('advanced.systemInfo')}>
        <div className="text-sm text-muted-foreground">{t('common.loading')}</div>
      </SettingsSection>
    )
  }

  return (
    <SettingsSection title={t('advanced.systemInfo')}>
      <dl className="divide-y divide-border/80 border-y border-border/80">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-6 py-3">
          <dt className="text-sm text-muted-foreground">{t('advanced.currentVersion')}</dt>
          <dd className="font-mono text-xs text-foreground">{config?.version || t('advanced.unknown')}</dd>
        </div>
          {config?.latestVersion && (
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-6 py-3">
              <dt className="text-sm text-muted-foreground">{t('advanced.latestVersion')}</dt>
              <dd className="font-mono text-xs text-foreground">{config.latestVersion}</dd>
            </div>
          )}
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-6 py-3">
          <dt className="text-sm text-muted-foreground">{t('advanced.status')}</dt>
          <dd className="text-right text-sm font-medium">
            {config?.hasUpdate
              ? t('advanced.updateAvailable', { version: config.latestVersion || '' })
              : config?.latestVersion
                ? t('advanced.upToDate')
                : t('advanced.unknown')}
          </dd>
        </div>
      </dl>

      {config?.hasUpdate ? (
        <div className="mt-4">
              <a
                href="https://github.com/lfnovo/open-notebook"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary hover:underline inline-flex items-center gap-1"
              >
                {t('advanced.viewOnGithub')}
                <ExternalLink className="h-4 w-4" />
              </a>
        </div>
      ) : null}

      {!config?.latestVersion && config?.version ? (
        <div className="mt-4 text-xs text-muted-foreground">
          {t('advanced.updateCheckFailed')}
        </div>
      ) : null}
    </SettingsSection>
  )
}
