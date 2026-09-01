'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { CheckCircle, Loader2 } from '@/components/icons'
import { useTranslation } from '@/lib/hooks/use-translation'
import { ProviderInfo } from '@/lib/api/providers'
import { CredentialSetupResult } from '@/lib/api/credentials'
import {
  useCreateCredential,
  useSetupCredential,
  useUpdateCredential,
} from '@/lib/hooks/use-credentials'
import { useProviders } from '@/lib/hooks/use-providers'

const QUICK_SETUP_PROVIDERS = ['openai', 'anthropic', 'google', 'ollama']
const DEFAULT_OLLAMA_URL = 'http://localhost:11434'

interface QuickSetupDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

function getQuickSetupProviders(providers: ProviderInfo[]) {
  const providersByName = new Map(providers.map((provider) => [provider.name, provider]))
  return QUICK_SETUP_PROVIDERS.flatMap((providerName) => {
    const provider = providersByName.get(providerName)
    return provider ? [provider] : []
  })
}

export function QuickSetupDialog({ open, onOpenChange }: QuickSetupDialogProps) {
  const { t } = useTranslation()
  const { data: providers = [], isLoading } = useProviders()
  const createCredential = useCreateCredential({ showSuccessToast: false })
  const setupCredential = useSetupCredential()
  const updateCredential = useUpdateCredential()
  const [selectedProviderName, setSelectedProviderName] = useState('')
  const [apiKey, setApiKey] = useState('')
  const [baseUrl, setBaseUrl] = useState(DEFAULT_OLLAMA_URL)
  const [credentialId, setCredentialId] = useState<string | null>(null)
  const [setupResult, setSetupResult] = useState<CredentialSetupResult | null>(null)

  const quickSetupProviders = useMemo(() => getQuickSetupProviders(providers), [providers])
  const selectedProvider = quickSetupProviders.find(
    (provider) => provider.name === selectedProviderName
  )
  const isOllama = selectedProvider?.name === 'ollama'
  const isSubmitting = createCredential.isPending || setupCredential.isPending || updateCredential.isPending

  useEffect(() => {
    if (!selectedProviderName && quickSetupProviders.length > 0) {
      setSelectedProviderName(quickSetupProviders[0].name)
    }
  }, [quickSetupProviders, selectedProviderName])

  const selectProvider = (provider: ProviderInfo) => {
    setSelectedProviderName(provider.name)
    setApiKey('')
    setBaseUrl(provider.name === 'ollama' ? DEFAULT_OLLAMA_URL : '')
    setCredentialId(null)
    setSetupResult(null)
  }

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!selectedProvider) return

    try {
      const credential = credentialId
        ? await updateCredential.mutateAsync({
            credentialId,
            data: {
              api_key: isOllama ? undefined : apiKey.trim(),
              base_url: isOllama ? baseUrl.trim() : undefined,
            },
          })
        : await createCredential.mutateAsync({
            name: selectedProvider.display_name + ' Config',
            provider: selectedProvider.name,
            modalities: selectedProvider.modalities.length > 0
              ? selectedProvider.modalities
              : ['language'],
            api_key: isOllama ? undefined : apiKey.trim(),
            base_url: isOllama ? baseUrl.trim() : undefined,
          })
      setCredentialId(credential.id)
      const result = await setupCredential.mutateAsync(credential.id)
      setSetupResult(result)
    } catch {
      return
    }
  }

  const canSubmit = Boolean(selectedProvider) && (isOllama || apiKey.trim().length > 0)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg" showCloseButton={!isSubmitting}>
        <DialogHeader>
          <DialogTitle>{t('simpleUi.ask.setup')}</DialogTitle>
          <DialogDescription>{t('simpleUi.ask.notReadyOwner')}</DialogDescription>
        </DialogHeader>

        {setupResult ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-lg border border-primary/20 bg-primary/5 p-4 text-sm">
              <CheckCircle className="h-5 w-5 shrink-0 text-primary" />
              <span>
                {setupResult.ready
                  ? t('apiKeys.automaticSetupSuccess')
                  : t('apiKeys.automaticSetupPartial')}
              </span>
            </div>
            <Button asChild className="w-full">
              <Link
                href={setupResult.ready ? '/notebooks' : '/admin/ai'}
                onClick={() => onOpenChange(false)}
              >
                {setupResult.ready
                  ? t('simpleUi.navigation.createNotebook')
                  : t('simpleUi.admin.open')}
              </Link>
            </Button>
          </div>
        ) : (
          <form className="space-y-5" onSubmit={submit}>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {quickSetupProviders.map((provider) => (
                <Button
                  key={provider.name}
                  type="button"
                  variant={provider.name === selectedProviderName ? 'default' : 'outline'}
                  className="h-auto min-h-10 whitespace-normal px-2 py-2"
                  onClick={() => selectProvider(provider)}
                  disabled={isSubmitting}
                >
                  {provider.display_name}
                </Button>
              ))}
            </div>

            {!isLoading && quickSetupProviders.length === 0 && (
              <p className="text-sm text-muted-foreground">
                {t('apiKeys.providersLoadFailedDescription')}
              </p>
            )}

            {selectedProvider && (
              <>
                {isOllama ? (
                  <div className="space-y-2">
                    <label className="text-sm font-medium" htmlFor="quick-setup-base-url">
                      {t('apiKeys.baseUrl')}
                    </label>
                    <input
                      id="quick-setup-base-url"
                      type="url"
                      value={baseUrl}
                      onChange={(event) => setBaseUrl(event.target.value)}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      disabled={isSubmitting}
                      required
                    />
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label className="text-sm font-medium" htmlFor="quick-setup-api-key">
                      {t('models.apiKey')}
                    </label>
                    <input
                      id="quick-setup-api-key"
                      type="password"
                      value={apiKey}
                      onChange={(event) => setApiKey(event.target.value)}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      autoComplete="off"
                      disabled={isSubmitting}
                      required
                    />
                  </div>
                )}
              </>
            )}

            <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
              <Button type="button" variant="ghost" asChild>
                <Link href="/admin/ai" onClick={() => onOpenChange(false)}>
                  {t('simpleUi.admin.open')}
                </Link>
              </Button>
              <Button type="submit" disabled={!canSubmit || isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t('simpleUi.ask.setup')}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
