import { render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useAuthStore } from '@/lib/stores/auth-store'
import { GoogleAuthPanel } from './GoogleAuthPanel'

describe('GoogleAuthPanel', () => {
  beforeEach(() => {
    useAuthStore.setState({
      getGoogleConfig: vi.fn(async () => ({ enabled: true })),
    })
  })

  it('shows the custom Google redirect action when configured', async () => {
    render(<GoogleAuthPanel />)

    expect(
      await screen.findByRole('button', { name: 'auth.continueWithGoogle' }),
    ).toBeInTheDocument()
  })

  it('stays hidden when Google sign-in is disabled', async () => {
    useAuthStore.setState({
      getGoogleConfig: vi.fn(async () => ({ enabled: false })),
    })

    render(<GoogleAuthPanel />)

    await waitFor(() => {
      expect(
        screen.queryByRole('button', { name: 'auth.continueWithGoogle' }),
      ).toBeNull()
    })
  })
})
