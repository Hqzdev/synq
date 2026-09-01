import type { Layout } from 'react-grid-layout'

export const WORKSPACE_COLUMNS = 2
export const WORKSPACE_ROWS = 4
export const WORKSPACE_CAPACITY = WORKSPACE_COLUMNS * WORKSPACE_ROWS

export type WorkspaceWindowType =
  | 'note'
  | 'sources'
  | 'chat'
  | 'document'
  | 'search'
  | 'outline'
  | 'citations'
  | 'podcast'

export type WorkspacePreset = 'mosaic' | 'focus' | 'custom'
export type WorkspaceResizeCorner = 'nw' | 'ne' | 'sw' | 'se'

export interface WorkspaceItemConfig {
  note_id?: string | null
  source_id?: string | null
  session_id?: string | null
  episode_id?: string | null
  page?: number | null
  query?: string | null
  mode?: 'text' | 'vector' | null
  search_sources?: boolean | null
  search_notes?: boolean | null
  filters?: Record<string, unknown>
}

export interface WorkspaceItem {
  id: string
  type: WorkspaceWindowType
  x: number
  y: number
  w: number
  h: number
  config: WorkspaceItemConfig
}

export interface WorkspaceLayout {
  version: 1
  auto_fit: boolean
  preset: WorkspacePreset
  items: WorkspaceItem[]
}

export type WorkspaceSaveStatus = 'saved' | 'saving' | 'failed'

export const WORKSPACE_WINDOW_TYPES: WorkspaceWindowType[] = [
  'note',
  'sources',
  'chat',
  'document',
  'search',
  'outline',
  'citations',
  'podcast',
]

export class WorkspaceLayoutEngine {
  static defaultLayout(): WorkspaceLayout {
    return {
      version: 1,
      auto_fit: true,
      preset: 'custom',
      items: [
        { id: 'default-note', type: 'note', x: 0, y: 0, w: 1, h: 3, config: {} },
        { id: 'default-sources', type: 'sources', x: 1, y: 0, w: 1, h: 1, config: {} },
        { id: 'default-chat', type: 'chat', x: 1, y: 1, w: 1, h: 2, config: {} },
      ],
    }
  }

  static clone(layout: WorkspaceLayout): WorkspaceLayout {
    return {
      ...layout,
      items: layout.items.map((item) => ({ ...item, config: { ...item.config, filters: { ...item.config.filters } } })),
    }
  }

  static toGrid(items: WorkspaceItem[]): Layout {
    return items.map((item) => ({
      i: item.id,
      x: item.x,
      y: item.y,
      w: item.w,
      h: item.h,
      minW: 1,
      minH: 1,
      maxW: WORKSPACE_COLUMNS,
      maxH: WORKSPACE_ROWS,
      isBounded: true,
      resizeHandles: ['nw', 'ne', 'sw', 'se'],
    }))
  }

  static fromGrid(current: WorkspaceLayout, grid: Layout): WorkspaceLayout | null {
    const positions = new Map(grid.map((entry) => [entry.i, entry]))
    const items = current.items.map((item) => {
      const position = positions.get(item.id)
      return position
        ? { ...item, x: position.x, y: position.y, w: position.w, h: position.h }
        : item
    })
    const next = { ...current, preset: 'custom' as const, items }
    return this.isValid(next) ? next : null
  }

  static isValid(layout: WorkspaceLayout): boolean {
    if (layout.items.length > WORKSPACE_CAPACITY) return false
    const ids = new Set<string>()
    const cells = new Set<string>()
    for (const item of layout.items) {
      if (ids.has(item.id)) return false
      ids.add(item.id)
      if (item.x < 0 || item.y < 0 || item.w < 1 || item.h < 1) return false
      if (item.x + item.w > WORKSPACE_COLUMNS || item.y + item.h > WORKSPACE_ROWS) return false
      for (let x = item.x; x < item.x + item.w; x += 1) {
        for (let y = item.y; y < item.y + item.h; y += 1) {
          const cell = `${x}:${y}`
          if (cells.has(cell)) return false
          cells.add(cell)
        }
      }
    }
    return true
  }

  static hasSpace(layout: WorkspaceLayout, w = 1, h = 1): boolean {
    return this.findPlacement(layout.items, w, h) !== null
  }

  static findPlacement(items: WorkspaceItem[], w = 1, h = 1): { x: number; y: number } | null {
    for (let y = 0; y <= WORKSPACE_ROWS - h; y += 1) {
      for (let x = 0; x <= WORKSPACE_COLUMNS - w; x += 1) {
        if (this.canPlace(items, x, y, w, h)) return { x, y }
      }
    }
    return null
  }

  static add(layout: WorkspaceLayout, type: WorkspaceWindowType, config: WorkspaceItemConfig = {}): WorkspaceLayout | null {
    const position = this.findPlacement(layout.items)
    if (!position) return null
    const item: WorkspaceItem = {
      id: this.createId(type),
      type,
      x: position.x,
      y: position.y,
      w: 1,
      h: 1,
      config: { ...config },
    }
    return { ...layout, preset: 'custom', items: [...layout.items, item] }
  }

