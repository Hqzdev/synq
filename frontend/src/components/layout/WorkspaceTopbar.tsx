'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { ThemeToggle } from '@/components/common/ThemeToggle'
import { Bell, ChevronDown, CircleHelp, Menu, Plus, Search } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useCreateDialogs } from '@/lib/hooks/use-create-dialogs'
import { useTranslation } from '@/lib/hooks/use-translation'

interface WorkspaceTopbarProps {
  onOpenNavigation: () => void
  startContent?: React.ReactNode
}

export function WorkspaceTopbar({ onOpenNavigation, startContent }: WorkspaceTopbarProps) {
  const { t } = useTranslation()
  const pathname = usePathname()
  const { openSourceDialog, openNotebookDialog, openPodcastDialog } = useCreateDialogs()
  const section = pathname.startsWith('/notebooks')
    ? t('simpleUi.navigation.notebooks')
    : pathname.startsWith('/search')
      ? t('simpleUi.navigation.ask')
      : pathname.startsWith('/podcasts')
        ? t('navigation.podcasts')
        : pathname.startsWith('/sources')
          ? t('simpleUi.navigation.materials')
          : pathname.startsWith('/admin')
            ? t('simpleUi.admin.title')
            : t('profile.title')
  const openCommandPalette = () => window.dispatchEvent(new Event('synq:command-palette'))

  return (
    <header className="workspace-topbar">
      <div className="workspace-topbar-start">
        <Button variant="ghost" size="icon" className="md:hidden" onClick={onOpenNavigation} aria-label={t('navigation.nav')}>
          <Menu className="size-[18px]" />
        </Button>
        {startContent ?? <span className="truncate text-[15px] font-semibold tracking-[-0.015em]">{section}</span>}
      </div>
      <button type="button" className="workspace-search" onClick={openCommandPalette}>
        <Search className="size-4" />
        <span>{t('common.search')}</span>
        <kbd>⌘ K</kbd>
      </button>
      <div className="workspace-topbar-actions">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="sm" className="workspace-add-button">
              <Plus className="size-4" />
              <span className="hidden sm:inline">{t('common.add')}</span>
              <ChevronDown className="hidden size-3.5 sm:block" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuItem onSelect={() => openSourceDialog()}>{t('simpleUi.navigation.addMaterial')}</DropdownMenuItem>
            <DropdownMenuItem onSelect={openNotebookDialog}>{t('simpleUi.navigation.createNotebook')}</DropdownMenuItem>
            <DropdownMenuItem onSelect={openPodcastDialog}>{t('common.newPodcast')}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button asChild variant="ghost" size="icon" className="hidden lg:inline-flex" aria-label={t('simpleUi.materials.docs')}>
          <Link href="/docs"><CircleHelp className="size-[18px]" /></Link>
        </Button>
        <span className="workspace-notification-icon hidden lg:grid" aria-hidden="true">
          <Bell className="size-[18px]" />
        </span>
        <div className="workspace-theme-toggle"><ThemeToggle iconOnly /></div>
      </div>
    </header>
  )
}
