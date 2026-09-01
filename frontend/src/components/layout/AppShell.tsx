'use client'

import { useState } from 'react'

import { AppSidebar } from './AppSidebar'
import { SetupBanner } from './SetupBanner'
import { WorkspaceTopbar } from './WorkspaceTopbar'
import { useTranslation } from '@/lib/hooks/use-translation'

interface AppShellProps {
  children: React.ReactNode
  topbarStart?: React.ReactNode
}

export function AppShell({ children, topbarStart }: AppShellProps) {
  const [navigationOpen, setNavigationOpen] = useState(false)
  const { t } = useTranslation()

  return (
    <div data-workspace-root className="workspace-canvas fixed inset-0 flex overflow-hidden">
      <AppSidebar mobileOpen={navigationOpen} onMobileClose={() => setNavigationOpen(false)} />
      {navigationOpen ? <button type="button" className="fixed inset-0 z-50 bg-black/35 md:hidden" aria-label={t('common.close')} onClick={() => setNavigationOpen(false)} /> : null}
      <main data-workspace className="workspace-main flex flex-col">
        <WorkspaceTopbar onOpenNavigation={() => setNavigationOpen(true)} startContent={topbarStart} />
        <SetupBanner />
        {children}
      </main>
    </div>
  )
}
