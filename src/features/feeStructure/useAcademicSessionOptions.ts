// src/features/feeStructure/useAcademicSessionOptions.ts

import { useEffect, useState } from 'react'
import axiosInstance from '../../services/axiosInstance'

export type AcademicSessionOption = {
  value: string
  label: string
}

export function useAcademicSessionOptions() {
  const [data, setData]         = useState<AcademicSessionOption[]>([])
  const [isLoading, setLoading] = useState(false)
  const [error, setError]       = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    axiosInstance
      .get<{ data: AcademicSessionOption[] }>('/academic-sessions')
      .then((res) => {
        if (!cancelled) setData(res.data.data)
      })
      .catch(() => {
        if (!cancelled) setError('Failed to load academic sessions')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => { cancelled = true }
  }, [])

  return { data, isLoading, error }
}