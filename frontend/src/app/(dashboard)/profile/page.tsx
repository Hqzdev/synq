'use client'

import { AppShell } from '@/components/layout/AppShell'
import { ThemeToggle } from '@/components/common/ThemeToggle'
import { LanguageToggle } from '@/components/common/LanguageToggle'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/layout/PageHeader'
import { SettingsSection } from '@/components/layout/SettingsSection'
import { ArrowRight, LogOut } from '@/components/icons'
import Link from 'next/link'
import { useAuth } from '@/lib/hooks/use-auth'
import { useTranslation } from '@/lib/hooks/use-translation'
import { ProfileDetailsForm } from './components/ProfileDetailsForm'
import { PasswordForm } from './components/PasswordForm'
import { InitialPasswordForm } from './components/InitialPasswordForm'

export default function ProfilePage() {
  const { t } = useTranslation()
  const { user, logout, isLoading } = useAuth()

  return (
    <AppShell>
      <div className="flex-1 overflow-y-auto">
        <div className="workspace-content workspace-content-standard">
          <PageHeader
            title={t('profile.title')}
            description={t('profile.description')}
          />

          {isLoading ? (
            <div className="flex justify-center py-16">
              <LoadingSpinner size="lg" />
            </div>
          ) : user ? (
            <div className="pt-8">
              {user.id ? (
                <SettingsSection
                  title={t('profile.account')}
                  description={t('profile.accountDescription')}
                >
                  <ProfileDetailsForm user={user} />
                </SettingsSection>
              ) : (
                <SettingsSection
                  title={t('profile.account')}
                  description={t('profile.accountDescription')}
                >
                  <p className="rounded-[6px] border border-border/80 bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
                    {t('profile.unavailable')}
                  </p>
                </SettingsSection>
              )}

              <SettingsSection
                title={t('profile.appearance')}
                description={t('profile.appearanceDescription')}
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <ThemeToggle presentation="segmented" />
                  <LanguageToggle />
                </div>
              </SettingsSection>

              {user.role === 'owner' && (
                <SettingsSection
                  title={t('simpleUi.admin.profileTitle')}
                  description={t('simpleUi.admin.profileDescription')}
                >
                  <Button asChild variant="outline" className="gap-2">
                    <Link href="/admin">
                      {t('simpleUi.admin.open')}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </SettingsSection>
              )}

              {user.id && (
                <SettingsSection
                  title={t('profile.security')}
                  description={t(user.has_password ? 'profile.securityDescription' : 'profile.securitySetupDescription')}
                >
                  {user.has_password ? <PasswordForm /> : <InitialPasswordForm />}
                </SettingsSection>
              )}

              <SettingsSection
                title={t('profile.session')}
                description={t('profile.sessionDescription')}
              >
                <Button type="button" variant="outline" className="gap-2" onClick={() => void logout()}>
                  <LogOut className="h-4 w-4" />
                  {t('profile.signOut')}
                </Button>
              </SettingsSection>
            </div>
          ) : (
            <p className="py-12 text-sm text-muted-foreground">
              {t('profile.unavailable')}
            </p>
          )}
        </div>
      </div>
    </AppShell>
  )
}
