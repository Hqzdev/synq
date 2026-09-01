'use client'

import { Children, isValidElement, useState, type ReactNode } from 'react'
import { Check, Copy } from 'lucide-react'
import { DocumentationChart } from './DocumentationChart'
import { DocumentationConfigurator } from './DocumentationConfigurator'
import { DocumentationDiagram } from './DocumentationDiagram'
import { DocumentationStatus, DocumentationTimeline } from './DocumentationDataBlocks'
import { DocumentationDataTable, DocumentationProgress } from './DocumentationStructuredData'
import { documentationBlockParser } from './block-data'
import { textFromReactNode } from './node-text'
import { documentationCopy } from '@/lib/locales/documentation'
import styles from './blocks.module.css'

type CodeElementProps = {
  className?: string
  children?: ReactNode
}

type CodePayload = {
  language: string
  source: string
}

function codePayload(children: ReactNode): CodePayload {
  const element = Children.toArray(children).find((child) => isValidElement<CodeElementProps>(child))
  if (!isValidElement<CodeElementProps>(element)) return { language: '', source: textFromReactNode(children).replace(/\n$/, '') }
  const language = element.props.className?.match(/language-([\w-]+)/)?.[1] ?? ''
  return { language, source: textFromReactNode(element.props.children).replace(/\n$/, '') }
}

function DiffBlock({ source }: { source: string }) {
  return (
    <code className={styles.diffCode}>
      {source.split('\n').map((line, index) => (
        <span data-change={line.startsWith('+') ? 'add' : line.startsWith('-') ? 'remove' : 'context'} key={index}>{line || ' '}</span>
      ))}
    </code>
  )
}

function GenericCodeBlock({ language, source }: CodePayload) {
  const labels = documentationCopy
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    await navigator.clipboard.writeText(source)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  return (
    <div className={styles.codeBlock} data-language={language || undefined}>
      <button type="button" aria-label={copied ? labels.codeCopied : labels.copyCode} title={copied ? labels.codeCopied : labels.copyCode} onClick={copy}>
        {copied ? <Check aria-hidden="true" size={16} /> : <Copy aria-hidden="true" size={16} />}
      </button>
      <pre>{language === 'diff' ? <DiffBlock source={source} /> : <code>{source}</code>}</pre>
    </div>
  )
}

export function DocumentationCodeBlock({ children }: { children?: ReactNode }) {
  const payload = codePayload(children)

  if (payload.language === 'chart') {
    const data = documentationBlockParser.parseChart(payload.source)
    if (data) return <DocumentationChart data={data} />
  }

  if (payload.language === 'mermaid') return <DocumentationDiagram source={payload.source} />

  if (payload.language === 'progress') {
    const data = documentationBlockParser.parseProgress(payload.source)
    if (data) return <DocumentationProgress data={data} />
  }

  if (payload.language === 'datatable') {
    const data = documentationBlockParser.parseDataTable(payload.source)
    if (data) return <DocumentationDataTable data={data} />
  }

  if (payload.language === 'status') {
    const data = documentationBlockParser.parseStatus(payload.source)
    if (data) return <DocumentationStatus data={data} />
  }

  if (payload.language === 'timeline') {
    const data = documentationBlockParser.parseTimeline(payload.source)
    if (data) return <DocumentationTimeline data={data} />
  }

  if (payload.language === 'configurator') {
    const data = documentationBlockParser.parseConfigurator(payload.source)
    if (data) return <DocumentationConfigurator data={data} />
  }

  return <GenericCodeBlock {...payload} />
}
