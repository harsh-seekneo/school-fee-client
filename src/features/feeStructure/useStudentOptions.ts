// src/features/feeStructure/useStudentOptions.ts

import { useEffect, useState } from 'react'
import axiosInstance from '../../services/axiosInstance'

export type StudentOption = {
  value: string  // student _id
  label: string  // student name
}

export type StudentOptionFilters = {
  classId?:   string
  search?:    string
  transport?: string
  gender?:    string
  batch?:     string
  page?:      number
  limit?:     number
}

export type StudentOptionResult = {
  students:   StudentOption[]
  total:      number
  page:       number
  totalPages: number
}

type UseStudentOptionsParams = StudentOptionFilters & {
  /**
   * Pass false to completely skip the API call.
   * Use this when applicabilityType !== 'SELECTED_STUDENTS'
   */
  enabled?: boolean
}

export function useStudentOptions({
  enabled = true,
  classId,
  search,
  transport,
  gender,
  batch,
  page  = 1,
  limit = 10,
}: UseStudentOptionsParams = {}) {
  const [data, setData]         = useState<StudentOptionResult | null>(null)
  const [isLoading, setLoading] = useState(false)
  const [error, setError]       = useState<string | null>(null)

  useEffect(() => {
    // ← skip fetch entirely when not needed
    if (!enabled) {
      setData(null)
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)
    setError(null)

    // Build query params — only include defined values
    const params: Record<string, string> = {
      page:  String(page),
      limit: String(limit),
    }
    if (classId)   params.classId   = classId
    if (search)    params.search    = search
    if (transport) params.transport = transport
    if (gender)    params.gender    = gender
    if (batch)     params.batch     = batch

    axiosInstance
      .get<{ data: StudentOptionResult }>('/students', { params })
      .then((res) => {
        if (!cancelled) setData(res.data.data)
      })
      .catch(() => {
        if (!cancelled) setError('Failed to load students')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => { cancelled = true }

  // Re-fetch whenever any filter or the enabled flag changes
  }, [enabled, classId, search, transport, gender, batch, page, limit])

  return { data, isLoading, error }
}