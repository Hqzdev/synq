import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { AppSidebar } from './AppSidebar'
import { useSidebarStore } from '@/lib/stores/sidebar-store'

vi.mock('@/components/ui/tooltip', () => ({
  TooltipProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  Tooltip: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  TooltipTrigger: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  TooltipContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}))

describe('AppSidebar', () => {
  it('renders correctly when expanded', () => {
    render(<AppSidebar />)

    expect(screen.getByText('common.appName')).toBeDefined()
    expect(screen.getByRole('link', { name: 'simpleUi.navigation.materials' })).toHaveAttribute('href', '/sources')
    expect(screen.getByRole('link', { name: 'simpleUi.navigation.notebooks' })).toHaveAttribute('href', '/notebooks')
    expect(screen.getByRole('link', { name: 'navigation.ask' })).toHaveAttribute('href', '/search')
    expect(screen.getByRole('link', { name: 'navigation.podcasts' })).toHaveAttribute('href', '/podcasts')
    expect(screen.getByRole('link', { name: 'navigation.settings' })).toHaveAttribute('href', '/settings')
    expect(screen.queryByText('navigation.sources')).toBeNull()
    expect(screen.queryByText('sources.allSources')).toBeNull()
    expect(screen.queryByText('simpleUi.materials.documents')).toBeNull()
    expect(screen.queryByText('simpleUi.materials.webPages')).toBeNull()
    expect(screen.queryByText('simpleUi.materials.notes')).toBeNull()
    expect(screen.queryByText('simpleUi.materials.audio')).toBeNull()
    expect(screen.getByRole('link', { name: 'profile.title' })).toHaveAttribute('href', '/profile')
  })

  it('toggles collapse state when clicking handle', () => {
    const toggleCollapse = vi.fn()
    vi.mocked(useSidebarStore).mockReturnValue({
      isCollapsed: false,
      toggleCollapse,
      setCollapsed: vi.fn(),
    })

    render(<AppSidebar />)

    fireEvent.click(screen.getByTestId('sidebar-toggle'))

    expect(toggleCollapse).toHaveBeenCalled()
  })

  it('shows collapsed view when isCollapsed is true', () => {
    vi.mocked(useSidebarStore).mockReturnValue({
      isCollapsed: true,
      toggleCollapse: vi.fn(),
      setCollapsed: vi.fn(),
    })

    render(<AppSidebar />)

    expect(screen.queryByText('common.appName')).toBeNull()
  })
})
