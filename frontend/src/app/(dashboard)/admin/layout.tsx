'use client'

import Link from 'next/link'

import { AppShell } from '@/components/layout/AppShell'
import { DashboardLoadingScreen } from '@/components/layout/DashboardLoadingScreen'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ShieldAlert } from '@/components/icons'
import { useAuthStore } from '@/lib/stores/auth-store'
import { useTranslation } from '@/lib/hooks/use-translation'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation()
  const user = useAuthStore((state) => state.user)
  const hasHydrated = useAuthStore((state) => state.hasHydrated)

  if (!hasHydrated || !user) {
    return <DashboardLoadingScreen />
  }

  if (user.role !== 'owner') {
    return (
      <AppShell>
        <div className="flex flex-1 items-center justify-center overflow-y-auto p-6">
          <Card className="w-full max-w-lg">
            <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
              <span className="flex size-12 items-center justify-center rounded-[12px] bg-brand-soft text-brand-violet">
                <ShieldAlert className="h-5 w-5" />
              </span>
              <div className="space-y-2">
                <h1 className="text-xl font-semibold">{t('simpleUi.admin.accessDenied')}</h1>
                <p className="text-sm text-muted-foreground">{t('simpleUi.admin.accessDeniedDescription')}</p>
              </div>
              <Button asChild variant="outline">
                <Link href="/profile">{t('simpleUi.admin.backToProfile')}</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </AppShell>
    )
  }

  return children
}
