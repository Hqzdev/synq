import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { getApiUrl } from '@/lib/config'
import type {
  AuthSession,
  AuthStatus,
  AuthUser,
  GoogleAuthConfig,
  GoogleLoginResult,
  LoginCredentials,
  RegistrationCredentials,
} from '@/lib/types/auth'

class AuthRequestError extends Error {
  constructor(
    readonly status: number,
    readonly code?: string,
  ) {
    super(`Authentication request failed with status ${status}`)
  }
}

interface AuthState {
  isAuthenticated: boolean
  user: AuthUser | null
  isLoading: boolean
  error: string | null
  lastAuthCheck: number | null
  isCheckingAuth: boolean
  hasHydrated: boolean
  authRequired: boolean | null
  registrationRequired: boolean
  setHasHydrated: (state: boolean) => void
  setUser: (user: AuthUser) => void
  checkAuthRequired: () => Promise<boolean>
  login: (credentials: LoginCredentials) => Promise<boolean>
  register: (credentials: RegistrationCredentials) => Promise<boolean>
  getGoogleConfig: () => Promise<GoogleAuthConfig | null>
  googleLogin: (
    credential: string,
    currentPassword?: string,
  ) => Promise<GoogleLoginResult>
  logout: () => Promise<void>
  checkAuth: () => Promise<boolean>
}

async function authRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const apiUrl = await getApiUrl()
  const response = await fetch(`${apiUrl}/api/auth${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'X-Open-Notebook-Client': 'web',
      ...init.headers,
    },
  })
  if (!response.ok) {
    let code: string | undefined
    try {
      const body = (await response.json()) as { code?: string }
      code = body.code
    } catch {
      code = undefined
    }
    throw new AuthRequestError(response.status, code)
  }
  if (response.status === 204) {
    return undefined as T
  }
  return response.json() as Promise<T>
}

function errorKey(error: unknown): string {
  if (error instanceof AuthRequestError) {
    if (error.status === 401) return 'auth.invalidCredentials'
    if (error.status === 409) return 'auth.accountExists'
    if (error.status === 400 || error.status === 422) return 'auth.invalidForm'
    if (error.status >= 500) return 'auth.serverError'
  }
  return 'auth.serverUnavailable'
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      user: null,
      isLoading: false,
      error: null,
      lastAuthCheck: null,
      isCheckingAuth: false,
      hasHydrated: false,
      authRequired: null,
      registrationRequired: false,

      setHasHydrated: (state) => set({ hasHydrated: state }),
      setUser: (user) => set({ user }),

      checkAuthRequired: async () => {
        try {
          const status = await authRequest<AuthStatus>('/status', {
            headers: { 'Cache-Control': 'no-store' },
          })
          set({
            authRequired: status.auth_enabled,
            registrationRequired: status.registration_required,
            error: null,
          })
          return status.auth_enabled
        } catch (error) {
          set({ authRequired: true, error: errorKey(error) })
          throw error
        }
      },

      login: async (credentials) => {
        set({ isLoading: true, error: null })
        try {
          const session = await authRequest<AuthSession>('/login', {
            method: 'POST',
            body: JSON.stringify(credentials),
          })
          set({
            isAuthenticated: true,
            user: session.user,
            isLoading: false,
            lastAuthCheck: Date.now(),
            error: null,
          })
          return true
        } catch (error) {
          set({
            isAuthenticated: false,
            user: null,
            isLoading: false,
            error: errorKey(error),
            lastAuthCheck: null,
          })
          return false
        }
      },

      register: async (credentials) => {
        set({ isLoading: true, error: null })
        try {
          const session = await authRequest<AuthSession>('/register', {
            method: 'POST',
            body: JSON.stringify(credentials),
          })
          set({
            isAuthenticated: true,
            user: session.user,
            isLoading: false,
            lastAuthCheck: Date.now(),
            registrationRequired: false,
            error: null,
          })
          return true
        } catch (error) {
          set({ isLoading: false, error: errorKey(error), lastAuthCheck: null })
          return false
        }
      },

      getGoogleConfig: async () => {
        try {
          return await authRequest<GoogleAuthConfig>('/google/config', {
            headers: { 'Cache-Control': 'no-store' },
          })
        } catch {
          return null
        }
      },

      googleLogin: async (credential, currentPassword) => {
        set({ isLoading: true })
        try {
          const session = await authRequest<AuthSession>('/google', {
            method: 'POST',
            body: JSON.stringify({
              credential,
              ...(currentPassword
                ? { current_password: currentPassword }
                : {}),
            }),
          })
          set({
            isAuthenticated: true,
            user: session.user,
            isLoading: false,
            lastAuthCheck: Date.now(),
            registrationRequired: false,
            error: null,
          })
          return { status: 'success' }
        } catch (error) {
          set({ isLoading: false })
          if (
            error instanceof AuthRequestError &&
            error.status === 428 &&
            error.code === 'google_link_password_required'
          ) {
            return { status: 'password_required' }
          }
          return { status: 'error', error: errorKey(error) }
        }
      },

      logout: async () => {
        try {
          await authRequest<void>('/logout', { method: 'POST' })
        } finally {
          set({
            isAuthenticated: false,
            user: null,
            error: null,
            lastAuthCheck: null,
          })
        }
      },

      checkAuth: async () => {
        const { lastAuthCheck, isCheckingAuth, isAuthenticated } = get()
        if (isCheckingAuth) return isAuthenticated
        const now = Date.now()
        if (isAuthenticated && lastAuthCheck && now - lastAuthCheck < 30000) {
          return true
        }
        set({ isCheckingAuth: true })
        try {
          const user = await authRequest<AuthUser>('/me')
          set({
            isAuthenticated: true,
            user,
            lastAuthCheck: now,
            isCheckingAuth: false,
          })
          return true
        } catch {
          set({
            isAuthenticated: false,
            user: null,
            lastAuthCheck: null,
            isCheckingAuth: false,
          })
          return false
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => state?.setHasHydrated(true),
    },
  ),
)
