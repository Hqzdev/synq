import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { RegistrationPanel } from './RegistrationPanel'

const register = vi.fn()

vi.mock('@/components/auth/AuthShell', () => ({
  AuthShell: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}))

vi.mock('@/components/auth/GoogleAuthPanel', () => ({
  GoogleAuthPanel: () => null,
}))

vi.mock('@/components/auth/GitHubAuthPanel', () => ({
  GitHubAuthPanel: () => null,
}))

vi.mock('@/lib/hooks/use-auth', () => ({
  useAuth: () => ({ error: null, isLoading: false, register }),
}))

vi.mock('@/lib/hooks/use-translation', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))

describe('RegistrationPanel', () => {
  beforeEach(() => {
    register.mockReset()
    register.mockResolvedValue(true)
  })

  it('shows every email registration field immediately', () => {
    render(<RegistrationPanel />)

    expect(screen.getByLabelText('auth.nameLabel')).toBeInTheDocument()
    expect(screen.getByLabelText('auth.emailLabel')).toBeInTheDocument()
    expect(screen.getByLabelText('auth.passwordLabel')).toBeInTheDocument()
    expect(screen.getByLabelText('auth.confirmPasswordLabel')).toBeInTheDocument()
  })

  it('shows a mismatch error without submitting the registration', async () => {
    render(<RegistrationPanel />)

    fireEvent.change(screen.getByLabelText('auth.nameLabel'), { target: { value: 'Ada Lovelace' } })
    fireEvent.change(screen.getByLabelText('auth.emailLabel'), { target: { value: 'ada@example.com' } })
    fireEvent.change(screen.getByLabelText('auth.passwordLabel'), { target: { value: 'correct-password' } })
    fireEvent.change(screen.getByLabelText('auth.confirmPasswordLabel'), { target: { value: 'different-password' } })
    fireEvent.click(screen.getByRole('button', { name: 'auth.createAccount' }))

    expect(await screen.findByText('auth.passwordMismatch')).toBeInTheDocument()
    expect(register).not.toHaveBeenCalled()
  })

  it('submits valid registration credentials', async () => {
    render(<RegistrationPanel />)

    fireEvent.change(screen.getByLabelText('auth.nameLabel'), { target: { value: 'Ada Lovelace' } })
    fireEvent.change(screen.getByLabelText('auth.emailLabel'), { target: { value: 'ada@example.com' } })
    fireEvent.change(screen.getByLabelText('auth.passwordLabel'), { target: { value: 'correct-password' } })
    fireEvent.change(screen.getByLabelText('auth.confirmPasswordLabel'), { target: { value: 'correct-password' } })
    fireEvent.click(screen.getByRole('button', { name: 'auth.createAccount' }))

    await waitFor(() => expect(register).toHaveBeenCalledWith({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'correct-password',
    }))
  })
})
