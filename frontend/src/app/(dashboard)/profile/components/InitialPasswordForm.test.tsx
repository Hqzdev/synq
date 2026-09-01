import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useInitializePassword } from '@/lib/hooks/use-profile'
import { InitialPasswordForm } from './InitialPasswordForm'

vi.mock('@/lib/hooks/use-profile', () => ({
  useInitializePassword: vi.fn(),
}))

const mutateAsync = vi.fn()

describe('InitialPasswordForm', () => {
  beforeEach(() => {
    mutateAsync.mockReset()
    mutateAsync.mockResolvedValue(undefined)
    vi.mocked(useInitializePassword).mockReturnValue({
      mutateAsync,
      isPending: false,
    } as unknown as ReturnType<typeof useInitializePassword>)
  })

  it('sets the first local password without asking for the old password', async () => {
    render(<InitialPasswordForm />)

    expect(screen.queryByLabelText('profile.currentPassword')).toBeNull()
    fireEvent.change(screen.getByLabelText('profile.newPassword'), {
      target: { value: 'new-secure-password' },
    })
    fireEvent.change(screen.getByLabelText('profile.confirmPassword'), {
      target: { value: 'new-secure-password' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'profile.setPassword' }))

    await waitFor(() => {
      expect(mutateAsync).toHaveBeenCalledWith({
        new_password: 'new-secure-password',
      })
    })
  })
})
