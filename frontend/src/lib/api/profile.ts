import apiClient from './client'
import type { AuthUser } from '@/lib/types/auth'

export interface ProfileUpdatePayload {
  name: string
  email: string
  current_password?: string
}

export interface PasswordUpdatePayload {
  current_password: string
  new_password: string
}

export interface PasswordInitializePayload {
  new_password: string
}

export const profileApi = {
  update: async (data: ProfileUpdatePayload) => {
    const response = await apiClient.patch<AuthUser>('/auth/profile', data)
    return response.data
  },

  updatePassword: async (data: PasswordUpdatePayload) => {
    await apiClient.post('/auth/password', data)
  },

  initializePassword: async (data: PasswordInitializePayload) => {
    const response = await apiClient.post<AuthUser>('/auth/password/initialize', data)
    return response.data
  },
}
