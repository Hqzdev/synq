'use client'

import { Children, isValidElement, useId, useState, type ReactElement, type ReactNode } from 'react'
import { AlertCircle, AlertTriangle, CheckCircle2, Info, Lightbulb } from 'lucide-react'
import styles from './blocks.module.css'

type DirectiveProps = {
  children?: ReactNode
  title?: string
}

type CalloutProps = DirectiveProps & {
  type?: 'note' | 'tip' | 'warning' | 'danger' | 'success'
}

const calloutIcons = {
  note: Info,
  tip: Lightbulb,
  warning: AlertTriangle,
  danger: AlertCircle,
  success: CheckCircle2,
}

export function DocumentationCallout({ children, title, type = 'note' }: CalloutProps) {
  const Icon = calloutIcons[type] ?? Info
  return (
    <aside className={styles.callout} data-type={type}>
      <Icon aria-hidden="true" size={18} />
      <div>
        {title && <strong>{title}</strong>}
        {children}
      </div>
    </aside>
  )
}

export function DocumentationSteps({ children, title }: DirectiveProps) {
  return (
    <section className={styles.steps}>
      {title && <strong className={styles.blockTitle}>{title}</strong>}
      {children}
    </section>
  )
}

type TabProps = DirectiveProps & {
  label?: string
}

export function DocumentationTab({ children }: TabProps) {
  return <div>{children}</div>
}

export function DocumentationTabs({ children }: { children?: ReactNode }) {
  const id = useId()
  const [active, setActive] = useState(0)
  const tabs = Children.toArray(children).filter(
    (child): child is ReactElement<TabProps> => isValidElement<TabProps>(child) && child.type === DocumentationTab,
  )

  if (tabs.length === 0) return <div className={styles.tabs}>{children}</div>
  const current = Math.min(active, tabs.length - 1)

  return (
    <section className={styles.tabs}>
      <div className={styles.tabList} role="tablist">
        {tabs.map((tab, index) => (
          <button
            type="button"
            role="tab"
            aria-controls={`${id}-panel-${index}`}
            aria-selected={current === index}
            id={`${id}-tab-${index}`}
            key={`${tab.props.label}-${index}`}
            onClick={() => setActive(index)}
          >
            {tab.props.label ?? `${index + 1}`}
          </button>
        ))}
      </div>
      <div className={styles.tabPanel} role="tabpanel" id={`${id}-panel-${current}`} aria-labelledby={`${id}-tab-${current}`}>
        {tabs[current].props.children}
      </div>
    </section>
  )
}

type ColumnProps = DirectiveProps & {
  eyebrow?: string
}

export function DocumentationColumn({ children, eyebrow, title }: ColumnProps) {
  return (
    <section className={styles.column}>
      {eyebrow && <small>{eyebrow}</small>}
      {title && <strong>{title}</strong>}
      {children}
    </section>
  )
}

export function DocumentationColumns({ children, count = 'auto' }: { children?: ReactNode; count?: string }) {
  return <div className={styles.columns} data-columns={count}>{children}</div>
}

type ApiProps = DirectiveProps & {
  method?: string
  path?: string
}

export function DocumentationApi({ children, method = 'GET', path = '/', title }: ApiProps) {
  return (
    <section className={styles.apiBlock}>
      <header>
        <span data-method={method.toLowerCase()}>{method.toUpperCase()}</span>
        <code>{path}</code>
        {title && <strong>{title}</strong>}
      </header>
      <div>{children}</div>
    </section>
  )
}
