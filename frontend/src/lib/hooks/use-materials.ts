import { useQuery } from '@tanstack/react-query'

import { materialsApi } from '@/lib/api/materials'
import { QUERY_KEYS } from '@/lib/api/query-client'
import type { MaterialCategory, MaterialSort } from '@/lib/types/api'

export function useMaterials(
  category: MaterialCategory | 'all',
  sort: MaterialSort,
  limit = 100,
  offset = 0
) {
  return useQuery({
    queryKey: QUERY_KEYS.materials(category, sort, limit, offset),
    queryFn: () => materialsApi.list({ category, sort, limit, offset }),
    staleTime: 10_000,
    refetchOnWindowFocus: true,
  })
}
