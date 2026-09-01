'use client'

import { AlertTriangle, CheckCircle2, Circle, CircleDashed, XCircle } from 'lucide-react'
import type { StatusBlockData, TimelineBlockData } from './block-data'
import { documentationCopy } from '@/lib/locales/documentation'
import styles from './blocks.module.css'

const statusIcons = {
  ready: CheckCircle2,
  active: CircleDashed,
  planned: Circle,
  warning: AlertTriangle,
  offline: XCircle,
}

const statusLabels = {
  ready: documentationCopy.statusReady,
  active: documentationCopy.statusActive,
  planned: documentationCopy.statusPlanned,
  warning: documentationCopy.statusWarning,
  offline: documentationCopy.statusOffline,
} as const

export function DocumentationStatus({ data }: { data: StatusBlockData }) {
  return (
    <section className={styles.statusBlock}>
      {data.title && <strong className={styles.blockTitle}>{data.title}</strong>}
      <div className={styles.statusList}>
        {data.items.map((item) => {
          const Icon = statusIcons[item.status]
          return (
            <div className={styles.statusItem} data-status={item.status} key={item.name}>
              <Icon aria-hidden="true" size={17} />
              <div>
                <strong>{item.name}</strong>
                {item.detail && <span>{item.detail}</span>}
              </div>
              <small>{item.value ?? statusLabels[item.status]}</small>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export function DocumentationTimeline({ data }: { data: TimelineBlockData }) {
  return (
    <section className={styles.timelineBlock}>
      {data.title && <strong className={styles.blockTitle}>{data.title}</strong>}
      <ol>
        {data.items.map((item) => (
          <li data-status={item.status} key={`${item.label}-${item.title}`}>
            <span className={styles.timelineMarker} />
            <div>
              <small>{item.label}</small>
              <strong>{item.title}</strong>
              <p>{item.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
