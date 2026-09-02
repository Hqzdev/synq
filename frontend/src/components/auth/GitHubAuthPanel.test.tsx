import { render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useAuthStore } from '@/lib/stores/auth-store'
import { GitHubAuthPanel } from './GitHubAuthPanel'

describe('GitHubAuthPanel', () => {
  beforeEach(() => {
    useAuthStore.setState({
      getGitHubConfig: vi.fn(async () => ({ enabled: true })),
    })
  })

  it('shows the GitHub sign-in action when configured', async () => {
    render(<GitHubAuthPanel />)

    expect(
      await screen.findByRole('button', { name: 'auth.continueWithGitHub' }),
    ).toBeInTheDocument()
  })

  it('stays hidden when GitHub sign-in is disabled', async () => {
    useAuthStore.setState({
      getGitHubConfig: vi.fn(async () => ({ enabled: false })),
    })

    render(<GitHubAuthPanel />)

    await waitFor(() => {
      expect(
        screen.queryByRole('button', { name: 'auth.continueWithGitHub' }),
      ).toBeNull()
    })
  })
})