  static duplicate(layout: WorkspaceLayout, source: WorkspaceItem): WorkspaceLayout | null {
    const position = this.findPlacement(layout.items, source.w, source.h)
    if (!position) return null
    return {
      ...layout,
      preset: 'custom',
      items: [
        ...layout.items,
        {
          ...source,
          id: this.createId(source.type),
          ...position,
          config: { ...source.config, filters: { ...source.config.filters } },
        },
      ],
    }
  }

  static remove(layout: WorkspaceLayout, id: string): WorkspaceLayout {
    const items = layout.items.filter((item) => item.id !== id)
    return {
      ...layout,
      preset: 'custom',
      items: layout.auto_fit ? this.pack(items) ?? items : items,
    }
  }

  static updateConfig(layout: WorkspaceLayout, id: string, patch: Partial<WorkspaceItemConfig>): WorkspaceLayout {
    return {
      ...layout,
      items: layout.items.map((item) =>
        item.id === id ? { ...item, config: { ...item.config, ...patch } } : item
      ),
    }
  }

  static mosaic(layout: WorkspaceLayout): WorkspaceLayout {
    return {
      ...layout,
      preset: 'mosaic',
      items: layout.items.map((item, index) => ({
        ...item,
        x: index % WORKSPACE_COLUMNS,
        y: Math.floor(index / WORKSPACE_COLUMNS),
        w: 1,
        h: 1,
      })),
    }
  }

  static focus(layout: WorkspaceLayout, id: string): WorkspaceLayout | null {
    const selected = layout.items.find((item) => item.id === id)
    if (!selected) return null
    const remaining = layout.items.filter((item) => item.id !== id)
    const candidates = [
      { w: 2, h: 2 },
      { w: 1, h: 2 },
      { w: 2, h: 1 },
    ]
    for (const size of candidates) {
      const focused = { ...selected, x: 0, y: 0, ...size }
      const packed = this.pack([focused, ...remaining])
      if (packed) return { ...layout, preset: 'focus', items: packed }
    }
    return null
  }

  static move(layout: WorkspaceLayout, id: string, dx: number, dy: number): WorkspaceLayout | null {
    const items = layout.items.map((item) =>
      item.id === id ? { ...item, x: item.x + dx, y: item.y + dy } : item
    )
    const next = { ...layout, preset: 'custom' as const, items }
    return this.isValid(next) ? next : null
  }

  static resizeFromCorner(
    layout: WorkspaceLayout,
    id: string,
    corner: WorkspaceResizeCorner,
    dx: number,
    dy: number,
  ): WorkspaceLayout | null {
    const items = layout.items.map((item) => {
      if (item.id !== id) return item
      const fromWest = corner.endsWith('w')
      const fromNorth = corner.startsWith('n')
      return {
        ...item,
        x: fromWest ? item.x + dx : item.x,
        y: fromNorth ? item.y + dy : item.y,
        w: item.w + (fromWest ? -dx : dx),
        h: item.h + (fromNorth ? -dy : dy),
      }
    })
    const next = { ...layout, preset: 'custom' as const, items }
    return this.isValid(next) ? next : null
  }

  static sorted(items: WorkspaceItem[]): WorkspaceItem[] {
    return [...items].sort((left, right) => left.y - right.y || left.x - right.x)
  }

  private static pack(items: WorkspaceItem[]): WorkspaceItem[] | null {
    const placed: WorkspaceItem[] = []
    for (const item of items) {
      const position = this.findPlacement(placed, item.w, item.h)
      if (!position) return null
      placed.push({ ...item, ...position })
    }
    return placed
  }

  private static canPlace(items: WorkspaceItem[], x: number, y: number, w: number, h: number): boolean {
    return !items.some((item) =>
      x < item.x + item.w &&
      x + w > item.x &&
      y < item.y + item.h &&
      y + h > item.y
    )
  }

  private static createId(type: WorkspaceWindowType): string {
    const suffix = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`
    return `${type}-${suffix}`
  }
}

export class WorkspaceClipboard {
  private static key(notebookId: string): string {
    return `notebook-workspace-clipboard:${notebookId}`
  }

  static read(notebookId: string): WorkspaceItem | null {
    if (typeof window === 'undefined') return null
    const value = window.sessionStorage.getItem(this.key(notebookId))
    if (!value) return null
    try {
      return JSON.parse(value) as WorkspaceItem
    } catch {
      window.sessionStorage.removeItem(this.key(notebookId))
      return null
    }
  }

  static write(notebookId: string, item: WorkspaceItem): void {
    if (typeof window === 'undefined') return
    window.sessionStorage.setItem(this.key(notebookId), JSON.stringify(item))
  }
}
