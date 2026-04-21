import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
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

export const feeComponentQueryKeys = {
  all: ['fee-components'] as const,
  lists: () => [...feeComponentQueryKeys.all, 'list'] as const,
  list: (query: FeeComponentTableQuery) =>
    [...feeComponentQueryKeys.lists(), query] as const,
  details: () => [...feeComponentQueryKeys.all, 'detail'] as const,
  detail: (componentId: string) =>
    [...feeComponentQueryKeys.details(), componentId] as const,
  options: () => [...feeComponentQueryKeys.all, 'options'] as const,
}

const defaultQuery: FeeComponentTableQuery = {
  search: '',
  category: 'ALL',
  status: 'ALL',
  page: 1,
  limit: 10,
  sortBy: 'createdAt',
  sortOrder: 'desc',
}

type UseFeeComponentsReturn = {
  query: FeeComponentTableQuery
  setSearch: (value: string) => void
  setCategory: (value: FeeComponentTableQuery['category']) => void
  setStatus: (value: FeeComponentStatus | 'ALL') => void
  setPage: (value: number) => void
  setLimit: (value: number) => void
  setSort: (sortBy: FeeComponentTableQuery['sortBy']) => void
  resetFilters: () => void
  items: FeeComponentDetails[]
  meta: {
    page: number
    limit: number
    totalItems: number
    totalPages: number
  }
  isLoading: boolean
  isFetching: boolean
  error: Error | null
  refetch: () => void
  deleteComponent: (componentId: string) => Promise<void>
  isDeleting: boolean
}

export function useFeeComponents(): UseFeeComponentsReturn {
  const [query, setQuery] = useState<FeeComponentTableQuery>(defaultQuery)
  const queryClient = useQueryClient()

  const feeComponentsQuery = useQuery({
    queryKey: feeComponentQueryKeys.list(query),
    queryFn: () => getFeeComponents(query),
  })

  const deleteMutation = useMutation({
    mutationFn: (componentId: string) => deleteFeeComponent(componentId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: feeComponentQueryKeys.all,
      })
    },
  })

  const items = useMemo(
    () => feeComponentsQuery.data?.items ?? [],
    [feeComponentsQuery.data]
  )

  const meta = useMemo(
    () =>
      feeComponentsQuery.data?.meta ?? {
        page: 1,
        limit: 10,
        totalItems: 0,
        totalPages: 1,
      },
    [feeComponentsQuery.data]
  )

  const setSearch = (value: string) => {
    setQuery((prev) => ({
      ...prev,
      search: value,
      page: 1,
    }))
  }

  const setCategory = (value: FeeComponentTableQuery['category']) => {
    setQuery((prev) => ({
      ...prev,
      category: value,
      page: 1,
    }))
  }

  const setStatus = (value: FeeComponentStatus | 'ALL') => {
    setQuery((prev) => ({
      ...prev,
      status: value,
      page: 1,
    }))
  }

  const setPage = (value: number) => {
    setQuery((prev) => ({
      ...prev,
      page: value,
    }))
  }

  const setLimit = (value: number) => {
    setQuery((prev) => ({
      ...prev,
      limit: value,
      page: 1,
    }))
  }

  const setSort = (sortBy: FeeComponentTableQuery['sortBy']) => {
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
    }))
  }

  const resetFilters = () => {
    setQuery(defaultQuery)
  }

  return {
    query,
    setSearch,
    setCategory,
    setStatus,
    setPage,
    setLimit,
    setSort,
    resetFilters,
    items,
    meta,
    isLoading: feeComponentsQuery.isLoading,
    isFetching: feeComponentsQuery.isFetching,
    error: (feeComponentsQuery.error as Error | null) ?? null,
    refetch: () => {
      void feeComponentsQuery.refetch()
    },
    deleteComponent: async (componentId: string) => {
      await deleteMutation.mutateAsync(componentId)
    },
    isDeleting: deleteMutation.isPending,
  }
}

export function useFeeComponentDetail(componentId?: string) {
  return useQuery({
    queryKey: feeComponentQueryKeys.detail(componentId ?? ''),
    queryFn: () => getFeeComponentById(componentId ?? ''),
    enabled: Boolean(componentId),
  })
}

export function useFeeComponentOptions() {
  return useQuery({
    queryKey: feeComponentQueryKeys.options(),
    queryFn: getFeeComponentOptions,
  })
}