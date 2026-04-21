import { useCallback, useEffect, useState } from 'react'
import { fetchStudentDetails } from './student.details.api'
import type { StudentDetailsResponseData } from './student.details.types'

export function useStudentDetails(studentId?: string) {
  const [data, setData] = useState<StudentDetailsResponseData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadStudentDetails = useCallback(async () => {
    if (!studentId) return

    try {
      setLoading(true)
      setError('')
      const response = await fetchStudentDetails(studentId)
      setData(response)
    } catch (err) {
      console.error('Failed to fetch student details:', err)
      setError('Failed to fetch student details.')
    } finally {
      setLoading(false)
    }
  }, [studentId])

  useEffect(() => {
    void loadStudentDetails()
  }, [loadStudentDetails])

  return {
    data,
    loading,
    error,
    reload: loadStudentDetails,
  }
}