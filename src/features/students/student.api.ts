import axiosInstance from '../../services/axiosInstance'
import type {
  StudentClassOption,
  StudentListItem,
  StudentsListFilters,
  StudentsListResponseData,
  StudentsPagination,
} from './student.types'

function toStringValue(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function toNumberValue(value: unknown, fallback = 0): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function normalizeFeeStatus(value: unknown): StudentListItem['feeStatus'] {
  if (value === 'PAID' || value === 'PENDING' || value === 'PARTIAL' || value === 'OVERDUE') {
    return value
  }

  return 'PENDING'
}

export function formatClassName(className?: string) {
  if (!className) return 'N/A'

  return className.replace(/^Class\s*/i, '').trim()
}

function normalizeStudentItems(items: unknown): StudentListItem[] {
  if (!Array.isArray(items)) return []

  return items.map((student, index) => ({
    id: toStringValue(student?._id || student?.id, `student-${index}`),
    studentId: toStringValue(student?.studentId, 'N/A'),
    fullName: toStringValue(student?.fullName, 'Unknown Student'),
    className: toStringValue(formatClassName(student?.className || student?.classId?.name), 'N/A'),
    section: toStringValue(student?.section || student?.classId?.section, 'N/A'),
    parentContact: toStringValue(student?.parentContact, 'N/A'),
    parentName:toStringValue(student.parentName, 'N/A'),
    feeStatus: normalizeFeeStatus(student?.feeStatus),
    transportOpted: Boolean(student?.transportOpted),
    lastYearBalance: toNumberValue(student?.lastYearBalance, 0),
    profileStatus: toStringValue(student?.profileStatus, 'INACTIVE'),
    amountPaid: toNumberValue(student?.amountPaid, 0),
    amountDue: toNumberValue(student?.amountDue, 0),
    paymentProgressPercent: toNumberValue(student?.paymentProgressPercent, 0),
  }))
}

function normalizePagination(meta: StudentsPagination): StudentsPagination {
  if (!meta || typeof meta !== 'object') {
    return {
      page: 1,
      limit: 10,
      totalItems: 0,
      totalPages: 1,
    }
  }

  return {
    page: toNumberValue(meta?.page, 1),
    limit: toNumberValue(meta?.limit, 10),
    totalItems: toNumberValue(meta?.totalItems, 0),
    totalPages: toNumberValue(meta?.totalPages, 1),
  }
}

function normalizeClassOptions(items: unknown): StudentClassOption[] {
  if (!Array.isArray(items)) return []

  return items.map((item, index) => ({
    label: toStringValue(
      item?.label,
      `${toStringValue(item?.name, 'Class')} ${toStringValue(item?.section ? `- ${item.section}` : '', '')}`.trim()
    ),
    value: toStringValue(item?.value || item?._id, `class-${index}`),
  }))
}

export async function fetchStudentsList(
  filters: StudentsListFilters
): Promise<StudentsListResponseData> {
  const response = await axiosInstance.get('/students', {
    params: {
      search: filters.search || undefined,
      academicSessionId: filters.academicSessionId || undefined,
      classId: filters.classId || undefined,
      feeStatus: filters.feeStatus || undefined,
      feeComponentId: filters.feeComponentId || undefined,
      transportOpted: filters.transportOpted || undefined,
      page: filters.page,
      limit: filters.limit,
      sortBy: filters.sortBy,
      sortOrder: filters.sortOrder,
    },
  })

  return {
    items: normalizeStudentItems(response.data?.data),
    pagination: normalizePagination(response.data?.meta),
  }
}

export async function fetchStudentClassOptions(
  academicSessionId?: string
): Promise<StudentClassOption[]> {
  const response = await axiosInstance.get('/classes', {
    params: {
      academicSessionId: academicSessionId || undefined,
      isActive: true,
    },
  })

  return normalizeClassOptions(response.data?.data)
}

export async function deleteStudent(studentId: string, deletionRemark: string): Promise<void> {
  await axiosInstance.delete(`/students/${studentId}`, {
    data: { deletionRemark },
  })
}


export async function fetchFeeComponentOptions(): Promise<{ _id: string; name: string }[]> {
  const response = await axiosInstance.get('/fee-components')
  console.log('Fee Component Options Response:', response.data)
  return Array.isArray(response.data?.data) ? response.data.data : []
}
