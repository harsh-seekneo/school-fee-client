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
          page: String(page),
          limit: String(limit),
        }

        if (classId) params.classId = classId
        if (search) params.search = search
        if (transport) params.transport = transport
        if (gender) params.gender = gender
        if (batch) params.batch = batch
         if (admissionYear) params.admissionYear = admissionYear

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
