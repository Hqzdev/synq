'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useTranslation } from '@/lib/hooks/use-translation'
import { useUpdatePassword } from '@/lib/hooks/use-profile'

const passwordSchema = z.object({
  current_password: z.string().min(1, 'profile.currentPasswordRequired'),
  new_password: z.string().min(10, 'profile.passwordRequirements').max(128, 'profile.passwordRequirements'),
  confirm_password: z.string().min(1, 'profile.passwordMismatch'),
}).refine((data) => data.new_password !== data.current_password, {
  message: 'profile.passwordUnchanged',
  path: ['new_password'],
}).refine((data) => data.new_password === data.confirm_password, {
  message: 'profile.passwordMismatch',
  path: ['confirm_password'],
})

type PasswordFormData = z.infer<typeof passwordSchema>

export function PasswordForm() {
  const { t } = useTranslation()
  const updatePassword = useUpdatePassword()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      current_password: '',
      new_password: '',
      confirm_password: '',
    },
  })

  const onSubmit = async (data: PasswordFormData) => {
    await updatePassword.mutateAsync({
      current_password: data.current_password,
      new_password: data.new_password,
    })
    reset()
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
      <div className="space-y-2">
        <Label htmlFor="password-current">{t('profile.currentPassword')}</Label>
        <Input id="password-current" type="password" autoComplete="current-password" {...register('current_password')} />
        {errors.current_password ? <p className="text-sm text-destructive">{t(errors.current_password.message || 'profile.currentPasswordRequired')}</p> : null}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="password-new">{t('profile.newPassword')}</Label>
          <Input id="password-new" type="password" autoComplete="new-password" {...register('new_password')} />
          <p className="text-sm text-muted-foreground">{t('profile.passwordRequirements')}</p>
          {errors.new_password ? <p className="text-sm text-destructive">{t(errors.new_password.message || 'profile.passwordRequirements')}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="password-confirm">{t('profile.confirmPassword')}</Label>
          <Input id="password-confirm" type="password" autoComplete="new-password" {...register('confirm_password')} />
          {errors.confirm_password ? <p className="text-sm text-destructive">{t(errors.confirm_password.message || 'profile.passwordMismatch')}</p> : null}
        </div>
      </div>

      <div className="flex justify-end border-t pt-4">
        <Button type="submit" disabled={!isDirty || updatePassword.isPending}>
          {updatePassword.isPending ? t('profile.changingPassword') : t('profile.changePassword')}
        </Button>
      </div>
    </form>
  )
}
