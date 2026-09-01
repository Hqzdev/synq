'use client'

import { ErrorBoundary } from '@/components/common/ErrorBoundary'
import { ConnectionGuard } from '@/components/common/ConnectionGuard'
import { Toaster } from '@/components/ui/sonner'
import { I18nProvider } from './I18nProvider'
import { QueryProvider } from './QueryProvider'
import { ThemeProvider } from './ThemeProvider'

export function ApplicationProviders({ children, guardConnection = false }: { children: React.ReactNode; guardConnection?: boolean }) {
  const content = guardConnection ? <ConnectionGuard>{children}<Toaster /></ConnectionGuard> : <>{children}<Toaster /></>
  return <ErrorBoundary><ThemeProvider><QueryProvider><I18nProvider>{content}</I18nProvider></QueryProvider></ThemeProvider></ErrorBoundary>
}
