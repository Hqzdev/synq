'use client'

import { useMemo, useState } from 'react'
import { Check, Copy, RotateCcw } from 'lucide-react'
import type { ConfiguratorBlockData } from './block-data'
import { documentationCopy } from '@/lib/locales/documentation'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import styles from './blocks.module.css'

type ConfiguratorValue = string | number | boolean

function initialValues(data: ConfiguratorBlockData): Record<string, ConfiguratorValue> {
  return Object.fromEntries(data.fields.map((field) => [field.key, field.default]))
}

function serializeValue(value: ConfiguratorValue): string {
  if (typeof value !== 'string') return String(value)
  if (/^[A-Za-z0-9_./:@-]+$/.test(value)) return value
  return JSON.stringify(value)
}

export function DocumentationConfigurator({ data }: { data: ConfiguratorBlockData }) {
  const labels = documentationCopy
  const [values, setValues] = useState<Record<string, ConfiguratorValue>>(() => initialValues(data))
  const [copied, setCopied] = useState(false)
  const configuration = useMemo(
    () => data.fields.map((field) => `${field.key}=${serializeValue(values[field.key])}`).join('\n'),
    [data.fields, values],
  )

  const update = (key: string, value: ConfiguratorValue) => {
    setValues((current) => ({ ...current, [key]: value }))
  }

  const reset = () => setValues(initialValues(data))

  const copy = async () => {
    await navigator.clipboard.writeText(configuration)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  return (
    <section className={styles.configurator}>
      <header>
        <div>
          <strong>{data.title}</strong>
          {data.description && <span>{data.description}</span>}
        </div>
        <button type="button" onClick={reset} aria-label={labels.resetConfiguration} title={labels.resetConfiguration}>
          <RotateCcw aria-hidden="true" size={16} />
        </button>
      </header>

      <div className={styles.configuratorGrid}>
        <div className={styles.configuratorFields}>
          {data.fields.map((field) => (
            <label className={field.type === 'toggle' ? styles.toggleField : styles.configuratorField} key={field.key}>
              <span>{field.label}</span>
              {field.type === 'select' && (
                <Select value={String(values[field.key]) || `__synq-empty-${field.key}`} onValueChange={(value) => update(field.key, value === `__synq-empty-${field.key}` ? '' : value)}>
                  <SelectTrigger className={styles.configuratorSelect}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {field.options?.map((option) => <SelectItem value={option.value || `__synq-empty-${field.key}`} key={option.value}>{option.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              )}
              {field.type === 'text' && <input type="text" value={String(values[field.key])} onChange={(event) => update(field.key, event.target.value)} />}
              {field.type === 'number' && <input type="number" value={Number(values[field.key])} onChange={(event) => update(field.key, Number(event.target.value))} />}
              {field.type === 'toggle' && <input type="checkbox" checked={Boolean(values[field.key])} onChange={(event) => update(field.key, event.target.checked)} />}
              {field.help && <small>{field.help}</small>}
            </label>
          ))}
        </div>

        <div className={styles.configurationPreview}>
          <div>
            <span>{labels.configurationPreview}</span>
            <button type="button" onClick={copy} aria-label={copied ? labels.configurationCopied : labels.copyConfiguration} title={copied ? labels.configurationCopied : labels.copyConfiguration}>
              {copied ? <Check aria-hidden="true" size={16} /> : <Copy aria-hidden="true" size={16} />}
            </button>
          </div>
          <pre><code>{configuration}</code></pre>
        </div>
      </div>
    </section>
  )
}
