import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { aiTasksApi } from '@/lib/api/ai-tasks'
import { QUERY_KEYS } from '@/lib/api/query-client'
import type { AiTaskFilters, SummaryCreateRequest } from '@/lib/types/api'

export function useAiTasks(filters?: AiTaskFilters) {
  return useQuery({
    queryKey: QUERY_KEYS.aiTasks(filters),
    queryFn: () => aiTasksApi.list(filters),
    refetchInterval: (query) => {
      const tasks = query.state.data
      return tasks?.some((task) => task.status === 'queued' || task.status === 'running')
        ? 2000
        : false
    },
  })
}

export function useAiTask(id?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.aiTask(id ?? ''),
    queryFn: () => aiTasksApi.get(id ?? ''),
    enabled: Boolean(id),
    refetchInterval: (query) => {
      const task = query.state.data
      return task?.status === 'queued' || task?.status === 'running' ? 1500 : false
    },
  })
}

export function useCreateSummary(notebookId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: SummaryCreateRequest) => aiTasksApi.createSummary(notebookId, data),
    onSuccess: (task) => {
      queryClient.setQueryData(QUERY_KEYS.aiTask(task.id), task)
      queryClient.invalidateQueries({ queryKey: ['ai-tasks'] })
    },
  })
}
