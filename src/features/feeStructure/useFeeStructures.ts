import { useCallback, useEffect, useState } from 'react'
import {
  deleteFeeStructure,
  getFeeStructureById,
  getFeeStructureOptions,
  getFeeStructures,
  type FeeStructureOptionsResponse,
} from './feeStructure.api'
import type { FeeStructureDetails, FeeStructureListItem, FeeStructureListQuery, metaType } from './feeStructure.types'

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
  const [items, setItems] = useState<FeeStructureListItem[]>([])
  const [meta, setMeta] = useState<metaType>({
    page: 1,
    limit: 10,
    totalItems: 0,
    totalPages: 1,
  })
  const [loading, setLoading] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

 const fetchData = useCallback(async () => {
  setLoading(true)
  const res = await getFeeStructures(query)
  setItems(res?.items ?? [])
  setMeta(
    res?.meta ?? {
      page: 1,
      limit: 10,
      totalItems: 0,
      totalPages: 1,
    },
  )
  setLoading(false)
}, [query])

 useEffect(() => {
  const load = async () => {
    setLoading(true)
    const res = await getFeeStructures(query)
    setItems(res?.items ?? [])
    setMeta(
      res?.meta ?? {
        page: 1,
        limit: 10,
        totalItems: 0,
        totalPages: 1,
      },
    )
    setLoading(false)
  }

  load()
}, [query])

  const deleteItem = async (id: string, deletionRemark: string) => {
    try {
      setIsDeleting(true)
      setDeletingId(id)
      await deleteFeeStructure(id, deletionRemark)
      await fetchData()
    } finally {
      setIsDeleting(false)
      setDeletingId(null)
    }
  }

  return {
    query,
    items,
    meta,
    isLoading: loading,
    refetch: fetchData,
    deleteFeeStructure: deleteItem,
    isDeleting,
    deletingId,

    setSearch: (v: string) =>
      setQuery((p) => ({ ...p, search: v, page: 1 })),

    setAcademicSessionId: (v: string | 'ALL') =>
      setQuery((p) => ({ ...p, academicSessionId: v, page: 1 })),

    setStatus: (v: string) =>
      setQuery((p) => ({ ...p, status: v, page: 1 })),

    setPage: (v: number) =>
      setQuery((p) => ({ ...p, page: v })),

    setLimit: (v: number) =>
      setQuery((p) => ({ ...p, limit: v, page: 1 })),

    setSort: (sortBy: string) =>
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
    } catch (err: unknown) {
  if (err instanceof Error) {
    setError(err.message)
  } else {
    setError('Failed to fetch options')
  }
} finally {
      setLoading(false)
    }
  }

  useEffect(() => {
  const load = async () => {
    try {
      setLoading(true)
      setError(null)

      const res = await getFeeStructureOptions()
      setData(res ?? undefined)
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('Failed to fetch options')
      }
    } finally {
      setLoading(false)
    }
  }

  load()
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
      
      setData({...res,
        selectedStudentIds: res.studentIds ? Array.isArray(res.studentIds) ? res.studentIds.map(s => typeof s === 'string' ? s : s._id) : [] : [] })
      
      } catch (err: unknown) {
  if (err instanceof Error) {
    setError(err)
  } else {
    setError(new Error('Something went wrong'))
  }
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
