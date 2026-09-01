'use client'

import { useAuth } from '@/lib/hooks/use-auth'
import { useVersionCheck } from '@/lib/hooks/use-version-check'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ModalProvider } from '@/components/providers/ModalProvider'
import { CreateDialogsProvider } from '@/lib/hooks/use-create-dialogs'
import { CommandPalette } from '@/components/common/CommandPalette'
import { DashboardLoadingScreen } from '@/components/layout/DashboardLoadingScreen'
import { ApplicationProviders } from '@/components/providers/ApplicationProviders'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { isAuthenticated, isLoading } = useAuth()
  const router = useRouter()
  const [hasCheckedAuth, setHasCheckedAuth] = useState(false)

  useVersionCheck()

  useEffect(() => {
    // Mark that we've completed the initial auth check
    if (!isLoading) {
      setHasCheckedAuth(true)

      if (!isAuthenticated) {
        const currentPath = window.location.pathname + window.location.search
        sessionStorage.setItem('redirectAfterLogin', currentPath)
        router.push('/login')
      }
    }
  }, [isAuthenticated, isLoading, router])

  if (isLoading || !hasCheckedAuth) {
    return <DashboardLoadingScreen />
  }

  if (!isAuthenticated) {
    return null
  }

  return <ApplicationProviders guardConnection><CreateDialogsProvider>{children}<ModalProvider /><CommandPalette /></CreateDialogsProvider></ApplicationProviders>
}
