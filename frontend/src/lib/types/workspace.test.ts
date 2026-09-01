import { describe, expect, it } from 'vitest'
import { WorkspaceClipboard, WorkspaceLayoutEngine, type WorkspaceLayout } from './workspace'

function filledLayout(): WorkspaceLayout {
  return {
    version: 1,
    auto_fit: true,
    preset: 'mosaic',
    items: Array.from({ length: 8 }, (_, index) => ({
      id: `item-${index}`,
      type: 'note' as const,
      x: index % 2,
      y: Math.floor(index / 2),
      w: 1,
      h: 1,
      config: {},
    })),
  }
}

describe('WorkspaceLayoutEngine', () => {
  it('creates the default 2x4 layout', () => {
    const layout = WorkspaceLayoutEngine.defaultLayout()

    expect(WorkspaceLayoutEngine.isValid(layout)).toBe(true)
    expect(layout.items).toHaveLength(3)
    expect(layout.items.map(({ w, h }) => [w, h])).toEqual([[1, 3], [1, 1], [1, 2]])
    expect(WorkspaceLayoutEngine.toGrid(layout.items)[0].resizeHandles).toEqual(['nw', 'ne', 'sw', 'se'])
  })

  it('adds windows into the nearest free cell and rejects a full grid', () => {
    const added = WorkspaceLayoutEngine.add(WorkspaceLayoutEngine.defaultLayout(), 'search')

    expect(added?.items.at(-1)).toMatchObject({ type: 'search', x: 0, y: 3, w: 1, h: 1 })
    expect(WorkspaceLayoutEngine.add(filledLayout(), 'search')).toBeNull()
  })

  it('duplicates the size and config with a fresh ID', () => {
    const layout: WorkspaceLayout = {
      version: 1,
      auto_fit: false,
      preset: 'custom',
      items: [{ id: 'source', type: 'search', x: 0, y: 0, w: 1, h: 2, config: { query: 'transformer' } }],
    }
    const result = WorkspaceLayoutEngine.duplicate(layout, layout.items[0])

    expect(result?.items[1]).toMatchObject({ type: 'search', x: 1, y: 0, w: 1, h: 2, config: { query: 'transformer' } })
    expect(result?.items[1].id).not.toBe('source')
  })

  it('packs gaps only when auto-fit is enabled', () => {
    const base = filledLayout()
    const packed = WorkspaceLayoutEngine.remove(base, 'item-0')
    const unfilled = WorkspaceLayoutEngine.remove({ ...base, auto_fit: false }, 'item-0')

    expect(packed.items[0]).toMatchObject({ x: 0, y: 0 })
    expect(unfilled.items[0]).toMatchObject({ x: 1, y: 0 })
  })

  it.each([
    ['nw', 1, 1, -1, -1],
    ['ne', 0, 1, 1, -1],
    ['sw', 1, 0, -1, 1],
    ['se', 0, 0, 1, 1],
  ] as const)('resizes from the %s corner', (corner, x, y, dx, dy) => {
    const layout: WorkspaceLayout = {
      version: 1,
      auto_fit: false,
      preset: 'custom',
      items: [{ id: 'window', type: 'note', x, y, w: 1, h: 1, config: {} }],
    }

    expect(WorkspaceLayoutEngine.resizeFromCorner(layout, 'window', corner, dx, dy)?.items[0]).toMatchObject({ x: 0, y: 0, w: 2, h: 2 })
  })

  it('rejects overlaps and out-of-bounds keyboard operations', () => {
    const layout = WorkspaceLayoutEngine.defaultLayout()

    expect(WorkspaceLayoutEngine.move(layout, 'default-note', -1, 0)).toBeNull()
    expect(WorkspaceLayoutEngine.resizeFromCorner(layout, 'default-note', 'nw', -1, 0)).toBeNull()
  })

  it('stores clipboard snapshots per notebook in session storage', () => {
    const item = WorkspaceLayoutEngine.defaultLayout().items[0]
    WorkspaceClipboard.write('notebook:one', item)

    expect(WorkspaceClipboard.read('notebook:one')).toEqual(item)
    expect(WorkspaceClipboard.read('notebook:two')).toBeNull()
  })
})
