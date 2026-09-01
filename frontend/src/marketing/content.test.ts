import { describe, expect, it } from 'vitest'
import { marketingPages } from './content'

describe('marketing pages', () => {
  it('defines eighteen public marketing pages with complete calls to action', () => {
    expect(marketingPages).toHaveLength(18)
    for (const page of marketingPages) {
      expect(page.headline).not.toHaveLength(0)
      expect(page.primaryHref).not.toHaveLength(0)
      expect(page.secondaryHref).not.toHaveLength(0)
      expect(page.sections).toHaveLength(3)
    }
  })

  it('keeps the app routes separate from product marketing routes', () => {
    const paths = marketingPages.map((page) => page.path)
    expect(paths).toContain('product/sources')
    expect(paths).toContain('product/notebooks')
    expect(paths).not.toContain('sources')
    expect(paths).not.toContain('notebooks')
  })
})
