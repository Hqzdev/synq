'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus, Check, X } from '@/components/icons'
import { cn } from '@/lib/utils'
import { useTranslation } from '@/lib/hooks/use-translation'
import { Credential } from '@/lib/api/credentials'
import { ProviderInfo } from '@/lib/api/providers'
import { Model, ModelDefaults } from '@/lib/types/models'
import {
  getTypeIcon,
  getTypeLabel,
} from '@/lib/providers'
import { CredentialFormDialog } from './CredentialFormDialog'
import { CredentialItem } from './CredentialItem'

interface ProviderSectionProps {
  provider: ProviderInfo
  credentials: Credential[]
  models: Model[]
  defaults: ModelDefaults | null
  allCredentials: Credential[]
  encryptionReady: boolean
}

export function ProviderSection({
  provider,
  credentials,
  models,
  defaults,
  allCredentials,
  encryptionReady,
}: ProviderSectionProps) {
  const { t } = useTranslation()
  const [addOpen, setAddOpen] = useState(false)

  const displayName = provider.display_name || provider.name
  const modalities = provider.modalities.length > 0 ? provider.modalities : ['language']
  const hasCredentials = credentials.length > 0

  const providerModels = models.filter(m =>
    credentials.some(c => c.id === m.credential)
  )
  const activeTypes = new Set<string>(providerModels.map(m => m.type))

  return (
    <section className={cn(
      'rounded-xl border px-4 py-5',
      hasCredentials
        ? 'border-emerald-200/80 bg-emerald-50/50 dark:border-emerald-900/60 dark:bg-emerald-950/15'
        : 'border-border/80 bg-card'
    )}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <h2 className={cn('text-sm font-semibold capitalize', !hasCredentials && 'text-muted-foreground')}>{displayName}</h2>
          <div className="flex items-center gap-1">
            {modalities.map((type) => (
              <Badge
                key={type}
                variant="outline"
                className={cn(
                  'gap-1 border-border/80 bg-transparent text-[11px] font-medium',
                  activeTypes.has(type) ? 'text-foreground' : 'text-muted-foreground/70'
                )}
              >
                {getTypeIcon(type)}
                <span className="hidden sm:inline">{getTypeLabel(type)}</span>
              </Badge>
            ))}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {hasCredentials ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <Check className="h-3.5 w-3.5" />
              {t('apiKeys.configured')}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <X className="h-3 w-3" />
              {t('apiKeys.notConfigured')}
            </span>
          )}
        </div>
      </div>
      <div className="mt-4 space-y-2">
        {credentials.map(cred => (
          <CredentialItem
            key={cred.id}
            credential={cred}
            models={models}
            defaults={defaults}
            allCredentials={allCredentials}
          />
        ))}

        <Button
          variant="outline"
          size="sm"
          onClick={() => setAddOpen(true)}
          className="gap-2"
          disabled={!encryptionReady}
        >
          <Plus className="h-4 w-4" />
          {t('apiKeys.addConfig')}
        </Button>
      </div>

      {addOpen && (
        <CredentialFormDialog
          open={addOpen}
          onOpenChange={setAddOpen}
          provider={provider.name}
        />
      )}
    </section>
  )
}
