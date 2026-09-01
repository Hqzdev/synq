'use client'

import { useEffect, useId, useState } from 'react'
import { documentationCopy } from '@/lib/locales/documentation'
import { useTheme } from '@/lib/stores/theme-store'
import styles from './blocks.module.css'

export function DocumentationDiagram({ source }: { source: string }) {
  const labels = documentationCopy
  const { isDark } = useTheme()
  const id = useId().replace(/:/g, '')
  const [markup, setMarkup] = useState('')
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    setMarkup('')
    setFailed(false)

    void import('mermaid')
      .then(async ({ default: mermaid }) => {
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: isDark ? 'dark' : 'neutral',
          fontFamily: 'var(--font-geist-sans)',
        })
        const result = await mermaid.render(`synq-docs-${id}`, source)
        if (active) setMarkup(result.svg)
      })
      .catch(() => {
        if (active) setFailed(true)
      })

    return () => {
      active = false
    }
  }, [id, isDark, source])

  if (failed) {
    return <div className={styles.diagramError}>{labels.diagramError}</div>
  }

  return (
    <figure className={styles.diagram} aria-label={labels.diagram}>
      {markup
        ? <div className={styles.diagramCanvas} dangerouslySetInnerHTML={{ __html: markup }} />
        : <div className={styles.diagramLoading}>{labels.loadingDiagram}</div>}
    </figure>
  )
}
