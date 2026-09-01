'use client'

import { useMemo } from 'react'
import { AlertTriangle } from '@/components/icons'
import Link from 'next/link'

import { AppShell } from '@/components/layout/AppShell'
import { PageHeader } from '@/components/layout/PageHeader'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { EpisodesTab } from '@/components/podcasts/EpisodesTab'
import { Button } from '@/components/ui/button'
import { useTranslation } from '@/lib/hooks/use-translation'
import { useEpisodeProfiles, useSpeakerProfiles } from '@/lib/hooks/use-podcasts'
import { needsModelSetup } from '@/lib/types/podcasts'
import { useAuthStore } from '@/lib/stores/auth-store'

export default function PodcastsPage() {
  const { t } = useTranslation()
  const user = useAuthStore((state) => state.user)

  const { episodeProfiles } = useEpisodeProfiles()
  const { speakerProfiles } = useSpeakerProfiles(episodeProfiles)

  const hasUnconfiguredProfiles = useMemo(() => {
    return episodeProfiles.some(needsModelSetup) || speakerProfiles.some(needsModelSetup)
  }, [episodeProfiles, speakerProfiles])

  return (
    <AppShell>
      <div className="flex-1 overflow-y-auto">
        <div className="workspace-content space-y-6">
          <PageHeader
            title={t('navigation.podcasts')}
            description={t('simpleUi.audio.description')}
          />

          {hasUnconfiguredProfiles ? (
            <Alert className="bg-muted text-foreground border">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>{t('simpleUi.audio.settings')}</AlertTitle>
              <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <span>{t(user?.role === 'owner' ? 'simpleUi.audio.noFormatsOwner' : 'simpleUi.audio.noFormatsMember')}</span>
                {user?.role === 'owner' && (
                  <Button asChild size="sm" variant="outline">
                    <Link href="/admin/templates">{t('simpleUi.admin.templates')}</Link>
                  </Button>
                )}
              </AlertDescription>
            </Alert>
          ) : null}

          <EpisodesTab />
        </div>
      </div>
    </AppShell>
  )
}
