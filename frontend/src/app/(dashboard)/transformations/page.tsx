'use client'

import { useState, type CSSProperties } from 'react'
import { SettingsPageLayout } from '@/components/layout/SettingsPageLayout'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DefaultPromptEditor } from './components/DefaultPromptEditor'
import { TransformationsList } from './components/TransformationsList'
import { TransformationPlayground } from './components/TransformationPlayground'
import { useTransformations } from '@/lib/hooks/use-transformations'
import { Transformation } from '@/lib/types/transformations'
import { Wand2, Play, RefreshCw } from '@/components/icons'
import { useTranslation } from '@/lib/hooks/use-translation'
import { TemplatesTab } from '@/components/podcasts/TemplatesTab'

const workspaceTabs = ['transformations', 'playground', 'audio'] as const

export default function TransformationsPage() {
  const { t } = useTranslation()
  const [activeTab, setActiveTab] = useState('transformations')
  const [selectedTransformation, setSelectedTransformation] = useState<Transformation | undefined>()
  const { data: transformations, isLoading, refetch } = useTransformations()
  const activeTabIndex = workspaceTabs.indexOf(activeTab as typeof workspaceTabs[number])
  const tabIndicatorStyle = {
    '--section-count': workspaceTabs.length,
    '--section-index': Math.max(0, activeTabIndex),
  } as CSSProperties

  const handlePlayground = (transformation: Transformation) => {
    setSelectedTransformation(transformation)
    setActiveTab('playground')
  }

  return (
    <SettingsPageLayout
      title={t('simpleUi.admin.templates')}
      description={t('simpleUi.admin.templatesDescription')}
      actions={<Button variant="outline" size="icon" aria-label={t('common.refresh')} onClick={() => refetch()}><RefreshCw className="h-4 w-4" /></Button>}
    >
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <div className="space-y-2">
          <p className="workspace-kicker">{t('transformations.workspace')}</p>
          <TabsList aria-label={t('common.accessibility.transformationViews')} className="workspace-section-tabs w-full max-w-xl" style={tabIndicatorStyle}>
            <TabsTrigger value="transformations" className="flex items-center gap-2">
              <Wand2 className="h-4 w-4" />
              {t('transformations.title')}
            </TabsTrigger>
            <TabsTrigger value="playground" className="flex items-center gap-2">
              <Play className="h-4 w-4" />
              {t('transformations.playground')}
            </TabsTrigger>
            <TabsTrigger value="audio" className="flex items-center gap-2">
              <Wand2 className="h-4 w-4" />
              {t('simpleUi.audio.settings')}
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="transformations" className="space-y-6">
          <DefaultPromptEditor />
          <TransformationsList transformations={transformations} isLoading={isLoading} onPlayground={handlePlayground} />
        </TabsContent>

        <TabsContent value="playground">
          <TransformationPlayground transformations={transformations} selectedTransformation={selectedTransformation} />
        </TabsContent>

        <TabsContent value="audio">
          <TemplatesTab />
        </TabsContent>
      </Tabs>
    </SettingsPageLayout>
  )
}
