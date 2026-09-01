import apiClient from './client'
import type { MaterialCategory, MaterialListPage, MaterialSort } from '@/lib/types/api'

export const materialsApi = {
  list: async (params: {
    category: MaterialCategory | 'all'
    sort: MaterialSort
    limit?: number
    offset?: number
  }) => {
    const response = await apiClient.get<MaterialListPage>('/materials', { params })
    return response.data
  },
}
