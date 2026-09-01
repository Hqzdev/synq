'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useTranslation } from '@/lib/hooks/use-translation'
import { useUpdateProfile } from '@/lib/hooks/use-profile'
import type { AuthUser } from '@/lib/types/auth'

const profileSchema = z.object({
  name: z.string().trim().min(2, 'profile.nameInvalid').max(80, 'profile.nameInvalid'),
  email: z.string().trim().email('profile.emailInvalid'),
  current_password: z.string().max(128).optional(),
})

type ProfileFormData = z.infer<typeof profileSchema>

interface ProfileDetailsFormProps {
  user: AuthUser
}

export function ProfileDetailsForm({ user }: ProfileDetailsFormProps) {
  const { t } = useTranslation()
  const updateProfile = useUpdateProfile()
  const {
    register,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { errors, isDirty },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name,
      email: user.email,
      current_password: '',
    },
  })

  useEffect(() => {
    reset({ name: user.name, email: user.email, current_password: '' })
  }, [reset, user.email, user.name])

  const emailChanged = watch('email').trim().toLowerCase() !== user.email

  const onSubmit = async (data: ProfileFormData) => {
    if (emailChanged && !data.current_password) {
      setError('current_password', { message: 'profile.currentPasswordRequired' })
      return
    }

    const updated = await updateProfile.mutateAsync({
      name: data.name,
      email: data.email,
      current_password: data.current_password || undefined,
    })
    reset({ name: updated.name, email: updated.email, current_password: '' })
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="profile-name">{t('profile.name')}</Label>
          <Input id="profile-name" autoComplete="name" {...register('name')} />
          {errors.name ? <p className="text-sm text-destructive">{t(errors.name.message || 'profile.nameInvalid')}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="profile-email">{t('profile.email')}</Label>
          <Input id="profile-email" type="email" autoComplete="email" disabled={!user.has_password} {...register('email')} />
          {!user.has_password ? <p className="text-sm text-muted-foreground">{t('profile.emailLockedUntilPassword')}</p> : null}
          {errors.email ? <p className="text-sm text-destructive">{t(errors.email.message || 'profile.emailInvalid')}</p> : null}
        </div>
      </div>

      {emailChanged ? (
        <div className="space-y-2">
          <Label htmlFor="profile-current-password">{t('profile.currentPassword')}</Label>
          <Input
            id="profile-current-password"
            type="password"
            autoComplete="current-password"
            {...register('current_password')}
          />
          <p className="text-sm text-muted-foreground">{t('profile.currentPasswordHint')}</p>
          {errors.current_password ? <p className="text-sm text-destructive">{t(errors.current_password.message || 'profile.currentPasswordRequired')}</p> : null}
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-4 border-t pt-4">
        <p className="text-sm text-muted-foreground">
          {t('profile.role')}: {user.role === 'owner' ? t('profile.owner') : t('profile.member')}
        </p>
        <Button type="submit" disabled={!isDirty || updateProfile.isPending}>
          {updateProfile.isPending ? t('common.saving') : t('common.saveChanges')}
        </Button>
      </div>
    </form>
  )
}
