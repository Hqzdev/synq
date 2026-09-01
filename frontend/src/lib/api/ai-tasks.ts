import apiClient from './client'
import type { AiTaskFilters, AiTaskResponse, SummaryCreateRequest } from '@/lib/types/api'

export const aiTasksApi = {
  createSummary: async (notebookId: string, data: SummaryCreateRequest) => {
    const response = await apiClient.post<AiTaskResponse>(
      `/notebooks/${notebookId}/summaries`,
      data
    )
    return response.data
  },

  list: async (filters?: AiTaskFilters) => {
    const response = await apiClient.get<AiTaskResponse[]>('/ai-tasks', {
      params: filters,
    })
    return response.data
  },

  get: async (id: string) => {
    const response = await apiClient.get<AiTaskResponse>(`/ai-tasks/${id}`)
    return response.data
  },
}
