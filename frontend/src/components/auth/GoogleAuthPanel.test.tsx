import { StrictMode } from 'react'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useAuthStore } from '@/lib/stores/auth-store'
import { GoogleAuthPanel } from './GoogleAuthPanel'

const googleLogin = vi.fn()
const initialize = vi.fn()
const renderButton = vi.fn()
const prompt = vi.fn()
const cancel = vi.fn()

describe('GoogleAuthPanel', () => {
  beforeEach(() => {
    googleLogin.mockReset()
    initialize.mockReset()
    renderButton.mockReset()
    prompt.mockReset()
    cancel.mockReset()
    window.google = {
      accounts: { id: { initialize, renderButton, prompt, cancel } },
    }
    useAuthStore.setState({
      googleLogin,
      isLoading: false,
      getGoogleConfig: vi.fn(async () => ({
        enabled: true,
        client_id: 'client-id',
        nonce: 'nonce',
      })),
    })
  })

  it('hides the panel when Google Login is disabled', async () => {
    useAuthStore.setState({
      getGoogleConfig: vi.fn(async () => ({
        enabled: false,
        client_id: null,
        nonce: null,
      })),
    })

    render(<GoogleAuthPanel mode="login" />)

    await act(async () => undefined)
    expect(screen.queryByLabelText('auth.googleButtonLabel')).toBeNull()
    expect(initialize).not.toHaveBeenCalled()
  })

  it('initializes the official button and One Tap once and cleans up', async () => {
    const view = render(<StrictMode><GoogleAuthPanel mode="login" /></StrictMode>)

    await waitFor(() => expect(initialize).toHaveBeenCalledTimes(1))
    expect(renderButton).toHaveBeenCalledWith(
      expect.any(HTMLElement),
      expect.objectContaining({ theme: 'outline', size: 'large', text: 'signin_with' }),
    )
    expect(prompt).toHaveBeenCalledTimes(1)

    view.unmount()
    expect(cancel).toHaveBeenCalledTimes(1)
  })

  it('keeps the credential in memory during password-confirmed linking', async () => {
    googleLogin
      .mockResolvedValueOnce({ status: 'password_required' })
      .mockResolvedValueOnce({ status: 'success' })
    render(<GoogleAuthPanel mode="register" />)
    await waitFor(() => expect(initialize).toHaveBeenCalledTimes(1))
    const configuration = initialize.mock.calls[0][0]

    await act(async () => {
      configuration.callback({ credential: 'memory-only-token' })
    })
    await screen.findByText('auth.googleLinkTitle')
    fireEvent.change(screen.getByLabelText('auth.passwordLabel'), {
      target: { value: 'current-password' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'auth.googleLinkSubmit' }))

    await waitFor(() => {
      expect(googleLogin).toHaveBeenNthCalledWith(1, 'memory-only-token', undefined)
      expect(googleLogin).toHaveBeenNthCalledWith(2, 'memory-only-token', 'current-password')
    })
  })
})
