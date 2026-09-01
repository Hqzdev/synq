'use client'

import { useState, useEffect, useId } from 'react'
import { useForm } from 'react-hook-form'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Loader2, X, AlertCircle, Wand2 } from '@/components/icons'
import { useTranslation } from '@/lib/hooks/use-translation'
import { useUpdateModelDefaults, useAutoAssignDefaults } from '@/lib/hooks/use-models'
import { Model, ModelDefaults } from '@/lib/types/models'
import { ModelType } from '@/lib/providers'
import { EmbeddingModelChangeDialog } from './EmbeddingModelChangeDialog'

interface DefaultConfig {
  key: keyof ModelDefaults
  label: string
  description: string
  modelType: ModelType
  required?: boolean
  fallsBackToChat?: boolean
  id: string
}

const NONE_VALUE = '__none__'

interface DefaultModelSelectProps {
  config: DefaultConfig
  available: Model[]
  currentValue?: string
  onChange: (key: keyof ModelDefaults, value: string) => void
  showDescription?: boolean
  chatModelName?: string
}

function DefaultModelSelect({
  config,
  available,
  currentValue,
  onChange,
  showDescription,
  chatModelName,
}: DefaultModelSelectProps) {
  const { t } = useTranslation()
  const isValid = currentValue && available.some(m => m.id === currentValue)

  const emptyOptionalHint = (() => {
    if (config.required || currentValue) return null
    if (config.fallsBackToChat) {
      return chatModelName
        ? t('models.usingChatModelHint', { model: chatModelName })
        : null
    }
    if (config.modelType === 'text_to_speech') return t('models.ttsUnsetHint')
    if (config.modelType === 'speech_to_text') return t('models.sttUnsetHint')
    return null
  })()

  return (
    <div className="space-y-1">
      <Label htmlFor={config.id} className="text-xs">
        {config.label}
        {config.required && <span className="text-destructive ml-0.5">*</span>}
      </Label>
      <div className="flex gap-1">
        <Select
          value={currentValue || (config.required ? "" : NONE_VALUE)}
          onValueChange={(v) => onChange(config.key, v === NONE_VALUE ? "" : v)}
        >
          <SelectTrigger
            id={config.id}
            className={`h-8 text-xs ${config.required && !isValid && available.length > 0 ? 'border-destructive' : ''}`}
          >
            <SelectValue placeholder={
              config.required && !isValid && available.length > 0
                ? t('models.requiredModelPlaceholder')
                : t('models.selectModelPlaceholder')
            } />
          </SelectTrigger>
          <SelectContent>
            {!config.required && (
              <SelectItem value={NONE_VALUE}>
                <span className="text-muted-foreground">
                  {config.fallsBackToChat ? t('models.noneFallbackToChat') : t('models.noneOption')}
                </span>
              </SelectItem>
            )}
            {available.toSorted((a, b) => a.name.localeCompare(b.name)).map(model => (
              <SelectItem key={model.id} value={model.id}>
                <div className="flex items-center justify-between w-full">
                  <span>{model.name}</span>
                  <span className="text-xs text-muted-foreground ml-2">{model.provider}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {!config.required && currentValue && (
          <Button variant="ghost" size="icon" onClick={() => onChange(config.key, "")} className="h-8 w-8 shrink-0">
            <X className="h-3 w-3" />
          </Button>
        )}
      </div>
      {emptyOptionalHint && (
        <p className="text-xs leading-4 text-muted-foreground">{emptyOptionalHint}</p>
      )}
      {showDescription && (
        <p className="text-xs leading-4 text-muted-foreground">{config.description}</p>
      )}
    </div>
  )
}

interface DefaultModelSelectorsProps {
  models: Model[]
  defaults: ModelDefaults
}

export function DefaultModelSelectors({
  models,
  defaults,
}: DefaultModelSelectorsProps) {
  const { t } = useTranslation()
  const updateDefaults = useUpdateModelDefaults()
  const autoAssign = useAutoAssignDefaults()
  const { setValue, watch } = useForm<ModelDefaults>({ defaultValues: defaults })
  const generatedId = useId()

  const [showEmbeddingDialog, setShowEmbeddingDialog] = useState(false)
  const [pendingEmbeddingChange, setPendingEmbeddingChange] = useState<{
    key: keyof ModelDefaults; value: string; oldModelId?: string; newModelId?: string
  } | null>(null)

  useEffect(() => {
    if (defaults) {
      Object.entries(defaults).forEach(([key, value]) => {
        setValue(key as keyof ModelDefaults, value)
      })
    }
  }, [defaults, setValue])

  const primaryConfigs: DefaultConfig[] = [
    { key: 'default_chat_model', label: t('models.chatModelLabel'), description: t('models.chatModelDesc'), modelType: 'language', required: true, id: `${generatedId}-chat` },
    { key: 'default_embedding_model', label: t('models.embeddingModelLabel'), description: t('models.embeddingModelDesc'), modelType: 'embedding', required: true, id: `${generatedId}-embed` },
    { key: 'default_text_to_speech_model', label: t('models.ttsModelLabel'), description: t('models.ttsModelDesc'), modelType: 'text_to_speech', id: `${generatedId}-tts` },
    { key: 'default_speech_to_text_model', label: t('models.sttModelLabel'), description: t('models.sttModelDesc'), modelType: 'speech_to_text', id: `${generatedId}-stt` },
  ]

  const advancedConfigs: DefaultConfig[] = [
    { key: 'default_transformation_model', label: t('models.transformationModelLabel'), description: t('models.transformationModelDesc'), modelType: 'language', fallsBackToChat: true, id: `${generatedId}-transform` },
    { key: 'default_tools_model', label: t('models.toolsModelLabel'), description: t('models.toolsModelDesc'), modelType: 'language', fallsBackToChat: true, id: `${generatedId}-tools` },
    { key: 'large_context_model', label: t('models.largeContextModelLabel'), description: t('models.largeContextModelDesc'), modelType: 'language', fallsBackToChat: true, id: `${generatedId}-large` },
  ]

  const defaultConfigs = [...primaryConfigs, ...advancedConfigs]

  const handleChange = (key: keyof ModelDefaults, value: string) => {
    if (key === 'default_embedding_model') {
      const current = defaults[key]
      if (current && current !== value) {
        setPendingEmbeddingChange({ key, value, oldModelId: current, newModelId: value })
        setShowEmbeddingDialog(true)
        return
      }
    }
    updateDefaults.mutate({ [key]: value || null })
  }

  const handleConfirmEmbeddingChange = () => {
    if (pendingEmbeddingChange) {
      updateDefaults.mutate({ [pendingEmbeddingChange.key]: pendingEmbeddingChange.value || null })
      setPendingEmbeddingChange(null)
    }
  }

  const getModelsForType = (type: ModelType) => models.filter(m => m.type === type)

  const chatModelName = models.find(m => m.id === watch('default_chat_model'))?.name

  const missingRequired = defaultConfigs
    .filter(c => {
      if (!c.required) return false
      const value = defaults[c.key]
      if (!value) return true
      return !models.filter(m => m.type === c.modelType).some(m => m.id === value)
    })
    .map(c => c.label)

  return (
    <section className="border-y border-border/80 py-6">
      <div>
        <h2 className="text-base font-semibold">{t('models.defaultAssignments')}</h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{t('models.defaultAssignmentsDesc')}</p>
      </div>
      <div className="mt-6 space-y-6">
        {missingRequired.length > 0 && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between gap-4">
              <span>{t('models.missingRequiredModels', { models: missingRequired.join(', ') })}</span>
              <Button
                variant="outline" size="sm"
                onClick={() => autoAssign.mutate()}
                disabled={autoAssign.isPending}
                className="shrink-0 gap-1.5"
              >
                {autoAssign.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
                {autoAssign.isPending ? t('models.autoAssigning') : t('models.autoAssign')}
              </Button>
            </AlertDescription>
          </Alert>
        )}

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {primaryConfigs.map(config => (
            <DefaultModelSelect
              key={config.key}
              config={config}
              available={getModelsForType(config.modelType)}
              currentValue={watch(config.key) || undefined}
              onChange={handleChange}
              chatModelName={chatModelName}
            />
          ))}
        </div>

        <details className="group border-t border-border/80 pt-4">
          <summary className="cursor-pointer text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
            {t('navigation.advanced')}
          </summary>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {advancedConfigs.map(config => (
                <DefaultModelSelect
                  key={config.key}
                  config={config}
                  available={getModelsForType(config.modelType)}
                  currentValue={watch(config.key) || undefined}
                  onChange={handleChange}
                  showDescription
                  chatModelName={chatModelName}
                />
              ))}
          </div>
        </details>
      </div>

      <EmbeddingModelChangeDialog
        open={showEmbeddingDialog}
        onOpenChange={(open) => { if (!open) { setPendingEmbeddingChange(null); setShowEmbeddingDialog(false) } }}
        onConfirm={handleConfirmEmbeddingChange}
        oldModelName={pendingEmbeddingChange?.oldModelId ? models.find(m => m.id === pendingEmbeddingChange.oldModelId)?.name : undefined}
        newModelName={pendingEmbeddingChange?.newModelId ? models.find(m => m.id === pendingEmbeddingChange.newModelId)?.name : undefined}
      />
    </section>
  )
}
