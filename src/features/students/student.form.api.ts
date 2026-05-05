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

export async function fetchStudentClassOptions(
  // academicSessionId?: string,
): Promise<StudentClassOption[]> {
  const response = await axiosInstance.get('/classes', {
    params: {
      // academicSessionId: academicSessionId || undefined,
      isActive: true,
    },
  })

  const items: unknown[] = Array.isArray(response.data?.data) ? response.data.data : []

  return items.map((item, index) => {
    const record = item as Record<string, unknown>
    const rawSections = Array.isArray(record.sections) ? record.sections : []

    return {
      label:
        typeof record.label === 'string'
          ? record.label
          : typeof record.name === 'string'
            ? record.name
            : `Class ${index + 1}`,
      value:
        typeof record.value === 'string'
          ? record.value
          : typeof record._id === 'string'
            ? record._id
            : `class-${index}`,
      sections: rawSections.map((s) => {
        const sec = s as Record<string, unknown>
        return {
          name: typeof sec.name === 'string' ? sec.name : '',
          displayOrder: typeof sec.displayOrder === 'number' ? sec.displayOrder : 0,
          isActive: sec.isActive === true,
          _id: typeof sec._id === 'string' ? sec._id : '',
        }
      }),
    }
  })
}

export async function fetchAcademicSessionOptions(): Promise<AcademicSessionOption[]> {
  const response = await axiosInstance.get('/academic-sessions', {
    params: { status: 'ACTIVE' },
  })

  const items: unknown[] = Array.isArray(response.data?.data) ? response.data.data : []

  return items.map((item, index) => {
    const record = item as Record<string, unknown>
    return {
      label:
        typeof record.label === 'string'
          ? record.label
          : typeof record.name === 'string'
            ? record.name
            : `Session ${index + 1}`,
      value:
        typeof record.value === 'string'
          ? record.value
          : typeof record._id === 'string'
            ? record._id
            : `session-${index}`,
    }
  })
}

export async function createStudent(payload: StudentCreatePayload): Promise<unknown> {
  const response = await axiosInstance.post('/students', payload)
  return response.data
}

type NextStudentIdResponse = {
  data: {
    studentId: string
  }
}

export async function fetchNextStudentId(
  classId: string
): Promise<string> {
  const response = await axiosInstance.get<NextStudentIdResponse>(
    `/students/next-id?classId=${classId}`
  )

  // yahan sirf string return karna simple hai
  return response.data.data.studentId
}

export function mapStudentFormToPayload(values: StudentFormValues): StudentCreatePayload {
  return {
    fullName: values.fullName.trim(),
    studentId: values.studentId?.trim(),
    dateOfBirth: values.dateOfBirth,
    admissionDate: values.admissionDate,
    academicSessionId: values.academicSessionId,
    classId: values.classId,
    section: values.section.trim(),
    gender: values.gender as 'MALE' | 'FEMALE' | 'OTHER',
    lastYearBalance: toNumberValue(values.lastYearBalance, 0),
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


export async function updateStudent(
  studentId: string,
  payload: StudentCreatePayload,
): Promise<unknown> {
  const updatePayload: Omit<StudentCreatePayload, 'studentId'> & { studentId?: string } = {
    ...payload,
  }
  delete updatePayload.studentId

  const response = await axiosInstance.patch(`/students/${studentId}`, updatePayload)
  return response.data
}
