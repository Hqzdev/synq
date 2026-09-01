import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { PasswordForm } from './PasswordForm'
import { useUpdatePassword } from '@/lib/hooks/use-profile'

vi.mock('@/lib/hooks/use-profile', () => ({
  useUpdatePassword: vi.fn(),
}))

const mutateAsync = vi.fn()

describe('PasswordForm', () => {
  beforeEach(() => {
    mutateAsync.mockReset()
    vi.mocked(useUpdatePassword).mockReturnValue({
      mutateAsync,
      isPending: false,
    } as unknown as ReturnType<typeof useUpdatePassword>)
  })

  it('rejects mismatched passwords before submission', async () => {
    render(<PasswordForm />)

    fireEvent.change(screen.getByLabelText('profile.currentPassword'), {
      target: { value: 'current-password' },
    })
    fireEvent.change(screen.getByLabelText('profile.newPassword'), {
      target: { value: 'new-password-one' },
    })
    fireEvent.change(screen.getByLabelText('profile.confirmPassword'), {
      target: { value: 'new-password-two' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'profile.changePassword' }))

    expect(await screen.findByText('profile.passwordMismatch')).toBeDefined()
    expect(mutateAsync).not.toHaveBeenCalled()
  })
})
