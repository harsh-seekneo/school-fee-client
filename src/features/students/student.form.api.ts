import axiosInstance from '../../services/axiosInstance'
import type { StudentFormValues } from './student.form.schema'
import type {
  AcademicSessionOption,
  StudentCreatePayload,
  StudentClassOption,
} from './student.types'

function toNumberValue(value: string, fallback = 0) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

export async function fetchStudentClassOptions(academicSessionId?: string): Promise<StudentClassOption[]> {
  const response = await axiosInstance.get('/classes', {
    params: {
      academicSessionId: academicSessionId || undefined,
      isActive: true,
    },
  })

  const items = Array.isArray(response.data?.data) ? response.data.data : []

  return items.map((item: any, index: number) => ({
    label: item?.label || `${item?.name || 'Class'}${item?.section ? ` - ${item.section}` : ''}`,
    value: item?.value || item?._id || `class-${index}`,
  }))
}

export async function fetchAcademicSessionOptions(): Promise<AcademicSessionOption[]> {
  const response = await axiosInstance.get('/academic-sessions', {
    params: { status: 'ACTIVE' }
  })

  const items = Array.isArray(response.data?.data) ? response.data.data : []

  return items.map((item: any, index: number) => ({
    label: item?.label || item?.name || `Session ${index + 1}`,
    value: item?.value || item?._id || `session-${index}`,
  }))
}

export async function createStudent(payload: StudentCreatePayload) {
  const response = await axiosInstance.post('/students', payload)
  return response.data
}

export async function fetchNextStudentId(): Promise<string> {
  const response = await axiosInstance.get('/students/next-id')
  return response.data?.data?.studentId || ''
}

export function mapStudentFormToPayload(values: StudentFormValues): StudentCreatePayload {
  return {
    fullName: values.fullName.trim(),
    admissionNumber: values.admissionNumber.trim(),
    rollNumber: values.rollNumber.trim(),
    dateOfBirth: values.dateOfBirth,
    admissionDate: values.admissionDate,
    academicSessionId: values.academicSessionId,
    classId: values.classId,
    section: values.section.trim(),
    gender: values.gender as 'MALE' | 'FEMALE' | 'OTHER',
    lastYearBalance: toNumberValue(values.lastYearBalance, 0),
    batchYear: toNumberValue(values.batchYear, new Date().getFullYear()),
    parentName: values.parentName.trim(),
    motherName: values.motherName.trim(),
    parentContact: values.parentContact.trim(),
    motherContact: values.motherContact.trim(),
    addressLine: values.addressLine.trim(),
    city: values.city.trim(),
    state: values.state.trim(),
    postalCode: values.postalCode.trim(),
    transportOpted: values.transportOpted,
    transportRouteCode: values.transportOpted ? values.transportRouteCode.trim() : '',
    isActive: values.isActive,
  }
}


export async function updateStudent(studentId: string, payload: StudentCreatePayload) {
  const updatePayload = {
    ...payload,
  }

  delete (updatePayload as Partial<StudentCreatePayload>).studentId

  const response = await axiosInstance.patch(`/students/${studentId}`, updatePayload)
  return response.data
}
