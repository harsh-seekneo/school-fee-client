import { useCallback, useEffect, useState } from 'react'
import {
  deleteFeeStructure,
  getFeeStructureById,
  getFeeStructureOptions,
  getFeeStructures,
  type FeeStructureOptionsResponse,
} from './feeStructure.api'
import type { FeeStructureDetails, FeeStructureListQuery } from './feeStructure.types'

const defaultQuery = {
  search: '',
  academicSessionId: 'ALL',
  status: 'ALL',
  page: 1,
  limit: 10,
  sortBy: 'createdAt',
  sortOrder: 'desc',
}

export function useFeeStructures() {
  const [query, setQuery] = useState<FeeStructureListQuery>(defaultQuery)
  const [items, setItems] = useState<any[]>([])
  const [meta, setMeta] = useState<any>({})
  const [loading, setLoading] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

 const fetchData = useCallback(async () => {
  setLoading(true)
  const res = await getFeeStructures(query)
  setItems(res?.items ?? [])
  setMeta(res?.meta ?? {})
  setLoading(false)
}, [query])

  useEffect(() => {
    fetchData()
  }, [query])

  const deleteItem = async (id: string) => {
    setIsDeleting(true)
    await deleteFeeStructure(id)
    await fetchData()
    setIsDeleting(false)
  }

  return {
    query,
    items,
    meta,
    isLoading: loading,
    refetch: fetchData,
    deleteFeeStructure: deleteItem,
    isDeleting,

    setSearch: (v: string) =>
      setQuery((p) => ({ ...p, search: v, page: 1 })),

    setAcademicSessionId: (v: string | 'ALL') =>
      setQuery((p) => ({ ...p, academicSessionId: v, page: 1 })),

    setStatus: (v: any) =>
      setQuery((p) => ({ ...p, status: v, page: 1 })),

    setPage: (v: number) =>
      setQuery((p) => ({ ...p, page: v })),

    setLimit: (v: number) =>
      setQuery((p) => ({ ...p, limit: v, page: 1 })),

    setSort: (sortBy: any) =>
      setQuery((p) => ({
        ...p,
        sortBy,
        sortOrder:
          p.sortBy === sortBy
            ? p.sortOrder === 'asc'
              ? 'desc'
              : 'asc'
            : 'asc',
        page: 1,
      })),

    resetFilters: () => setQuery(defaultQuery),
  }
}

export function useFeeStructureOptions() {
  const [data, setData] = useState<FeeStructureOptionsResponse>()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchOptions = async () => {
    try {
      setLoading(true)
      setError(null)

      const res = await getFeeStructureOptions()
      setData(res ?? undefined)
    } catch (err: any) {
      setError(err?.message || 'Failed to fetch options')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOptions()
  }, [])

  return {
    data,
    loading,
    error,
    refetch: fetchOptions,
  }
}


type UseFeeStructureDetailReturn = {
  data: FeeStructureDetails | null
  isLoading: boolean
  isFetching: boolean
  error: Error | null
  refetch: () => Promise<void>
}

export function useFeeStructureDetail(
  feeStructureId?: string
): UseFeeStructureDetailReturn {
  const [data, setData] = useState<FeeStructureDetails | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [isFetching, setIsFetching] = useState<boolean>(false)
  const [error, setError] = useState<Error | null>(null)

  const fetchDetail = useCallback(async () => {
    if (!feeStructureId) return

    try {
      setIsFetching(true)
      setError(null)

      const res = await getFeeStructureById(feeStructureId)
      setData(res)
    } catch (err: any) {
      setError(err)
    } finally {
      setIsFetching(false)
    }
  }, [feeStructureId])

  useEffect(() => {
    if (!feeStructureId) return

    const init = async () => {
      setIsLoading(true)
      await fetchDetail()
      setIsLoading(false)
    }

    init()
  }, [fetchDetail, feeStructureId])

  return {
    data,
    isLoading,
    isFetching,
    error,
    refetch: fetchDetail,
  }
}