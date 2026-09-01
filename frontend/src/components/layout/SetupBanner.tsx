'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { ShieldAlert, AlertTriangle, ArrowRight, ExternalLink } from '@/components/icons'
import { useTranslation } from '@/lib/hooks/use-translation'
import { useCredentials, useCredentialStatus, useEnvStatus } from '@/lib/hooks/use-credentials'
import { useAuthStore } from '@/lib/stores/auth-store'
import { QuickSetupDialog } from '@/components/settings/QuickSetupDialog'

export function SetupBanner() {
  const { t } = useTranslation()
  const user = useAuthStore((state) => state.user)
  const { data: credentials, isLoading: credentialsLoading } = useCredentials()
  const { data: credentialStatus, isLoading: credentialStatusLoading } = useCredentialStatus()
  const { data: envStatus } = useEnvStatus()
  const [quickSetupOpen, setQuickSetupOpen] = useState(false)

  const encryptionReady = credentialStatus?.encryption_configured ?? true

  const providersToMigrate = useMemo(() => {
    if (!envStatus || !credentialStatus) return []
    const providers: string[] = []
    for (const provider in envStatus) {
      if (envStatus[provider] && credentialStatus.source[provider] === 'environment') {
        providers.push(provider)
      }
    }
    return providers
  }, [envStatus, credentialStatus])

  const hasConfiguredProvider = Boolean(credentials?.length)
    || Object.values(credentialStatus?.configured ?? {}).some(Boolean)

  if (user?.role !== 'owner') {
    return null
  }

  if (credentialsLoading || credentialStatusLoading) {
    return null
  }

  if (!encryptionReady) {
    return (
      <div className="px-4 pt-5">
        <Alert className="border-destructive/30 bg-destructive-tint">
          <ShieldAlert className="h-4 w-4 text-destructive" />
          <AlertTitle className="text-destructive">
            {t('simpleUi.admin.ai')}
          </AlertTitle>
          <AlertDescription className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-destructive">
            <span>{t('simpleUi.ask.notReadyOwner')}</span>
            <a
              href="https://github.com/lfnovo/open-notebook/blob/main/docs/3-USER-GUIDE/api-configuration.md#encryption-setup"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center shrink-0 text-sm font-medium underline underline-offset-2 hover:text-destructive/80"
            >
              {t('setupBanner.viewDocs')}
              <ExternalLink className="ml-1 h-3 w-3" />
            </a>
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  if (!hasConfiguredProvider || quickSetupOpen) {
    return (
      <>
        <div className="px-4 pt-5">
          <Alert className="border bg-muted">
            <AlertTriangle className="h-4 w-4 text-foreground" />
            <AlertTitle className="text-foreground">
              {t('simpleUi.admin.ai')}
            </AlertTitle>
            <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-foreground">{t('simpleUi.ask.notReadyOwner')}</span>
              <Button
                variant="outline"
                size="sm"
                className="shrink-0 border text-foreground hover:bg-muted"
                onClick={() => setQuickSetupOpen(true)}
              >
                {t('simpleUi.ask.setup')}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </AlertDescription>
          </Alert>
        </div>
        <QuickSetupDialog open={quickSetupOpen} onOpenChange={setQuickSetupOpen} />
      </>
    )
  }

  if (providersToMigrate.length === 0) {
    return null
  }

  return (
    <div className="px-4 pt-5">
      <Alert className="border bg-muted">
        <AlertTriangle className="h-4 w-4 text-foreground" />
        <AlertTitle className="text-foreground">
          {t('simpleUi.admin.ai')}
        </AlertTitle>
        <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-foreground">{t('simpleUi.admin.aiDescription')}</span>
          <Button
            variant="outline"
            size="sm"
            asChild
            className="shrink-0 border text-foreground hover:bg-muted"
          >
            <Link href="/admin/ai">
              {t('simpleUi.ask.setup')}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </AlertDescription>
      </Alert>
    </div>
  )
}
