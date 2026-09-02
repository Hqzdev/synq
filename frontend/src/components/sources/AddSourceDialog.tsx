'use client'

import { useState, useRef, useEffect, useMemo, useCallback } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { LoaderIcon, CheckCircleIcon, XCircleIcon } from '@/components/icons'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { SourceTypeStep, parseAndValidateUrls } from './steps/SourceTypeStep'
import { NotebooksStep } from './steps/NotebooksStep'
import { useNotebooks } from '@/lib/hooks/use-notebooks'
import { useTransformations } from '@/lib/hooks/use-transformations'
import { useCreateSource } from '@/lib/hooks/use-sources'
import { useSettings } from '@/lib/hooks/use-settings'
import { CreateSourceRequest } from '@/lib/types/api'
import { useTranslation } from '@/lib/hooks/use-translation'

const MAX_BATCH_SIZE = 50

const createSourceSchema = z.object({
  type: z.enum(['link', 'upload', 'text']),
  title: z.string().optional(),
  url: z.string().optional(),
  content: z.string().optional(),
  file: z.any().optional(),
  notebooks: z.array(z.string()).optional(),
  transformations: z.array(z.string()).optional(),
  embed: z.boolean(),
  async_processing: z.boolean(),
}).refine((data) => {
  if (data.type === 'link') {
    return !!data.url && data.url.trim() !== ''
  }
  if (data.type === 'text') {
    return !!data.content && data.content.trim() !== ''
  }
  if (data.type === 'upload') {
    if (data.file instanceof FileList) {
      return data.file.length > 0
    }
    return !!data.file
  }
  return true
}, {
  message: 'Please provide the required content for the selected source type',
  path: ['type'],
}).refine((data) => {
  // Make title mandatory for text sources
  if (data.type === 'text') {
    return !!data.title && data.title.trim() !== ''
  }
  return true
}, {
  message: 'Title is required for text sources',
  path: ['title'],
})

type CreateSourceFormData = z.infer<typeof createSourceSchema>

interface AddSourceDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultNotebookId?: string
  droppedFiles?: File[]
}

interface ProcessingState {
  message: string
  progress?: number
}

interface BatchProgress {
  total: number
  completed: number
  failed: number
  currentItem?: string
}

