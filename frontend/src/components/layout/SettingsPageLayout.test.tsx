import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { SettingsPageLayout } from './SettingsPageLayout'

vi.mock('@/components/layout/AppShell', () => ({
  AppShell: ({ children }: { children: React.ReactNode }) => <main>{children}</main>,
}))

vi.mock('@/components/admin/AdminNavigation', () => ({
  AdminNavigation: () => <nav aria-label="Settings sections" />,
}))

describe('SettingsPageLayout', () => {
  it('uses one navigation, header, and body structure for every settings page', () => {
    render(
      <SettingsPageLayout title="AI connection" description="Configure providers">
        <div>Settings content</div>
      </SettingsPageLayout>
    )

    expect(screen.getByRole('navigation', { name: 'Settings sections' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'AI connection' })).toBeInTheDocument()
    expect(screen.getByText('Configure providers')).toBeInTheDocument()
    expect(screen.getByText('Settings content').parentElement).toHaveClass('settings-page-body')
  })
})
