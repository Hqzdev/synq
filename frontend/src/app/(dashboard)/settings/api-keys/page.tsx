'use client'

import { useMemo, useState } from 'react'
import { AppShell } from '@/components/layout/AppShell'
import { PageHeader } from '@/components/layout/PageHeader'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { ShieldAlert, AlertCircle, Plus } from '@/components/icons'
import { useTranslation } from '@/lib/hooks/use-translation'
import { useModels, useModelDefaults } from '@/lib/hooks/use-models'
import {
  useCredentials,
  useCredentialStatus,
  useEnvStatus,
} from '@/lib/hooks/use-credentials'
import { useProviders } from '@/lib/hooks/use-providers'
import { Credential } from '@/lib/api/credentials'
import { ProviderInfo } from '@/lib/api/providers'
import {
  CredentialFormDialog,
  DefaultModelSelectors,
  MigrationBanner,
  ProviderPickerDialog,
  ProviderSection,
} from '@/components/settings'
import { AdminNavigation } from '@/components/admin/AdminNavigation'

export default function ApiKeysPage() {
  const { t } = useTranslation()
  const [providerPickerOpen, setProviderPickerOpen] = useState(false)
  const [selectedProvider, setSelectedProvider] = useState<ProviderInfo | null>(null)

  const { data: credentials, isLoading: credentialsLoading } = useCredentials()
  const { data: models, isLoading: modelsLoading } = useModels()
  const { data: defaults, isLoading: defaultsLoading } = useModelDefaults()
  const { data: credentialStatus } = useCredentialStatus()
  const { data: envStatus } = useEnvStatus()
  const {
    data: providers,
    isLoading: providersLoading,
    isError: providersError,
  } = useProviders()

  const encryptionReady = credentialStatus?.encryption_configured ?? true

  const credentialsByProvider = useMemo(() => {
    const grouped: Record<string, Credential[]> = {}
    for (const provider of providers ?? []) {
      grouped[provider.name] = []
    }
    if (credentials) {
      for (const cred of credentials) {
        if (!grouped[cred.provider]) grouped[cred.provider] = []
        grouped[cred.provider].push(cred)
      }
    }
    return grouped
  }, [credentials, providers])

  const providersToMigrate = useMemo(() => {
    if (!envStatus || !credentialStatus) return []
    const result: string[] = []
    for (const provider in envStatus) {
      if (envStatus[provider] && credentialStatus.source[provider] === 'environment') {
        result.push(provider)
      }
    }
    return result
  }, [envStatus, credentialStatus])

  const configuredProviders = useMemo(() => {
    return (providers ?? []).filter((provider) =>
      (credentialsByProvider[provider.name]?.length || 0) > 0
    )
  }, [providers, credentialsByProvider])

  const availableProviders = useMemo(() => {
    return (providers ?? []).filter((provider) =>
      (credentialsByProvider[provider.name]?.length || 0) === 0
    )
  }, [providers, credentialsByProvider])

  const isLoading = credentialsLoading || modelsLoading || defaultsLoading || providersLoading

  if (isLoading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center min-h-[60vh]">
          <LoadingSpinner size="lg" />
        </div>
      </AppShell>
    )
  }

  return (
    <AppShell>
      <div className="flex-1 overflow-y-auto">
        <div className="workspace-content space-y-6 !pt-12">
          <AdminNavigation />
          <PageHeader
            title={t('simpleUi.admin.ai')}
            description={t('simpleUi.admin.aiDescription')}
            className="pt-2"
          />

          {!encryptionReady && (
            <Alert className="border-destructive/30 bg-destructive-tint">
              <ShieldAlert className="h-4 w-4 text-destructive" />
              <AlertTitle className="text-destructive">{t('apiKeys.encryptionRequired')}</AlertTitle>
              <AlertDescription className="text-destructive">
                <code className="text-xs bg-destructive-tint px-1 py-0.5 rounded">
                  {t('apiKeys.encryptionRequiredDescription')}
                </code>
              </AlertDescription>
            </Alert>
          )}

          {encryptionReady && <MigrationBanner providersToMigrate={providersToMigrate} />}

          {models && defaults && (
            <details className="rounded-lg border border-border/80">
              <summary className="cursor-pointer px-4 py-3 text-sm font-medium">
                {t('navigation.advanced')}
              </summary>
              <div className="border-t border-border/80 px-4">
                <DefaultModelSelectors models={models} defaults={defaults} />
              </div>
            </details>
          )}

          {providersError ? (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>{t('apiKeys.providersLoadFailed')}</AlertTitle>
              <AlertDescription>{t('apiKeys.providersLoadFailedDescription')}</AlertDescription>
            </Alert>
          ) : (
            <div className="space-y-3">
              {availableProviders.length > 0 ? (
                <div className="flex justify-end">
                  <Button
                    variant="outline"
                    onClick={() => setProviderPickerOpen(true)}
                    disabled={!encryptionReady}
                    className="gap-2"
                  >
                    <Plus className="size-4" />
                    {t('apiKeys.addConfig')}
                  </Button>
                </div>
              ) : null}
              {configuredProviders.map((provider) => (
                <ProviderSection
                  key={provider.name}
                  provider={provider}
                  credentials={credentialsByProvider[provider.name] || []}
                  models={models || []}
                  defaults={defaults || null}
                  allCredentials={credentials || []}
                  encryptionReady={encryptionReady}
                />
              ))}
              {configuredProviders.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border px-6 py-10 text-center text-sm text-muted-foreground">
                  {t('simpleUi.ask.notReadyOwner')}
                </div>
              ) : null}
            </div>
          )}

          <div className="border-t pt-4">
            <a
              href="https://github.com/lfnovo/open-notebook/blob/main/docs/5-CONFIGURATION/ai-providers.md"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-primary hover:underline"
            >
              {t('apiKeys.learnMore')}
            </a>
          </div>
        </div>
      </div>
      <ProviderPickerDialog
        open={providerPickerOpen}
        onOpenChange={setProviderPickerOpen}
        providers={availableProviders}
        onSelect={setSelectedProvider}
      />
      {selectedProvider ? (
        <CredentialFormDialog
          open
          onOpenChange={(open) => {
            if (!open) setSelectedProvider(null)
          }}
          provider={selectedProvider.name}
        />
      ) : null}
    </AppShell>
  )
}
