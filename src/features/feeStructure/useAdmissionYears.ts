// src/features/feeStructure/useAdmissionYears.ts

import { useEffect, useState } from 'react'
import axiosInstance from '../../services/axiosInstance'

export function useAdmissionYears() {
  const [years, setYears] = useState<number[]>([])
  const [isLoading, setLoading] = useState(false)

  useEffect(() => {
    let cancelled = false
    setLoading(true)

    axiosInstance
      .get<{ data: number[] }>('/students/admission-years')
      .then((res) => {
        if (!cancelled) setYears(res.data.data)
      })
      .catch(() => {
        if (!cancelled) setYears([])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => { cancelled = true }
  }, [])

  return { years, isLoading }
}