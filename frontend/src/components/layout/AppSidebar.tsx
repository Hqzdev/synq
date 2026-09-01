'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { TFunction } from 'i18next'

import { BrandMark } from '@/components/brand/BrandLogo'
import {
  Book,
  ChevronLeft,
  FileText,
  type LucideIcon,
  ListChecks,
  Menu,
  Mic,
  Search,
  Settings,
} from '@/components/icons'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useTranslation } from '@/lib/hooks/use-translation'
import { useAuthStore } from '@/lib/stores/auth-store'
import { useSidebarStore } from '@/lib/stores/sidebar-store'
import { cn } from '@/lib/utils'

interface NavigationItem {
  name: string
  href: string
  icon: LucideIcon
}

const getPrimaryNavigation = (t: TFunction): NavigationItem[] => [
  { name: t('simpleUi.navigation.materials'), href: '/sources', icon: FileText },
  { name: t('simpleUi.navigation.notebooks'), href: '/notebooks', icon: Book },
  { name: t('navigation.ask'), href: '/search', icon: Search },
  { name: t('navigation.podcasts'), href: '/podcasts', icon: Mic },
  { name: t('aiActivity.title'), href: '/ai-activity', icon: ListChecks },
]

interface AppSidebarProps {
  mobileOpen?: boolean
  onMobileClose?: () => void
}

export function AppSidebar({ mobileOpen = false, onMobileClose = () => undefined }: AppSidebarProps) {
  const { t } = useTranslation()
  const pathname = usePathname()
  const { isCollapsed, toggleCollapse } = useSidebarStore()
  const user = useAuthStore((state) => state.user)
  const primaryNavigation = getPrimaryNavigation(t)
  const profileName = user?.name || t('profile.title')
  const profileInitial = profileName.trim().charAt(0).toUpperCase() || 'S'
  const profileActive = pathname?.startsWith('/profile') || false
  const settingsActive = pathname?.startsWith('/settings') || pathname?.startsWith('/admin') || pathname?.startsWith('/advanced') || false

  const renderNavigationLink = (
    item: NavigationItem,
    isActive: boolean
  ) => {
    const content = (
      <span
        className={cn(
          'synq-sidebar-row',
          isCollapsed && 'synq-sidebar-row-collapsed',
          isActive && 'is-active'
        )}
      >
        <item.icon className="size-[19px] shrink-0" />
        {!isCollapsed ? <span>{item.name}</span> : null}
      </span>
    )

    if (!isCollapsed) {
      return (
        <Link key={item.href} href={item.href} aria-current={isActive ? 'page' : undefined}>
          {content}
        </Link>
      )
    }

    return (
      <Tooltip key={item.href}>
        <TooltipTrigger asChild>
          <Link href={item.href} aria-label={item.name} aria-current={isActive ? 'page' : undefined}>
            {content}
          </Link>
        </TooltipTrigger>
        <TooltipContent side="right">{item.name}</TooltipContent>
      </Tooltip>
    )
  }

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          'app-sidebar app-sidebar-mobile flex h-full flex-col border-r transition-[width] duration-200',
          isCollapsed ? 'w-16' : 'w-[266px]'
        )}
        data-open={mobileOpen}
      >
        <div className={cn('synq-sidebar-brand group', isCollapsed && 'justify-center px-2')}>
          {isCollapsed ? (
            <div className="relative flex w-full items-center justify-center">
              <BrandMark className="size-7 transition-opacity group-hover:opacity-0" />
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleCollapse}
                className="absolute opacity-0 transition-opacity group-hover:opacity-100"
                aria-label={t('navigation.nav')}
              >
                <Menu className="size-4" />
              </Button>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3">
                <BrandMark className="size-7" />
                <span className="text-[18px] font-[760] leading-none tracking-[-0.075em]">
                  {t('common.appName')}
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleCollapse}
                className="synq-sidebar-collapse opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                data-testid="sidebar-toggle"
                aria-label={t('navigation.nav')}
              >
                <ChevronLeft className="size-4" />
              </Button>
            </>
          )}
        </div>

        <nav className="synq-sidebar-scroll flex-1 overflow-y-auto" onClick={onMobileClose} aria-label={t('navigation.nav')}>
          <div className="synq-sidebar-primary">
            {primaryNavigation.map((item) => renderNavigationLink(item, pathname?.startsWith(item.href) || false))}
          </div>

          <div className="synq-sidebar-divider" />

          {renderNavigationLink(
            { name: t('navigation.settings'), href: '/settings', icon: Settings },
            settingsActive
          )}
        </nav>

        <div className={cn('synq-sidebar-profile', isCollapsed && 'px-2')}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Link
                href="/profile"
                aria-label={t('profile.title')}
                aria-current={profileActive ? 'page' : undefined}
                className={cn('synq-sidebar-profile-link', isCollapsed && 'justify-center px-0', profileActive && 'is-active')}
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-[6px] bg-brand-soft text-xs font-semibold text-brand-violet">
                  {profileInitial}
                </span>
                {!isCollapsed ? (
                  <span className="min-w-0 text-left">
                    <span className="block truncate text-[13px] font-medium">{profileName}</span>
                    <span className="block text-[11px] text-muted-foreground">{t('profile.title')}</span>
                  </span>
                ) : null}
              </Link>
            </TooltipTrigger>
            {isCollapsed ? <TooltipContent side="right">{t('profile.title')}</TooltipContent> : null}
          </Tooltip>
        </div>
      </aside>
    </TooltipProvider>
  )
}