export function AddSourceDialog({ 
  open, 
  onOpenChange, 
  defaultNotebookId,
  droppedFiles = [],
}: AddSourceDialogProps) {
  const { t } = useTranslation()

  const [processing, setProcessing] = useState(false)
  const [processingStatus, setProcessingStatus] = useState<ProcessingState | null>(null)
  const [selectedNotebooks, setSelectedNotebooks] = useState<string[]>(
    defaultNotebookId ? [defaultNotebookId] : []
  )
  const [selectedTransformations, setSelectedTransformations] = useState<string[]>([])

  // Batch-specific state
  const [urlValidationErrors, setUrlValidationErrors] = useState<{ url: string; line: number }[]>([])
  const [batchProgress, setBatchProgress] = useState<BatchProgress | null>(null)

  // Cleanup timeouts to prevent memory leaks
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const processedDroppedFilesRef = useRef<File[] | null>(null)

  // API hooks
  const createSource = useCreateSource()
  const { data: notebooks = [], isLoading: notebooksLoading } = useNotebooks()
  const { data: transformations = [], isLoading: transformationsLoading } = useTransformations()
  const { data: settings, isLoading: settingsLoading } = useSettings()

  // Form setup
  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
    reset,
  } = useForm<CreateSourceFormData>({
    resolver: zodResolver(createSourceSchema),
    defaultValues: {
      notebooks: defaultNotebookId ? [defaultNotebookId] : [],
      embed: settings?.default_embedding_option === 'always' || settings?.default_embedding_option === 'ask',
      async_processing: true,
      transformations: [],
    },
  })

  // Initialize form values when settings and transformations are loaded
  useEffect(() => {
    if (settings && transformations.length > 0) {
      const defaultTransformations = transformations
        .filter(t => t.apply_default)
        .map(t => t.id)

      setSelectedTransformations(defaultTransformations)

      // Reset form with proper embed value based on settings
      const embedValue = settings.default_embedding_option === 'always' ||
                         (settings.default_embedding_option === 'ask')

      reset({
        notebooks: defaultNotebookId ? [defaultNotebookId] : [],
        embed: embedValue,
        async_processing: true,
        transformations: [],
      })
    }
  }, [settings, transformations, defaultNotebookId, reset])

  // Cleanup effect
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  const selectedType = watch('type')
  const watchedUrl = watch('url')
  const watchedContent = watch('content')
  const watchedFile = watch('file')
  const watchedTitle = watch('title')

  // Batch mode detection
  const { isBatchMode, itemCount, parsedUrls, parsedFiles } = useMemo(() => {
    let urlCount = 0
    let fileCount = 0
    let parsedUrls: string[] = []
    let parsedFiles: File[] = []

    if (selectedType === 'link' && watchedUrl) {
      const { valid } = parseAndValidateUrls(watchedUrl)
      parsedUrls = valid
      urlCount = valid.length
    }

    if (selectedType === 'upload' && watchedFile) {
      const fileList = watchedFile as FileList
      if (fileList?.length) {
        parsedFiles = Array.from(fileList)
        fileCount = parsedFiles.length
      }
    }

    const isBatchMode = urlCount > 1 || fileCount > 1
    const itemCount = selectedType === 'link' ? urlCount : fileCount

    return { isBatchMode, itemCount, parsedUrls, parsedFiles }
  }, [selectedType, watchedUrl, watchedFile])

  // Check for batch size limit
  const isOverLimit = itemCount > MAX_BATCH_SIZE

  const isFormValid = (): boolean => {
    if (!selectedType || isOverLimit || urlValidationErrors.length > 0) return false
    if (selectedType === 'link') return isBatchMode ? parsedUrls.length > 0 : !!watchedUrl?.trim()
    if (selectedType === 'text') return !!watchedContent?.trim() && !!watchedTitle?.trim()
    if (selectedType === 'upload') {
      if (watchedFile instanceof FileList) return watchedFile.length > 0 && watchedFile.length <= MAX_BATCH_SIZE
      return !!watchedFile
    }
    return true
  }

  // Clear URL validation errors when user edits
  const handleClearUrlErrors = () => {
    setUrlValidationErrors([])
  }

  const handleNotebookToggle = (notebookId: string) => {
    const updated = selectedNotebooks.includes(notebookId)
      ? selectedNotebooks.filter(id => id !== notebookId)
      : [...selectedNotebooks, notebookId]
    setSelectedNotebooks(updated)
  }

  // Single source submission
  const submitSingleSource = async (data: CreateSourceFormData): Promise<void> => {
    const createRequest: CreateSourceRequest = {
      type: data.type,
      notebooks: selectedNotebooks,
      url: data.type === 'link' ? data.url : undefined,
      content: data.type === 'text' ? data.content : undefined,
      title: data.title,
      transformations: selectedTransformations,
      embed: data.embed,
      delete_source: false,
      async_processing: true,
    }

    if (data.type === 'upload' && data.file) {
      const file = data.file instanceof FileList ? data.file[0] : data.file
      const requestWithFile = createRequest as CreateSourceRequest & { file?: File }
      requestWithFile.file = file
    }

    await createSource.mutateAsync(createRequest)
  }

  // Batch submission
  const submitBatch = async (data: CreateSourceFormData): Promise<{ success: number; failed: number }> => {
    const results = { success: 0, failed: 0 }
    const items: { type: 'url' | 'file'; value: string | File }[] = []

    // Collect items to process
    if (data.type === 'link' && parsedUrls.length > 0) {
      parsedUrls.forEach(url => items.push({ type: 'url', value: url }))
    } else if (data.type === 'upload' && parsedFiles.length > 0) {
      parsedFiles.forEach(file => items.push({ type: 'file', value: file }))
    }

    setBatchProgress({
      total: items.length,
      completed: 0,
      failed: 0,
    })

    // Process each item sequentially
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      const itemLabel = item.type === 'url'
        ? (item.value as string).substring(0, 50) + '...'
        : (item.value as File).name

      setBatchProgress(prev => prev ? {
        ...prev,
        currentItem: itemLabel,
      } : null)

      try {
        const createRequest: CreateSourceRequest = {
          type: item.type === 'url' ? 'link' : 'upload',
          notebooks: selectedNotebooks,
          url: item.type === 'url' ? item.value as string : undefined,
          transformations: selectedTransformations,
          embed: data.embed,
          delete_source: false,
          async_processing: true,
        }

        if (item.type === 'file') {
          const requestWithFile = createRequest as CreateSourceRequest & { file?: File }
          requestWithFile.file = item.value as File
        }

        await createSource.mutateAsync(createRequest)
        results.success++
      } catch (error) {
        console.error(`Error creating source for ${itemLabel}:`, error)
        results.failed++
      }

      setBatchProgress(prev => prev ? {
        ...prev,
        completed: results.success,
        failed: results.failed,
      } : null)
    }

    return results
  }

  // Form submission
  const onSubmit = async (data: CreateSourceFormData) => {
    if (data.type === 'link' && data.url) {
      const { invalid } = parseAndValidateUrls(data.url)
      if (invalid.length > 0) {
        setUrlValidationErrors(invalid)
        return
      }
    }

    try {
      setProcessing(true)

      if (isBatchMode) {
        // Batch submission
        setProcessingStatus({ message: t('sources.processingFiles') })
        const results = await submitBatch(data)

        // Show summary toast
        if (results.failed === 0) {
          toast.success(t('sources.batchSuccess', { count: results.success }))
        } else if (results.success === 0) {
          toast.error(t('sources.batchFailed', { count: results.failed }))
        } else {
          toast.warning(t('sources.batchPartial', { success: results.success.toString(), failed: results.failed.toString() }))
        }

        handleClose()
      } else {
        // Single source submission
        setProcessingStatus({ message: t('sources.submittingSource') })
        await submitSingleSource(data)
        handleClose()
      }
    } catch (error) {
      console.error('Error creating source:', error)
      setProcessingStatus({
        message: t('common.error'),
      })
      timeoutRef.current = setTimeout(() => {
        setProcessing(false)
        setProcessingStatus(null)
        setBatchProgress(null)
      }, 3000)
    }
  }

  const handleClose = useCallback(() => {
    // Clear any pending timeouts
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }

    reset()
    setProcessing(false)
    setProcessingStatus(null)
    setSelectedNotebooks(defaultNotebookId ? [defaultNotebookId] : [])
    setUrlValidationErrors([])
    setBatchProgress(null)

    // Reset to default transformations
    if (transformations.length > 0) {
      const defaultTransformations = transformations
        .filter(t => t.apply_default)
        .map(t => t.id)
      setSelectedTransformations(defaultTransformations)
    } else {
      setSelectedTransformations([])
    }

    onOpenChange(false)
  }, [defaultNotebookId, onOpenChange, reset, transformations])

  const submitDroppedFiles = useCallback(async (files: File[]) => {
    const defaultTransformations = transformations
      .filter((transformation) => transformation.apply_default)
      .map((transformation) => transformation.id)
    const embed = settings?.default_embedding_option === 'always' || settings?.default_embedding_option === 'ask'
    const results = { success: 0, failed: 0 }

    setProcessing(true)
    setProcessingStatus({ message: t('sources.processingFiles') })
    setBatchProgress({ total: files.length, completed: 0, failed: 0 })

    for (const file of files) {
      setBatchProgress((progress) => progress ? { ...progress, currentItem: file.name } : null)
      try {
        const request: CreateSourceRequest & { file: File } = {
          type: 'upload',
          notebooks: defaultNotebookId ? [defaultNotebookId] : [],
          transformations: defaultTransformations,
          embed,
          delete_source: false,
          async_processing: true,
          file,
        }
        await createSource.mutateAsync(request)
        results.success += 1
      } catch {
        results.failed += 1
      }
      setBatchProgress((progress) => progress ? {
        ...progress,
        completed: results.success,
        failed: results.failed,
      } : null)
    }

    if (results.failed === 0) {
      toast.success(t('sources.batchSuccess', { count: results.success }))
    } else if (results.success === 0) {
      toast.error(t('sources.batchFailed', { count: results.failed }))
    } else {
      toast.warning(t('sources.batchPartial', { success: results.success.toString(), failed: results.failed.toString() }))
    }

    handleClose()
  }, [createSource, defaultNotebookId, handleClose, settings, t, transformations])

  useEffect(() => {
    if (!open || droppedFiles.length === 0 || settingsLoading || transformationsLoading || processedDroppedFilesRef.current === droppedFiles) return

    processedDroppedFilesRef.current = droppedFiles
    if (droppedFiles.length > MAX_BATCH_SIZE) {
      toast.error(t('sources.maxFilesAllowed', { count: MAX_BATCH_SIZE }))
      handleClose()
      return
    }

    void submitDroppedFiles(droppedFiles)
  }, [droppedFiles, handleClose, open, settingsLoading, submitDroppedFiles, t, transformationsLoading])

  useEffect(() => {
    if (!open) processedDroppedFilesRef.current = null
  }, [open])

  // Processing view
  if (processing) {
    const progressPercent = batchProgress
      ? Math.round(((batchProgress.completed + batchProgress.failed) / batchProgress.total) * 100)
      : undefined

    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-[500px]" showCloseButton={true}>
          <DialogHeader>
            <DialogTitle>
              {batchProgress ? t('sources.processingFiles') : t('sources.statusProcessing')}
            </DialogTitle>
            <DialogDescription>
              {batchProgress
                ? t('sources.processingBatchSources', { count: batchProgress.total })
                : t('sources.processingSource')
              }
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="flex items-center gap-3">
              <LoaderIcon className="h-5 w-5 animate-spin text-primary" />
              <span className="text-sm text-muted-foreground">
                {processingStatus?.message || t('common.processing')}
              </span>
            </div>

            {/* Batch progress */}
            {batchProgress && (
              <>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1.5 text-foreground">
                      <CheckCircleIcon className="h-4 w-4" />
                      {batchProgress.completed} {t('common.completed')}
                    </span>
                    {batchProgress.failed > 0 && (
                      <span className="flex items-center gap-1.5 text-destructive">
                        <XCircleIcon className="h-4 w-4" />
                        {batchProgress.failed} {t('common.failed')}
                      </span>
                    )}
                  </div>
                   <span className="text-muted-foreground">
                    {batchProgress.completed + batchProgress.failed} / {batchProgress.total}
                  </span>
                </div>

                {batchProgress.currentItem && (
                  <p className="text-xs text-muted-foreground truncate">
                    {t('common.current')}: {batchProgress.currentItem}
                  </p>
                )}
              </>
            )}

            {/* Single source progress */}
            {!batchProgress && processingStatus?.progress && (
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full transition-all duration-300"
                  style={{ width: `${processingStatus.progress}%` }}
                />
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  const formValid = isFormValid()

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[700px] p-0">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle>{t('simpleUi.source.title')}</DialogTitle>
          <DialogDescription>{t('simpleUi.source.description')}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="min-w-0">
          <div className="space-y-5 px-6 py-5">
            <SourceTypeStep
              control={control as never}
              register={register as never}
              setValue={setValue as never}
              errors={errors as never}
              urlValidationErrors={urlValidationErrors}
              onClearUrlErrors={handleClearUrlErrors}
            />

            <details className="group rounded-[8px] border border-border bg-muted/30">
              <summary className="cursor-pointer list-none px-4 py-3">
                <span className="block text-sm font-medium">{t('simpleUi.source.organize')}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">{t('simpleUi.source.organizeDescription')}</span>
              </summary>
              <div className="border-t border-border px-4 py-4">
                <NotebooksStep
                  notebooks={notebooks}
                  selectedNotebooks={selectedNotebooks}
                  onToggleNotebook={handleNotebookToggle}
                  loading={notebooksLoading}
                />
              </div>
            </details>
          </div>

          {/* Navigation */}
          <div className="flex justify-between items-center px-6 py-4 border-t border-border">
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleClose}
            >
              {t('common.cancel')}
            </Button>

            <div className="flex gap-2">
              <Button
                type="submit"
                disabled={!formValid || createSource.isPending}
                className="min-w-[120px]"
              >
                {createSource.isPending ? t('common.adding') : t('simpleUi.source.submit')}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
