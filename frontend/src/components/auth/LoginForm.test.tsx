import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { LoginForm } from './LoginForm'

const { checkAuthRequired, login, replace } = vi.hoisted(() => ({
  checkAuthRequired: vi.fn(),
  login: vi.fn(),
  replace: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace }),
}))

vi.mock('@/components/auth/AuthShell', () => ({
  AuthShell: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}))

vi.mock('@/components/auth/GoogleAuthPanel', () => ({
  GoogleAuthPanel: () => null,
}))

vi.mock('@/lib/config', () => ({
  getConfig: () => new Promise(() => undefined),
}))

vi.mock('@/lib/hooks/use-auth', () => ({
  useAuth: () => ({ error: null, isLoading: false, login }),
}))

vi.mock('@/lib/hooks/use-translation', () => ({
  useTranslation: () => ({ language: 'en', t: (key: string) => key }),
}))

vi.mock('@/lib/stores/auth-store', () => ({
  useAuthStore: () => ({
    authRequired: true,
    checkAuthRequired,
    hasHydrated: true,
  }),
}))

describe('LoginForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    login.mockResolvedValue(true)
  })

  it('keeps the loading state active after a successful login until navigation unmounts the form', async () => {
    render(<LoginForm />)

    const email = await screen.findByLabelText('auth.emailLabel')
    const password = screen.getByLabelText('auth.passwordLabel')
    fireEvent.change(email, { target: { value: 'user@example.com' } })
    fireEvent.change(password, { target: { value: 'secret' } })
    fireEvent.click(screen.getByRole('button', { name: 'auth.signIn' }))

    await waitFor(() => expect(login).toHaveBeenCalledWith({
      email: 'user@example.com',
      password: 'secret',
    }))

    const submit = screen.getByRole('button', { name: 'auth.signingIn' })
    expect(submit).toBeDisabled()
    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument()
  })
})
