import { useEffect, useState } from "react"
import axiosInstance from "../../services/axiosInstance"

// --------------------
// 🔹 Types
// --------------------
type StudentApi = {
  _id: string
  fullName: string
  admissionNumber?: string
  rollNumber?: string
  className?: string
  class?: {
    name?: string
  }
  totalFees?: number
}

type StudentsApiResponse = {
  data: StudentApi[]
  meta: {
    total: number
    page: number
    totalPages: number
  }
}

export type StudentOption = {
  value: string
  label: string
  code?: string
  className?: string
  totalFees?: number
}

export type StudentFilterParams = {
  classId?: string
  search?: string
  transport?: string
  gender?: string
  batch?: string
  admissionYear?: string
}

type StudentOptionResult = {
  students: StudentOption[]
  total: number
  page: number
  totalPages: number
}

type UseStudentOptionsParams = {
  enabled?: boolean
  classId?: string
  search?: string
  transport?: string
  gender?: string
  batch?: string
  page?: number
  limit?: number
  prioritizedIds?: string
  admissionYear?: string
}

// --------------------
// 🔹 Mapper (clean + reusable)
// --------------------
const mapStudentToOption = (s: StudentApi): StudentOption => ({
  value: s._id,
  label: s.fullName,
  code: s.admissionNumber ?? s.rollNumber,
  className: s.className ?? s.class?.name,
  totalFees: s.totalFees,
  
})

function buildStudentParams(filters: StudentFilterParams = {}) {
  const params: Record<string, string> = {
    isActive: "true",
  }

  if (filters.classId) params.classId = filters.classId
  if (filters.search) params.search = filters.search
  if (filters.transport) params.transport = filters.transport
  if (filters.gender) params.gender = filters.gender
  if (filters.batch) params.batch = filters.batch
  if (filters.admissionYear) params.admissionYear = filters.admissionYear

  return params
}

export async function fetchAllStudentIdsByFilters(filters: StudentFilterParams = {}) {
  const limit = 500
  const selectedIds: string[] = []
  let page = 1
  let totalPages = 1

  do {
    const response = await axiosInstance.get<StudentsApiResponse>("/students", {
      params: {
        ...buildStudentParams(filters),
        page: String(page),
        limit: String(limit),
      },
    })

    selectedIds.push(...response.data.data.map((student) => student._id))
    totalPages = response.data.meta.totalPages || 1
    page += 1
  } while (page <= totalPages)

  return [...new Set(selectedIds)]
}

// --------------------
// 🔹 Hook
// --------------------
export function useStudentOptions({
  enabled = true,
  classId,
  search,
  transport,
  gender,
  admissionYear,
  batch,
  page = 1,
  limit = 10,
  prioritizedIds='',
}: UseStudentOptionsParams = {}) {
  const [data, setData] = useState<StudentOptionResult | null>(null)
  const [isLoading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    if (!enabled) return

    const load = async () => {
      try {
        if (!cancelled) {
          setLoading(true)
          setError(null)
        }

        // -------------------------------
        // 🔹 1. Fetch prioritized students
        // -------------------------------
        let priorityStudents: StudentOption[] = []

        if (prioritizedIds.length > 0) {
          const resPriority = await axiosInstance.get<StudentsApiResponse>(
            "/students",
            {
              params: {
                ids: prioritizedIds,
              },
            }
          )

          priorityStudents = resPriority.data.data.map(mapStudentToOption)
        }

        // -------------------------------
        // 🔹 2. Fetch paginated students
        // -------------------------------
        const params: Record<string, string> = {
          ...buildStudentParams({
            classId,
            search,
            transport,
            gender,
            batch,
            admissionYear,
          }),
          page: String(page),
          limit: String(limit),
        }

        const res = await axiosInstance.get<StudentsApiResponse>(
          "/students",
          { params }
        )

        const { data: apiStudents, meta } = res.data

        const mappedStudents: StudentOption[] = apiStudents.map(mapStudentToOption)

        // -------------------------------
        // 🔹 3. Remove duplicates
        // -------------------------------
        const prioritizedSet = new Set(
          prioritizedIds.split(",").filter(Boolean)
        )
        const filteredStudents: StudentOption[] = mappedStudents.filter(
          (s) => !prioritizedSet.has(s.value)
        )

        // -------------------------------
        // 🔹 4. Merge (ONLY PAGE 1)
        // -------------------------------
        const finalStudents =
          page === 1
            ? [...priorityStudents, ...filteredStudents]
            : filteredStudents

        // -------------------------------
        // 🔹 5. Set data
        // -------------------------------
        if (!cancelled) {
          setData({
            students: finalStudents,
            total: meta.total,
            page: meta.page,
            totalPages: meta.totalPages,
          })
        }
      } catch {
        if (!cancelled) {
          setError("Failed to load students")
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    load()

    return () => {
      cancelled = true
    }
  }, [
    enabled,
    classId,
    search,
    transport,
    gender,
    batch,
    page,
    limit, // dependency fix
    admissionYear,
    prioritizedIds
  ])

  return { data, isLoading, error }
}
