import { useEffect, useState } from 'react'
import {
  deleteFeeComponent,
  getFeeComponentById,
  getFeeComponentOptions,
  getFeeComponents,
} from './feeComponent.api'
import type {
  FeeComponentDetails,
  FeeComponentStatus,
  FeeComponentTableQuery,
} from './feeComponent.types'


const defaultQuery: FeeComponentTableQuery = {
  search: '',
  category: 'ALL',
  status: 'ALL',
  page: 1,
  limit: 10,
  sortBy: 'createdAt',
  sortOrder: 'desc',
}

export function useFeeComponents() {
  const [query, setQuery] = useState<FeeComponentTableQuery>(defaultQuery)
  const [items, setItems] = useState<FeeComponentDetails[]>([])
  const [meta, setMeta] = useState({
    page: 1,
    limit: 10,
    totalItems: 0,
    totalPages: 1,
  })

  const [isLoading, setIsLoading] = useState(false)
  const [isFetching, setIsFetching] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const fetchData = async () => {
    try {
      setIsFetching(true)
      setError(null)

      const res = await getFeeComponents(query)

      setItems(res?.items ?? [])
      setMeta(
        res?.meta ?? {
          page: 1,
          limit: 10,
          totalItems: 0,
          totalPages: 1,
        }
      )
    } catch (err: any) {
      setError(err)
    } finally {
      setIsFetching(false)
    }
  }

  useEffect(() => {
    setIsLoading(true)
    fetchData().finally(() => setIsLoading(false))
  }, [query])

  const deleteComponent = async (componentId: string, deletionRemark: string) => {
    try {
      setIsDeleting(true)
      await deleteFeeComponent(componentId, deletionRemark)
      await fetchData()
    } finally {
      setIsDeleting(false)
    }
  }

  return {
    query,
    items,
    meta,
    isLoading,
    isFetching,
    error,
    refetch: fetchData,
    deleteComponent,
    isDeleting,

    setSearch: (value: string) =>
      setQuery((prev) => ({ ...prev, search: value, page: 1 })),

    setCategory: (value: FeeComponentTableQuery['category']) =>
      setQuery((prev) => ({ ...prev, category: value, page: 1 })),

    setStatus: (value: FeeComponentStatus | 'ALL') =>
      setQuery((prev) => ({ ...prev, status: value, page: 1 })),

    setPage: (value: number) =>
      setQuery((prev) => ({ ...prev, page: value })),

    setLimit: (value: number) =>
      setQuery((prev) => ({ ...prev, limit: value, page: 1 })),

    setSort: (sortBy: FeeComponentTableQuery['sortBy']) =>
      setQuery((prev) => ({
        ...prev,
        sortBy,
        sortOrder:
          prev.sortBy === sortBy
            ? prev.sortOrder === 'asc'
              ? 'desc'
              : 'asc'
            : 'asc',
        page: 1,
      })),

    resetFilters: () => setQuery(defaultQuery),
  }
}


export function useFeeComponentDetail(componentId?: string) {
  const [data, setData] = useState<FeeComponentDetails | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!componentId) return

    const fetch = async () => {
      try {
        setLoading(true)
        const res = await getFeeComponentById(componentId)
        setData(res)
      } catch (err: any) {
        setError(err?.message)
      } finally {
        setLoading(false)
      }
    }

    fetch()
  }, [componentId])

  return { data, loading, error }
}

export function useFeeComponentOptions() {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const PAGE_SIZE = 10

  useEffect(() => {
    let cancelled = false

    const fetchData = async () => {
      setLoading(true)
      try {
        const res = await getFeeComponentOptions({ page, limit: PAGE_SIZE })
        if (!cancelled) {
          setData(res?.data ?? [])
          setTotal(res?.meta?.total ?? 0)
          setTotalPages(res?.meta?.totalPages ?? 1)
        }
      } catch (err) {
        console.error('useFeeComponentOptions error:', err)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchData()

    return () => { cancelled = true }
  }, [page]) // ← page change hone pe refetch

  return {
    data,
    isLoading: loading,
    page,
    setPage,
    total,
    totalPages,
    pageSize: PAGE_SIZE,
  }
}
