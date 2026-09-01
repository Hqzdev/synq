import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ProfileDetailsForm } from './ProfileDetailsForm'
import { useUpdateProfile } from '@/lib/hooks/use-profile'

vi.mock('@/lib/hooks/use-profile', () => ({
  useUpdateProfile: vi.fn(),
}))

const mutateAsync = vi.fn()

describe('ProfileDetailsForm', () => {
  beforeEach(() => {
    mutateAsync.mockReset()
    vi.mocked(useUpdateProfile).mockReturnValue({
      mutateAsync,
      isPending: false,
    } as unknown as ReturnType<typeof useUpdateProfile>)
  })

  it('requires the current password when the email changes', async () => {
    render(
      <ProfileDetailsForm
        user={{ id: 'auth_user:one', name: 'Ada Lovelace', email: 'ada@example.com', role: 'owner', has_password: true }}
      />,
    )

    fireEvent.change(screen.getByLabelText('profile.email'), {
      target: { value: 'new@example.com' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'common.saveChanges' }))

    expect(await screen.findByText('profile.currentPasswordRequired')).toBeDefined()
    expect(mutateAsync).not.toHaveBeenCalled()
  })

  it('submits normalized profile changes', async () => {
    mutateAsync.mockResolvedValue({
      id: 'auth_user:one',
      name: 'Ada Byron',
      email: 'ada@example.com',
      role: 'owner',
      has_password: true,
    })
    render(
      <ProfileDetailsForm
        user={{ id: 'auth_user:one', name: 'Ada Lovelace', email: 'ada@example.com', role: 'owner', has_password: true }}
      />,
    )

    fireEvent.change(screen.getByLabelText('profile.name'), {
      target: { value: 'Ada Byron' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'common.saveChanges' }))

    await waitFor(() => {
      expect(mutateAsync).toHaveBeenCalledWith({
        name: 'Ada Byron',
        email: 'ada@example.com',
        current_password: undefined,
      })
    })
  })

  it('locks email for a Google-only account', () => {
    render(
      <ProfileDetailsForm
        user={{ id: 'auth_user:one', name: 'Ada Lovelace', email: 'ada@example.com', role: 'owner', has_password: false }}
      />,
    )

    expect(screen.getByLabelText('profile.email')).toBeDisabled()
    expect(screen.getByText('profile.emailLockedUntilPassword')).toBeDefined()
  })
})
