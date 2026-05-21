import { useCallback, useEffect, useState } from 'react'
import { fetchStudentClassOptions, fetchStudentsList, fetchFeeComponentOptions } from './student.api'
import {
  defaultStudentsFilters,
  type StudentClassOption,
  type StudentListItem,
  type StudentsListFilters,
  type StudentsPagination,
} from './student.types'
 
type UseStudentsListReturn = {
  students: StudentListItem[]
  pagination: StudentsPagination
  classOptions: StudentClassOption[]
  filters: StudentsListFilters
  loading: boolean
  error: string
  classesLoading: boolean
  feecomponentOptions: { _id: string; name: string }[]
  setFilters: React.Dispatch<React.SetStateAction<StudentsListFilters>>
  handleRetry: () => Promise<void>
  handleResetFilters: () => void
}
 
export function useStudentsList(): UseStudentsListReturn {
  const [students, setStudents] = useState<StudentListItem[]>([])
  const [classOptions, setClassOptions] = useState<StudentClassOption[]>([])
  const [filters, setFilters] = useState<StudentsListFilters>(defaultStudentsFilters)
  const [feecomponentOptions, setFeeComponentOptions] = useState<{ _id: string; name: string }[]>([])
  const [pagination, setPagination] = useState<StudentsPagination>({
    page: 1,
    limit: 10,
    totalItems: 0,
    totalPages: 1,
  })
  const [loading, setLoading] = useState(true)
  const [classesLoading, setClassesLoading] = useState(false)
  const [error, setError] = useState('')
 
  const loadStudents = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
 
      // Pass sortBy + sortOrder + limit to your API — make sure fetchStudentsList
      // reads filters.sortBy, filters.sortOrder, and filters.limit
      const data = await fetchStudentsList(filters)
 
      setStudents(data.items)
      setPagination(data.pagination)
    } catch (err) {
      console.error('Failed to load students list:', err)
      setStudents([])
      setError('Failed to fetch students list.')
    } finally {
      setLoading(false)
    }
  }, [filters])
 
  const loadClassOptions = useCallback(async () => {
    try {
      setClassesLoading(true)
      const options = await fetchStudentClassOptions(filters.academicSessionId)
      setClassOptions(options)
    } catch (err) {
      console.error('Failed to load class options:', err)
      setClassOptions([])
    } finally {
      setClassesLoading(false)
    }
  }, [filters.academicSessionId])
 
  const loadFeeComponentOptions = useCallback(async () => {
    try {
      const response = await fetchFeeComponentOptions()
      setFeeComponentOptions(response)
    } catch (err) {
      console.error('Failed to load fee component options:', err)
      setFeeComponentOptions([])
    }
  }, [])
 
  useEffect(() => {
    void loadFeeComponentOptions()
  }, [loadFeeComponentOptions])
 
  useEffect(() => {
    void loadStudents()
  }, [loadStudents])
 
  useEffect(() => {
    void loadClassOptions()
  }, [loadClassOptions])
 
  const handleRetry = useCallback(async () => {
    await Promise.all([loadStudents(), loadClassOptions()])
  }, [loadStudents, loadClassOptions])
 
  const handleResetFilters = useCallback(() => {
    setFilters((previous) => ({
      ...defaultStudentsFilters,
      academicSessionId: previous.academicSessionId,
    }))
  }, [])
 
  return {
    students,
    pagination,
    classOptions,
    filters,
    loading,
    error,
    classesLoading,
    feecomponentOptions,
    setFilters,
    handleRetry,
    handleResetFilters,
  }
}