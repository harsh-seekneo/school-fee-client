import { useState, useEffect, useCallback, useRef } from 'react'
import { classApi, type ClassItem, type PaginationMeta, type GetClassesParams } from './classApi';

interface UseClassesReturn {
  classes: ClassItem[]
  meta: PaginationMeta | null
  isLoading: boolean
  error: string | null
  refetch: () => void
  setParams: (params: GetClassesParams) => void
  params: GetClassesParams
}

const DEFAULT_PARAMS: GetClassesParams = {
  page: 1,
  limit: 10,
  sortBy: 'displayOrder',
  sortOrder: 'asc',
}

export function useClasses(initialParams: GetClassesParams = {}): UseClassesReturn {
  const [params, setParamsState] = useState<GetClassesParams>({
    ...DEFAULT_PARAMS,
    ...initialParams,
  })
  const [classes, setClasses] = useState<ClassItem[]>([])
  const [meta, setMeta] = useState<PaginationMeta | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const fetchClasses = useCallback(async () => {
    if (abortRef.current) abortRef.current.abort()
    abortRef.current = new AbortController()

    setIsLoading(true)
    setError(null)

    try {
      const result = await classApi.getClasses(params)
      setClasses(result.data)
      setMeta(result.meta)
    } catch (err: unknown) {
      const e = err as { name?: string; message?: string }
      if (e?.name !== 'CanceledError' && e?.name !== 'AbortError') {
        setError(e?.message || 'Failed to fetch classes')
      }
    } finally {
      setIsLoading(false)
    }
  }, [params])

  useEffect(() => {
    fetchClasses()
  }, [fetchClasses])

  const setParams = useCallback((newParams: GetClassesParams) => {
    setParamsState((prev) => ({ ...prev, ...newParams }))
  }, [])

  return { classes, meta, isLoading, error, refetch: fetchClasses, setParams, params }
}