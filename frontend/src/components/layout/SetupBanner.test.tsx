import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SetupBanner } from './SetupBanner'

const mockUseCredentials = vi.fn()
const mockUseCredentialStatus = vi.fn()

vi.mock('@/lib/hooks/use-credentials', () => ({
  useCredentials: () => mockUseCredentials(),
  useCredentialStatus: () => mockUseCredentialStatus(),
  useEnvStatus: () => ({ data: {} }),
}))

vi.mock('@/lib/stores/auth-store', () => ({
  useAuthStore: (selector: (state: { user: { role: string } }) => unknown) => selector({
    user: { role: 'owner' },
  }),
}))

vi.mock('@/components/settings/QuickSetupDialog', () => ({
  QuickSetupDialog: () => null,
}))

describe('SetupBanner', () => {
  beforeEach(() => {
    mockUseCredentials.mockReturnValue({ data: [], isLoading: false })
    mockUseCredentialStatus.mockReturnValue({
      data: { configured: {}, source: {}, encryption_configured: true },
      isLoading: false,
    })
  })

  it('does not request setup when a stored credential exists', () => {
    mockUseCredentials.mockReturnValue({
      data: [{ id: 'credential:1', provider: 'openai' }],
      isLoading: false,
    })
    render(<SetupBanner />)
    expect(screen.queryByText('simpleUi.ask.notReadyOwner')).not.toBeInTheDocument()
  })

  it('requests setup when no provider is configured', () => {
    render(<SetupBanner />)
    expect(screen.getByText('simpleUi.ask.notReadyOwner')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'simpleUi.ask.setup' }).parentElement).toHaveClass('sm:justify-between')
  })

  it('does not flash the setup request while credentials load', () => {
    mockUseCredentials.mockReturnValue({ data: undefined, isLoading: true })
    render(<SetupBanner />)
    expect(screen.queryByText('simpleUi.ask.notReadyOwner')).not.toBeInTheDocument()
  })
})
