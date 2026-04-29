import { useEffect, useMemo, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import {
  createStudent,
  updateStudent,
  fetchAcademicSessionOptions,
  fetchNextStudentId,
  fetchStudentClassOptions,
  mapStudentFormToPayload,
} from './student.form.api'
import { studentFormSchema, type StudentFormValues } from './student.form.schema'
import {
  type AcademicSessionOption,
  type StudentClassOption,
} from './student.types'
import { defaultStudentFormValues } from './student.form.defaults'

export type UseStudentFormParams = {
  mode?: 'create' | 'edit'
  initialValues?: Partial<StudentFormValues>
  studentId?: string
  onSuccess?: () => void
}

export type UseStudentFormReturn = {
  control: any
  register: any
  handleSubmit: any
  watch: any
  setValue: any
  reset: any
  errors: any
  isSubmitting: boolean
  classOptions: StudentClassOption[]
  sessionOptions: AcademicSessionOption[]
  classesLoading: boolean
  sessionsLoading: boolean
  generatedStudentId: string
  generatedStudentIdLoading: boolean
  submitForm: (values: StudentFormValues) => Promise<void>
  refreshClasses: (academicSessionId?: string) => Promise<void>
  mode: 'create' | 'edit'
}

export function useStudentForm({
  mode = 'create',
  initialValues,
  studentId,
  onSuccess,
}: UseStudentFormParams = {}): UseStudentFormReturn {
  const [classOptions, setClassOptions] = useState<StudentClassOption[]>([])
  const [sessionOptions, setSessionOptions] = useState<AcademicSessionOption[]>([])
  const [classesLoading, setClassesLoading] = useState(false)
  const [sessionsLoading, setSessionsLoading] = useState(false)
  const [generatedStudentId, setGeneratedStudentId] = useState('')
  const [generatedStudentIdLoading, setGeneratedStudentIdLoading] = useState(false)

  const mergedDefaultValues = useMemo<StudentFormValues>(
    () => ({
      ...defaultStudentFormValues,
      ...initialValues,
    }),
    [initialValues]
  )

  const form = useForm<StudentFormValues>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: mergedDefaultValues,
    mode: 'onChange',
  })

  const academicSessionId = form.watch('academicSessionId')
  const transportOpted = form.watch('transportOpted')

  const refreshClasses = async (sessionId?: string) => {
    try {
      setClassesLoading(true)
      const options = await fetchStudentClassOptions(sessionId)
      setClassOptions(options)
    } catch (error) {
      console.error('Failed to fetch class options:', error)
      setClassOptions([])
    } finally {
      setClassesLoading(false)
    }
  }

  useEffect(() => {
    const loadSessions = async () => {
      try {
        setSessionsLoading(true)
        const options = await fetchAcademicSessionOptions()
        setSessionOptions(options)
      } catch (error) {
        console.error('Failed to fetch academic sessions:', error)
        setSessionOptions([])
      } finally {
        setSessionsLoading(false)
      }
    }

    void loadSessions()
  }, [])

  useEffect(() => {
    form.reset(mergedDefaultValues)
  }, [mergedDefaultValues, form])

  useEffect(() => {
    void refreshClasses(academicSessionId)
  }, [academicSessionId])

  useEffect(() => {
    if (!transportOpted) {
      form.setValue('transportRouteCode', '')
    }
  }, [transportOpted, form])

  const refreshGeneratedStudentId = async () => {
    if (mode !== 'create') return

    try {
      setGeneratedStudentIdLoading(true)
      const nextStudentId = await fetchNextStudentId()
      setGeneratedStudentId(nextStudentId)
      form.setValue('studentId', nextStudentId)
    } catch (error) {
      console.error('Failed to fetch next student ID:', error)
      setGeneratedStudentId('')
      form.setValue('studentId', '')
    } finally {
      setGeneratedStudentIdLoading(false)
    }
  }

  useEffect(() => {
    void refreshGeneratedStudentId()
  }, [mode])

  const submitForm = async (values: StudentFormValues) => {
    try {
      const payload = mapStudentFormToPayload(values)

      if (mode === 'edit') {
        if (!studentId) {
          throw new Error('Student ID is required for edit mode')
        }

        await updateStudent(studentId, payload)
        toast.success('Student updated successfully')
      } else {
        await createStudent(payload)
        toast.success('Student created successfully')
        form.reset(defaultStudentFormValues)
        await refreshGeneratedStudentId()
      }

      onSuccess?.()
    } catch (error: any) {
      console.error(`Failed to ${mode} student:`, error)
      toast.error(
        error?.response?.data?.message ||
          `Failed to ${mode === 'edit' ? 'update' : 'create'} student`
      )
      throw error
    }
  }

  return {
    control: form.control,
    register: form.register,
    handleSubmit: form.handleSubmit,
    watch: form.watch,
    setValue: form.setValue,
    reset: form.reset,
    errors: form.formState.errors,
    isSubmitting: form.formState.isSubmitting,
    classOptions,
    sessionOptions,
    classesLoading,
    sessionsLoading,
    generatedStudentId,
    generatedStudentIdLoading,
    submitForm,
    refreshClasses,
    mode,
  }
}
