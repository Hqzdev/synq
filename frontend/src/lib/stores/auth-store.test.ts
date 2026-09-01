import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useAuthStore } from './auth-store'

vi.mock('@/lib/config', () => ({
  getApiUrl: vi.fn(async () => ''),
}))

const user = {
  id: 'auth_user:test',
  name: 'Test User',
  email: 'test@example.com',
  role: 'owner',
  has_password: true,
}

describe('auth store cookie sessions', () => {
  beforeEach(() => {
    localStorage.clear()
    useAuthStore.setState({
      isAuthenticated: false,
      user: null,
      isLoading: false,
      error: null,
      lastAuthCheck: null,
      isCheckingAuth: false,
      authRequired: true,
      registrationRequired: false,
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('logs in with credentials enabled without persisting the token', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        token: 'secret-session-token',
        token_type: 'bearer',
        expires_at: '2026-09-30T00:00:00Z',
        user,
      }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const success = await useAuthStore.getState().login({
      email: 'test@example.com',
      password: 'secure-password',
    })

    const request = fetchMock.mock.calls[0][1] as RequestInit
    const stored = JSON.parse(localStorage.getItem('auth-storage') || '{}')
    expect(success).toBe(true)
    expect(request.credentials).toBe('include')
    expect(request.headers).toMatchObject({
      'X-Open-Notebook-Client': 'web',
    })
    expect(stored.state.token).toBeUndefined()
    expect(stored.state.user).toEqual(user)
  })

  it('restores authentication from the cookie-backed me endpoint', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => user,
    })
    vi.stubGlobal('fetch', fetchMock)

    const authenticated = await useAuthStore.getState().checkAuth()

    const request = fetchMock.mock.calls[0][1] as RequestInit
    expect(authenticated).toBe(true)
    expect(fetchMock.mock.calls[0][0]).toBe('/api/auth/me')
    expect(request.credentials).toBe('include')
    expect(request.headers).not.toHaveProperty('Authorization')
  })

  it('returns the password confirmation state for safe Google linking', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 428,
      json: async () => ({ code: 'google_link_password_required' }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const result = await useAuthStore.getState().googleLogin('credential')

    expect(result).toEqual({ status: 'password_required' })
    expect(useAuthStore.getState().isLoading).toBe(false)
  })
})
