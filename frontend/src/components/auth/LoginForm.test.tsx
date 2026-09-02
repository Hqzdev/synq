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
  GoogleAuthPanel: ({ onRedirectStart }: { onRedirectStart?: () => void }) => <button type="button" onClick={onRedirectStart}>start-google</button>,
}))

vi.mock('@/components/auth/GitHubAuthPanel', () => ({
  GitHubAuthPanel: ({ onRedirectStart }: { onRedirectStart?: () => void }) => <button type="button" onClick={onRedirectStart}>start-github</button>,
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

  it('keeps the email while moving between the email and password steps', async () => {
    render(<LoginForm />)

    const email = await screen.findByLabelText('auth.emailLabel')
    fireEvent.change(email, { target: { value: 'user@example.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'auth.continueWithEmail' }))

    expect(screen.getByLabelText('auth.passwordLabel')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'user@example.com' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'user@example.com' }))

    expect(screen.getByLabelText('auth.emailLabel')).toHaveValue('user@example.com')
  })

  it('keeps the loading state active after a successful password submission until navigation unmounts the form', async () => {
    render(<LoginForm />)

    const email = await screen.findByLabelText('auth.emailLabel')
    fireEvent.change(email, { target: { value: 'user@example.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'auth.continueWithEmail' }))
    fireEvent.change(screen.getByLabelText('auth.passwordLabel'), { target: { value: 'secret' } })
    fireEvent.click(screen.getByRole('button', { name: 'auth.signIn' }))

    await waitFor(() => expect(login).toHaveBeenCalledWith({
      email: 'user@example.com',
      password: 'secret',
    }))

    const submit = screen.getByRole('button', { name: 'auth.signingIn' })
    expect(submit).toBeDisabled()
    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument()
  })

  it('shows a loading state on the email action when a social redirect starts', async () => {
    render(<LoginForm />)

    fireEvent.click(await screen.findByRole('button', { name: 'start-google' }))

    expect(screen.getByRole('button', { name: 'auth.redirectingToProvider' })).toBeDisabled()
    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument()
  })
})
