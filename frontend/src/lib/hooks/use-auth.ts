'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

import { useAuthStore } from '@/lib/stores/auth-store'
import type { LoginCredentials, RegistrationCredentials } from '@/lib/types/auth'

export function useAuth() {
  const router = useRouter()
  const {
    authRequired,
    checkAuth,
    checkAuthRequired,
    error,
    hasHydrated,
    isAuthenticated,
    isCheckingAuth,
    isLoading,
    login: storeLogin,
    googleLogin: storeGoogleLogin,
    logout: storeLogout,
    register: storeRegister,
    user,
  } = useAuthStore()

  useEffect(() => {
    if (!hasHydrated) return
    if (authRequired === null) {
      void checkAuthRequired().then(() => checkAuth()).catch(() => undefined)
      return
    }
    if (authRequired) void checkAuth()
  }, [authRequired, checkAuth, checkAuthRequired, hasHydrated])

  const continueToWorkspace = () => {
    const redirectPath = sessionStorage.getItem('redirectAfterLogin')
    if (redirectPath) sessionStorage.removeItem('redirectAfterLogin')
    router.push(redirectPath || '/notebooks')
  }

  const login = async (credentials: LoginCredentials) => {
    const success = await storeLogin(credentials)
    if (success) continueToWorkspace()
    return success
  }

  const register = async (credentials: RegistrationCredentials) => {
    const success = await storeRegister(credentials)
    if (success) continueToWorkspace()
    return success
  }

  const googleLogin = async (credential: string, currentPassword?: string) => {
    const result = await storeGoogleLogin(credential, currentPassword)
    if (result.status === 'success') continueToWorkspace()
    return result
  }

  const logout = async () => {
    await storeLogout()
    router.push('/login')
  }

  return {
    isAuthenticated,
    isLoading:
      isLoading ||
      isCheckingAuth ||
      !hasHydrated ||
      authRequired === null ||
      (authRequired === false && !isAuthenticated),
    error,
    user,
    login,
    googleLogin,
    register,
    logout,
  }
}
