import { useEffect, useMemo, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, type Control, type UseFormHandleSubmit, type UseFormWatch, type UseFormSetValue, type UseFormReset, type FieldErrors } from 'react-hook-form'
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
import type {
  AcademicSessionOption,
  SectionOption,
  StudentClassOption,
} from './student.types'
import { defaultStudentFormValues } from './student.form.defaults'

export type UseStudentFormParams = {
  mode?: 'create' | 'edit'
  initialValues?: Partial<StudentFormValues>
  studentId?: string
  onSuccess?: () => void
}

export type UseStudentFormReturn = {
  control: Control<StudentFormValues>
  register: ReturnType<typeof useForm<StudentFormValues>>['register']
  handleSubmit: UseFormHandleSubmit<StudentFormValues>
  watch: UseFormWatch<StudentFormValues>
  setValue: UseFormSetValue<StudentFormValues>
  reset: UseFormReset<StudentFormValues>
  errors: FieldErrors<StudentFormValues>
  isSubmitting: boolean
  classOptions: StudentClassOption[]
  sectionOptions: SectionOption[]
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
    [initialValues],
  )

  const form = useForm<StudentFormValues>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: mergedDefaultValues,
    mode: 'onChange',
  })

  
  const selectedClassId = form.watch('classId')
  const transportOpted = form.watch('transportOpted')
  const selectedSessionId = form.watch('academicSessionId')

  // Derive section options from the currently selected class
 const sectionOptions = useMemo<SectionOption[]>(() => {
  const matched = classOptions.find((c) => c.value === selectedClassId)
  if (!matched) return []
  return (
    matched.sections
      ?.filter((s) => s.isActive)
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((s) => ({ label: s.name, value: s.name })) ?? []
  )
}, [classOptions, selectedClassId])


  const refreshClasses = async (academicSessionId?: string): Promise<void> => {
  try {
    setClassesLoading(true)
    // Use passed sessionId, else fallback to form value
    const sessionId = academicSessionId ?? form.getValues('academicSessionId')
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
  const loadSessions = async (): Promise<void> => {
    try {
      setSessionsLoading(true)
      const options = await fetchAcademicSessionOptions()
      setSessionOptions(options)

      if (mode === 'create' && !initialValues?.academicSessionId) {
        const currentSession = options.find((s) => s.isCurrent) ?? options[0]
        if (currentSession) {
          form.setValue('academicSessionId', currentSession.value)
        }
      }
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
  if (!selectedSessionId) return
  void refreshClasses(selectedSessionId)
}, [selectedSessionId])

  useEffect(() => {
    form.reset(mergedDefaultValues)
  }, [mergedDefaultValues, form])



  // Reset section when class changes
  useEffect(() => {
  form.setValue('section', '')
  form.setValue('studentId', '')
  setGeneratedStudentId('')

  if (selectedClassId) {
    void refreshGeneratedStudentId(selectedClassId)
  }
}, [selectedClassId])

  useEffect(() => {
    if (!transportOpted) {
      form.setValue('transportRouteCode', '')
    }
  }, [transportOpted, form])

  const refreshGeneratedStudentId = async (classId?: string): Promise<void> => {
  if (mode !== 'create') return
  if (!classId) {
    setGeneratedStudentId('')
    form.setValue('studentId', '')
    return
  }

  try {
    setGeneratedStudentIdLoading(true)
   

    
   

    // Backend se next sequence number lo (just a number, e.g. 72)
    const formattedId = await fetchNextStudentId(classId)  // already "C1-001" hai
setGeneratedStudentId(formattedId)
form.setValue('studentId', formattedId)
  } catch (error) {
    console.error('Failed to fetch next student ID:', error)
    setGeneratedStudentId('')
    form.setValue('studentId', '')
  } finally {
    setGeneratedStudentIdLoading(false)
  }
}

  // useEffect(() => {
  //   void refreshGeneratedStudentId()
  // }, [mode])

  const submitForm = async (values: StudentFormValues): Promise<void> => {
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
    } catch (error: unknown) {
      const apiError = error as { response?: { data?: { message?: string } } }
      console.error(`Failed to ${mode} student:`, error)
      toast.error(
        apiError?.response?.data?.message ??
          `Failed to ${mode === 'edit' ? 'update' : 'create'} student`,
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
    sectionOptions,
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