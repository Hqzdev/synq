import { useMutation } from '@tanstack/react-query'

import { profileApi } from '@/lib/api/profile'
import { useAuthStore } from '@/lib/stores/auth-store'
import { useToast } from '@/lib/hooks/use-toast'
import { useTranslation } from '@/lib/hooks/use-translation'
import { getApiErrorMessage } from '@/lib/utils/error-handler'

export function useUpdateProfile() {
  const { toast } = useToast()
  const { t } = useTranslation()

  return useMutation({
    mutationFn: profileApi.update,
    retry: false,
    onSuccess: (user) => {
      useAuthStore.getState().setUser(user)
      toast({
        title: t('common.success'),
        description: t('profile.accountUpdated'),
      })
    },
    onError: (error: unknown) => {
      toast({
        title: t('common.error'),
        description: getApiErrorMessage(error, (key) => t(key), 'common.error'),
        variant: 'destructive',
      })
    },
  })
}

export function useUpdatePassword() {
  const { toast } = useToast()
  const { t } = useTranslation()

  return useMutation({
    mutationFn: profileApi.updatePassword,
    retry: false,
    onSuccess: () => {
      toast({
        title: t('common.success'),
        description: t('profile.passwordUpdated'),
      })
    },
    onError: (error: unknown) => {
      toast({
        title: t('common.error'),
        description: getApiErrorMessage(error, (key) => t(key), 'common.error'),
        variant: 'destructive',
      })
    },
  })
}

export function useInitializePassword() {
  const { toast } = useToast()
  const { t } = useTranslation()

  return useMutation({
    mutationFn: profileApi.initializePassword,
    retry: false,
    onSuccess: (user) => {
      useAuthStore.getState().setUser(user)
      toast({
        title: t('common.success'),
        description: t('profile.passwordInitialized'),
      })
    },
    onError: (error: unknown) => {
      toast({
        title: t('common.error'),
        description: getApiErrorMessage(error, (key) => t(key), 'common.error'),
        variant: 'destructive',
      })
    },
  })
}
