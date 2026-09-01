'use client'

import { useMemo, useState } from 'react'
import { ArrowUpDown, Search } from 'lucide-react'
import type { DataTableBlockData, ProgressBlockData } from './block-data'
import { documentationCopy } from '@/lib/locales/documentation'
import styles from './structured.module.css'

export function DocumentationProgress({ data }: { data: ProgressBlockData }) {
  return (
    <section className={styles.progressBlock}>
      {data.title && <strong className={styles.blockTitle}>{data.title}</strong>}
      <div>
        {data.items.map((item) => (
          <div className={styles.progressItem} key={item.label}>
            <span><strong>{item.label}</strong><small>{Math.round((item.value / item.max) * 100)}%</small></span>
            <progress value={item.value} max={item.max} />
            {item.detail && <p>{item.detail}</p>}
          </div>
        ))}
      </div>
    </section>
  )
}

export function DocumentationDataTable({ data }: { data: DataTableBlockData }) {
  const labels = documentationCopy
  const [query, setQuery] = useState('')
  const [sortKey, setSortKey] = useState(data.columns[0].key)
  const [descending, setDescending] = useState(false)
  const rows = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return [...data.rows]
      .filter((row) => !normalized || Object.values(row).some((value) => String(value).toLowerCase().includes(normalized)))
      .sort((left, right) => {
        const first = left[sortKey]
        const second = right[sortKey]
        const result = typeof first === 'number' && typeof second === 'number'
          ? first - second
          : String(first ?? '').localeCompare(String(second ?? ''))
        return descending ? -result : result
      })
  }, [data.rows, descending, query, sortKey])

  const sort = (key: string) => {
    if (sortKey === key) {
      setDescending((current) => !current)
      return
    }
    setSortKey(key)
    setDescending(false)
  }

  return (
    <section className={styles.dataTableBlock}>
      <header>
        {data.title && <strong>{data.title}</strong>}
        <label>
          <Search aria-hidden="true" size={15} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={labels.filterTable} />
        </label>
      </header>
      <div>
        <table>
          <thead>
            <tr>
              {data.columns.map((column) => (
                <th key={column.key}>
                  <button type="button" onClick={() => sort(column.key)}>
                    <span>{column.label}</span>
                    <ArrowUpDown aria-hidden="true" size={13} />
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>
                {data.columns.map((column) => <td key={column.key}>{row[column.key]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p>{labels.noTableRows}</p>}
      </div>
    </section>
  )
}
