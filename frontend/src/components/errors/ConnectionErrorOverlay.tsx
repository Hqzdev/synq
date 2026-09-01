'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { Server, ChevronDown, ExternalLink } from '@/components/icons'
import { ConnectionError } from '@/lib/types/config'
import { useTranslation } from '@/lib/hooks/use-translation'

interface ConnectionErrorOverlayProps {
  error: ConnectionError
  onRetry: () => void
}

export function ConnectionErrorOverlay({
  error,
  onRetry,
}: ConnectionErrorOverlayProps) {
  const { t } = useTranslation()
  const [showDetails, setShowDetails] = useState(false)
  return (
    <div
      className="fixed inset-0 bg-background z-50 flex items-center justify-center p-4"
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    >
      <Card className="max-w-xl w-full p-8 space-y-6">
        <div className="flex items-center gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-[12px] bg-brand-soft text-brand-violet">
            <Server className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-2xl font-semibold" id="error-title">{t('simpleUi.error.connectionTitle')}</h1>
            <p className="mt-1 text-muted-foreground">{t('simpleUi.error.connectionDescription')}</p>
          </div>
        </div>

        <Collapsible open={showDetails} onOpenChange={setShowDetails}>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" className="w-full justify-between">
                <span>{t('simpleUi.error.details')}</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    showDetails ? 'rotate-180' : ''
                  }`}
                />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-4">
              <div className="space-y-3 rounded-[8px] bg-muted p-4 text-sm">
                <a href="https://github.com/lfnovo/open-notebook" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
                  {t('connectionErrors.docLink')}
                  <ExternalLink className="h-4 w-4" />
                </a>
                {error.details && <div className="space-y-2 font-mono text-xs">
                {error.details.attemptedUrl && (
                  <div>
                    <strong>{t('connectionErrors.attemptedUrl')}:</strong> {error.details.attemptedUrl}
                  </div>
                )}
                {error.details.message && (
                  <div>
                    <strong>{t('connectionErrors.message')}:</strong> {error.details.message}
                  </div>
                )}
                {error.details.technicalMessage && (
                  <div>
                    <strong>{t('connectionErrors.technicalDetails')}:</strong>{' '}
                    {error.details.technicalMessage}
                  </div>
                )}
                {error.details.stack && (
                  <div>
                    <strong>{t('connectionErrors.stackTrace')}:</strong>
                    <pre className="mt-2 overflow-x-auto text-xs">
                      {error.details.stack}
                    </pre>
                  </div>
                )}
                </div>}
              </div>
            </CollapsibleContent>
          </Collapsible>

        <div className="pt-4 border-t">
          <Button onClick={onRetry} variant="brand" className="w-full" size="lg">
            {t('simpleUi.error.retry')}
          </Button>
        </div>
      </Card>
    </div>
  )
}
