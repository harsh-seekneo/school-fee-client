import axiosInstance from '../../services/axiosInstance'
import type { StudentDetailsResponseData } from './student.details.types'

function toStringValue(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function toNumberValue(value: unknown, fallback = 0): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

export async function fetchStudentDetails(studentId: string): Promise<StudentDetailsResponseData> {
  const response = await axiosInstance.get(`/students/${studentId}/details`)
  const data = response.data?.data || {}

  return {
    student: {
    _id: toStringValue(data?.student?._id),
    studentId: toStringValue(data?.student?.studentId),
    fullName: toStringValue(data?.student?.fullName),
    className: toStringValue(data?.student?.className),
    section: toStringValue(data?.student?.section),
    feeStatus: (data?.student?.feeStatus || 'PENDING') as 'PAID' | 'PARTIAL' | 'PENDING' | 'OVERDUE',
    dateOfBirth: toStringValue(data?.student?.dateOfBirth),
    admissionDate: toStringValue(data?.student?.admissionDate),
    transportRouteCode: toStringValue(data?.student?.transportRouteCode),
    parentName: toStringValue(data?.student?.parentName),
    motherName: toStringValue(data?.student?.motherName),
    parentContact: toStringValue(data?.student?.parentContact),
    motherContact: toStringValue(data?.student?.motherContact),
    addressLine: toStringValue(data?.student?.addressLine),
    city: toStringValue(data?.student?.city),
    state: toStringValue(data?.student?.state),
    postalCode: toStringValue(data?.student?.postalCode),

    // ✅ Missing fields — ye add karo
    admissionNumber: toStringValue(data?.student?.admissionNumber),
    rollNumber: toStringValue(data?.student?.rollNumber),
    academicSessionId: toStringValue(data?.student?.academicSessionId),
    classId: toStringValue(data?.student?.classId),
    gender: toStringValue(data?.student?.gender),
    batchYear: data?.student?.batchYear,
    lastYearBalance: toNumberValue(data?.student?.lastYearBalance),
    transportOpted: Boolean(data?.student?.transportOpted ?? false),
    isActive: Boolean(data?.student?.isActive ?? true),
  },
    feeSummary: {
      lastYearBalance: toNumberValue(data?.feeSummary?.lastYearBalance),
      totalFee: toNumberValue(data?.feeSummary?.totalFee),
      discountAmount: toNumberValue(data?.feeSummary?.discountAmount),
      paidAmount: toNumberValue(data?.feeSummary?.paidAmount),
      pendingAmount: toNumberValue(data?.feeSummary?.pendingAmount),
      paymentProgressPercent: toNumberValue(data?.feeSummary?.paymentProgressPercent),
    },
    paymentHistory: Array.isArray(data?.paymentHistory) ? data.paymentHistory : [],
    discounts: Array.isArray(data?.discounts) ? data.discounts : [],
    components: Array.isArray(data?.components) ? data.components : [],
  }
}