import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { AdminNavigation } from './AdminNavigation'

const mocks = vi.hoisted(() => ({
  pathname: '/admin/maintenance',
}))

vi.mock('next/navigation', () => ({
  usePathname: () => mocks.pathname,
}))

describe('AdminNavigation', () => {
  beforeEach(() => {
    mocks.pathname = '/admin/maintenance'
  })

  it('positions the shared indicator under the active section', () => {
    render(<AdminNavigation />)

    const navigation = screen.getByRole('navigation', { name: 'simpleUi.admin.sections' })
    const track = navigation.querySelector('.workspace-section-navigation-track')

    expect(navigation).toHaveClass('workspace-section-navigation')
    expect(track).toHaveStyle('--section-count: 5')
    expect(track).toHaveStyle('--section-index: 3')
    expect(screen.getByRole('link', { name: 'simpleUi.admin.maintenance' })).toHaveAttribute('data-active', 'true')
  })

  it('maps the existing settings route to Material processing', () => {
    mocks.pathname = '/settings'
    render(<AdminNavigation />)

    expect(screen.getByRole('link', { name: 'simpleUi.admin.processing' })).toHaveAttribute('data-active', 'true')
  })
})
