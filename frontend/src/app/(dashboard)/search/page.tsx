'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'

import { AppShell } from '@/components/layout/AppShell'
import { PageHeader } from '@/components/layout/PageHeader'
import { StreamingResponse } from '@/components/search/StreamingResponse'
import { SaveToNotebooksDialog } from '@/components/search/SaveToNotebooksDialog'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { AlertCircle, ChevronDown, Save, Search } from '@/components/icons'
import { useAsk } from '@/lib/hooks/use-ask'
import { useModalManager } from '@/lib/hooks/use-modal-manager'
import { useModelDefaults } from '@/lib/hooks/use-models'
import { useSearch } from '@/lib/hooks/use-search'
import { useTranslation } from '@/lib/hooks/use-translation'
import { useAuthStore } from '@/lib/stores/auth-store'

export default function SearchPage() {
  const { t } = useTranslation()
  const searchParams = useSearchParams()
  const urlQuery = searchParams?.get('q') || ''
  const urlMode = searchParams?.get('mode') === 'search' ? 'search' : 'ask'
  const user = useAuthStore((state) => state.user)
  const [question, setQuestion] = useState(urlMode === 'ask' ? urlQuery : '')
  const [passageQuery, setPassageQuery] = useState(urlMode === 'search' ? urlQuery : '')
  const [findOpen, setFindOpen] = useState(urlMode === 'search')
  const [searchMaterials, setSearchMaterials] = useState(true)
  const [searchNotes, setSearchNotes] = useState(true)
  const [saveOpen, setSaveOpen] = useState(false)
  const triggeredQuery = useRef('')
  const ask = useAsk()
  const search = useSearch()
  const { data: defaults, isLoading: defaultsLoading } = useModelDefaults()
  const { openModal } = useModalManager()
  const ready = Boolean(defaults?.default_chat_model)

  const handleAsk = useCallback(() => {
    const defaultModel = defaults?.default_chat_model
    if (!question.trim() || !defaultModel) return
    ask.sendAsk(question.trim(), {
      strategy: defaultModel,
      answer: defaultModel,
      finalAnswer: defaultModel,
    })
  }, [ask, defaults?.default_chat_model, question])

  const handleSearch = useCallback(() => {
    if (!passageQuery.trim()) return
    search.mutate({
      query: passageQuery.trim(),
      type: defaults?.default_embedding_model ? 'vector' : 'text',
      limit: 100,
      search_sources: searchMaterials,
      search_notes: searchNotes,
      minimum_score: 0.2,
    })
  }, [defaults?.default_embedding_model, passageQuery, search, searchMaterials, searchNotes])

  useEffect(() => {
    if (!urlQuery || triggeredQuery.current === `${urlMode}:${urlQuery}`) return
    if (urlMode === 'ask') {
      if (defaultsLoading || !defaults?.default_chat_model) return
      setQuestion(urlQuery)
      ask.sendAsk(urlQuery, {
        strategy: defaults.default_chat_model,
        answer: defaults.default_chat_model,
        finalAnswer: defaults.default_chat_model,
      })
    } else {
      setFindOpen(true)
      setPassageQuery(urlQuery)
      search.mutate({
        query: urlQuery,
        type: defaults?.default_embedding_model ? 'vector' : 'text',
        limit: 100,
        search_sources: true,
        search_notes: true,
        minimum_score: 0.2,
      })
    }
    triggeredQuery.current = `${urlMode}:${urlQuery}`
  }, [ask, defaults, defaultsLoading, search, urlMode, urlQuery])

  return (
    <AppShell>
      <div className="flex-1 overflow-y-auto">
        <div className="workspace-content workspace-content-reading">
          <PageHeader
            title={t('simpleUi.ask.title')}
            description={t('simpleUi.ask.description')}
          />

          <section className="mt-8 rounded-[8px] border border-border/80 bg-card p-4 sm:p-5">
            <div className="space-y-4">
              <Label htmlFor="question" className="sr-only">{t('simpleUi.ask.title')}</Label>
              <Textarea
                id="question"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                onKeyDown={(event) => {
                  if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
                    event.preventDefault()
                    handleAsk()
                  }
                }}
                placeholder={t('simpleUi.ask.placeholder')}
                rows={4}
                disabled={ask.isStreaming}
                className="resize-none text-base"
              />

              {!ready && !defaultsLoading ? (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <span>{t(user?.role === 'owner' ? 'simpleUi.ask.notReadyOwner' : 'simpleUi.ask.notReadyMember')}</span>
                    {user?.role === 'owner' && (
                      <Button asChild size="sm" variant="outline">
                        <Link href="/admin/ai">{t('simpleUi.ask.setup')}</Link>
                      </Button>
                    )}
                  </AlertDescription>
                </Alert>
              ) : null}

              <div className="flex flex-col gap-2 sm:flex-row">
                <Button
                  variant="brand"
                  onClick={handleAsk}
                  disabled={!ready || !question.trim() || ask.isStreaming}
                  className="flex-1"
                >
                  {ask.isStreaming && <LoadingSpinner size="sm" className="mr-2" />}
                  {ask.isStreaming ? t('simpleUi.ask.working') : t('simpleUi.ask.submit')}
                </Button>
                {ask.finalAnswer && (
                  <Button variant="outline" onClick={() => setSaveOpen(true)} className="gap-2">
                    <Save className="h-4 w-4" />
                    {t('simpleUi.ask.save')}
                  </Button>
                )}
              </div>

              <StreamingResponse isStreaming={ask.isStreaming} strategy={ask.strategy} answers={ask.answers} finalAnswer={ask.finalAnswer} />

              {ask.finalAnswer && (
                <SaveToNotebooksDialog open={saveOpen} onOpenChange={setSaveOpen} question={question} answer={ask.finalAnswer} />
              )}
            </div>
          </section>

          <Collapsible open={findOpen} onOpenChange={setFindOpen} className="mt-8">
            <div className="border-y border-border/80">
              <CollapsibleTrigger className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left">
                <span>
                  <span className="block font-semibold">{t('simpleUi.ask.findPassage')}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">{t('simpleUi.ask.findPassageDescription')}</span>
                </span>
                <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="space-y-4 border-t border-border px-5 py-5">
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Input
                      value={passageQuery}
                      onChange={(event) => setPassageQuery(event.target.value)}
                      onKeyDown={(event) => event.key === 'Enter' && handleSearch()}
                      placeholder={t('simpleUi.ask.searchPlaceholder')}
                    />
                    <Button onClick={handleSearch} disabled={!passageQuery.trim() || search.isPending} className="gap-2">
                      {search.isPending ? <LoadingSpinner size="sm" /> : <Search className="h-4 w-4" />}
                      {t('simpleUi.ask.search')}
                    </Button>
                  </div>

                  <div className="flex flex-wrap items-center gap-4" aria-label={t('simpleUi.ask.where')}>
                    <span className="text-sm font-medium">{t('simpleUi.ask.where')}</span>
                    <Label className="flex cursor-pointer items-center gap-2 font-normal">
                      <Checkbox checked={searchMaterials} onCheckedChange={(value) => setSearchMaterials(Boolean(value))} />
                      {t('simpleUi.ask.materials')}
                    </Label>
                    <Label className="flex cursor-pointer items-center gap-2 font-normal">
                      <Checkbox checked={searchNotes} onCheckedChange={(value) => setSearchNotes(Boolean(value))} />
                      {t('simpleUi.ask.notes')}
                    </Label>
                  </div>

                  {search.data && (
                    <div className="space-y-3">
                      <h2 className="text-sm font-medium">{t('simpleUi.ask.results', { count: search.data.total_count })}</h2>
                      {search.data.results.length === 0 ? (
                        <p className="rounded-[8px] bg-muted px-4 py-6 text-center text-sm text-muted-foreground">{t('simpleUi.ask.noResults')}</p>
                      ) : (
                        search.data.results.map((result, index) => {
                          if (!result.parent_id) return null
                          const [type, id] = result.parent_id.split(':')
                          const modalType = type === 'source_insight' ? 'insight' : type as 'source' | 'note' | 'insight'
                          return (
                            <Card key={`${result.parent_id}-${index}`} className="motion-enter">
                              <CardHeader className="pb-3">
                                <CardTitle className="text-base">
                                  <button onClick={() => openModal(modalType, id)} className="text-left hover:text-brand-violet">
                                    {result.title}
                                  </button>
                                </CardTitle>
                              </CardHeader>
                              {result.matches?.length ? (
                                <CardContent>
                                  <details>
                                    <summary className="cursor-pointer text-sm text-muted-foreground">{t('simpleUi.ask.matches', { count: result.matches.length })}</summary>
                                    <div className="mt-3 space-y-2 border-l border-border pl-4 text-sm">
                                      {result.matches.map((match, matchIndex) => <p key={matchIndex}>{match}</p>)}
                                    </div>
                                  </details>
                                </CardContent>
                              ) : null}
                            </Card>
                          )
                        })
                      )}
                    </div>
                  )}
                </div>
              </CollapsibleContent>
            </div>
          </Collapsible>
        </div>
      </div>
    </AppShell>
  )
}
