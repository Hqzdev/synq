'use client'

import { useTheme } from '@/lib/stores/theme-store'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Sun, Moon, Monitor } from '@/components/icons'
import { useTranslation } from '@/lib/hooks/use-translation'

interface ThemeToggleProps {
  iconOnly?: boolean
  presentation?: 'menu' | 'segmented'
}

export function ThemeToggle({
  iconOnly = false,
  presentation = 'menu',
}: ThemeToggleProps) {
  const { theme, setTheme } = useTheme()
  const { t } = useTranslation()

  if (presentation === 'segmented') {
    return (
      <div
        className="grid grid-cols-3 gap-1 rounded-[6px] border bg-muted/50 p-1"
        role="group"
        aria-label={t('common.theme')}
      >
        <Button
          type="button"
          variant="ghost"
          aria-pressed={theme === 'light'}
          className={theme === 'light' ? 'bg-card ring-1 ring-border hover:bg-card' : 'text-muted-foreground'}
          onClick={() => setTheme('light')}
        >
          <Sun className="h-4 w-4" />
          {t('common.light')}
        </Button>
        <Button
          type="button"
          variant="ghost"
          aria-pressed={theme === 'dark'}
          className={theme === 'dark' ? 'bg-card ring-1 ring-border hover:bg-card' : 'text-muted-foreground'}
          onClick={() => setTheme('dark')}
        >
          <Moon className="h-4 w-4" />
          {t('common.dark')}
        </Button>
        <Button
          type="button"
          variant="ghost"
          aria-pressed={theme === 'system'}
          className={theme === 'system' ? 'bg-card ring-1 ring-border hover:bg-card' : 'text-muted-foreground'}
          onClick={() => setTheme('system')}
        >
          <Monitor className="h-4 w-4" />
          {t('common.system')}
        </Button>
      </div>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          type="button"
          variant={iconOnly ? "ghost" : "outline"} 
          size={iconOnly ? "icon" : "default"} 
          className={iconOnly ? "h-8 w-full sidebar-menu-item" : "h-8 w-full justify-start gap-2 sidebar-menu-item max-md:justify-center max-md:px-2"}
        >
          <div className="relative h-[1.2rem] w-[1.2rem]">
            <Sun className="absolute inset-0 h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute inset-0 h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </div>
          {!iconOnly && <span className="max-md:hidden">{t('common.theme')}</span>}
          <span className="sr-only">{t('navigation.theme')}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem 
          onClick={() => setTheme('light')}
          className={theme === 'light' ? 'bg-accent' : ''}
        >
          <Sun className="mr-2 h-4 w-4" />
          <span>{t('common.light')}</span>
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={() => setTheme('dark')}
          className={theme === 'dark' ? 'bg-accent' : ''}
        >
          <Moon className="mr-2 h-4 w-4" />
          <span>{t('common.dark')}</span>
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={() => setTheme('system')}
          className={theme === 'system' ? 'bg-accent' : ''}
        >
          <Monitor className="mr-2 h-4 w-4" />
          <span>{t('common.system')}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
