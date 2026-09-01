'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useTranslation } from '@/lib/hooks/use-translation'
import { useInitializePassword } from '@/lib/hooks/use-profile'

const initialPasswordSchema = z.object({
  new_password: z.string().min(10, 'profile.passwordRequirements').max(128, 'profile.passwordRequirements'),
  confirm_password: z.string().min(1, 'profile.passwordMismatch'),
}).refine((data) => data.new_password === data.confirm_password, {
  message: 'profile.passwordMismatch',
  path: ['confirm_password'],
})

type InitialPasswordFormData = z.infer<typeof initialPasswordSchema>

export function InitialPasswordForm() {
  const { t } = useTranslation()
  const initializePassword = useInitializePassword()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<InitialPasswordFormData>({
    resolver: zodResolver(initialPasswordSchema),
    defaultValues: { new_password: '', confirm_password: '' },
  })

  const onSubmit = async (data: InitialPasswordFormData) => {
    await initializePassword.mutateAsync({ new_password: data.new_password })
    reset()
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="password-initial-new">{t('profile.newPassword')}</Label>
          <Input id="password-initial-new" type="password" autoComplete="new-password" {...register('new_password')} />
          <p className="text-sm text-muted-foreground">{t('profile.passwordRequirements')}</p>
          {errors.new_password ? <p className="text-sm text-destructive">{t(errors.new_password.message || 'profile.passwordRequirements')}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="password-initial-confirm">{t('profile.confirmPassword')}</Label>
          <Input id="password-initial-confirm" type="password" autoComplete="new-password" {...register('confirm_password')} />
          {errors.confirm_password ? <p className="text-sm text-destructive">{t(errors.confirm_password.message || 'profile.passwordMismatch')}</p> : null}
        </div>
      </div>
      <div className="flex justify-end border-t pt-4">
        <Button type="submit" disabled={!isDirty || initializePassword.isPending}>
          {initializePassword.isPending ? t('profile.settingPassword') : t('profile.setPassword')}
        </Button>
      </div>
    </form>
  )
}
