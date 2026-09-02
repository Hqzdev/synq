'use client'

import { useMemo, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { ArrowRight, Search } from '@/components/icons'
import { ProviderInfo } from '@/lib/api/providers'
import { useTranslation } from '@/lib/hooks/use-translation'
import { getTypeIcon, getTypeLabel } from '@/lib/providers'

interface ProviderPickerDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  providers: ProviderInfo[]
  onSelect: (provider: ProviderInfo) => void
}

export function ProviderPickerDialog({
  open,
  onOpenChange,
  providers,
  onSelect,
}: ProviderPickerDialogProps) {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const filteredProviders = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase()
    if (!normalizedQuery) return providers
    return providers.filter((provider) =>
      (provider.display_name || provider.name).toLocaleLowerCase().includes(normalizedQuery)
    )
  }, [providers, query])

  const changeOpen = (nextOpen: boolean) => {
    if (!nextOpen) setQuery('')
    onOpenChange(nextOpen)
  }

  const selectProvider = (provider: ProviderInfo) => {
    setQuery('')
    onOpenChange(false)
    onSelect(provider)
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t('apiKeys.addConfig')}</DialogTitle>
          <DialogDescription>{t('apiKeys.description')}</DialogDescription>
        </DialogHeader>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('common.search')}
            aria-label={t('common.search')}
            className="h-10 pl-9"
          />
        </div>
        <div className="grid max-h-[55vh] gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
          {filteredProviders.map((provider) => {
            const displayName = provider.display_name || provider.name
            const modalities = provider.modalities.length > 0 ? provider.modalities : ['language']
            return (
              <button
                key={provider.name}
                type="button"
                className="group flex min-h-24 flex-col justify-between gap-3 rounded-[8px] border border-border/80 bg-card p-4 text-left transition-colors hover:border-foreground/35 hover:bg-accent"
                onClick={() => selectProvider(provider)}
              >
                <span className="flex w-full items-center justify-between gap-3 text-sm font-semibold">
                  {displayName}
                  <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </span>
                <span className="flex flex-wrap gap-1">
                  {modalities.map((type) => (
                    <Badge key={type} variant="outline" className="gap-1 bg-background text-[10px] font-medium text-muted-foreground">
                      {getTypeIcon(type)}
                      {getTypeLabel(type)}
                    </Badge>
                  ))}
                </span>
              </button>
            )
          })}
          {filteredProviders.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground sm:col-span-2">
              {t('common.noResults')}
            </p>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  )
}
