import {  useEffect, useState } from 'react'
import { fetchStudentDetails } from './student.details.api'
import type { StudentDetailsResponseData } from './student.details.types'

export function useStudentDetails(studentId?: string) {
  const [data, setData] = useState<StudentDetailsResponseData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchData = async () => {
    if (!studentId) return

    try {
      setLoading(true)
      setError('')
      const response = await fetchStudentDetails(studentId)
      setData(response)
    } catch (err) {
      console.error(err)
      setError('Failed to fetch student details.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
  const id = setTimeout(() => {
    fetchData()
  }, 0)

  return () => clearTimeout(id)
}, [studentId])

  return {
    data,
    loading,
    error,
    reload: fetchData,
  }
}