// src/features/feeStructure/useClassOptions.ts

import { useEffect, useState } from 'react'
import axiosInstance from '../../services/axiosInstance'

export type ClassOption = {
  _id: string
  name: string
}

export function useClassOptions() {
  const [data, setData]       = useState<ClassOption[]>([])
  const [isLoading, setLoading] = useState(false)
  const [error, setError]     = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    axiosInstance
      .get<{ data: ClassOption[] }>('/classes')
      .then((res) => {
        if (!cancelled) setData(res.data.data)
      })
      .catch(() => {
        if (!cancelled) setError('Failed to load classes')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => { cancelled = true }
  }, [])

  return { data, isLoading, error }
}