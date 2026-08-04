// ─────────────────────────────────────────────────────────────────────────────
// schoolApi.payment.ts
// ─────────────────────────────────────────────────────────────────────────────
import axiosInstance from './axiosInstance'

// ── Enums ─────────────────────────────────────────────────────────────────────

export const PAYMENT_MODES = {
  CASH: 'CASH',
  UPI: 'UPI',
  CARD: 'CARD',
  BANK_TRANSFER: 'BANK_TRANSFER',
  CHEQUE: 'CHEQUE',
} as const

export type PaymentMode = (typeof PAYMENT_MODES)[keyof typeof PAYMENT_MODES]

// Exact mirror of backend paymentStatuses enum
export const PAYMENT_STATUSES = {
  SUCCESS: 'SUCCESS',
  UNALLOCATED: 'UNALLOCATED',
  PARTIAL_ALLOCATED: 'PARTIAL_ALLOCATED',
  REVERSED: 'REVERSED',
} as const

export type PaymentStatus = (typeof PAYMENT_STATUSES)[keyof typeof PAYMENT_STATUSES]

// ── Shapes ────────────────────────────────────────────────────────────────────

export interface CreatePaymentPayload {
  studentId: string        // MongoDB _id — required
  assignmentId?: string
  paymentDate: string      // "YYYY-MM-DD" — required
  paymentMode: PaymentMode // required
  amountReceived: number   // net amount after discount — required
  discountAmount?: number
  discountType?: 'FLAT' | 'PERCENTAGE'
  discountValue?: number
  referenceNumber?: string // cheque number / UTR — optional
  transactionId?: string   // optional
  notes?: string           // optional
  // NOT sent from frontend:
  // academicSessionId → backend derives from student record
  // classId           → backend derives from student record
  // collectedBy       → backend sets from req.auth
  // paymentStatus     → backend computes from allocation result
}

// populated fields can be object or string depending on context
export interface PaymentTransactionRecord {
  _id: string
  receiptNumber: string
  studentId:  { _id: string; fullName?: string; parentName?:string }
  academicSessionId: string | { _id: string; name?: string }
  classId: string | { _id: string; name?: string }
  paymentDate: string
  paymentMode: PaymentMode
  transactionId: string
  referenceNumber: string
  amountReceived: number
  discountAmount?: number
  discountType?: 'FLAT' | 'PERCENTAGE' | 'NONE'
  discountValue?: number
  amountAllocated: number
  amountUnallocated: number
  paymentStatus: PaymentStatus
  collectedBy: string | { _id: string; name?: string }
  notes: string
  reversalReason?: string
  reversedAt?: string | null
  createdAt: string
  receiptSummary?: {
    totalFee: number
    lastYearBalance: number
    totalDiscount: number
    netFee: number
    remainingBeforePayment: number
    amountReceived: number
    discountApplied: number
    amountSettled: number
    remainingAfterPayment: number
  }
  allocations?: {
    _id: string
    allocationHead?: 'COMPONENT' | 'LAST_YEAR_BALANCE'
    assignmentComponentId:
      | string
      | null
      | { _id: string; componentName?: string; feeComponentId?: { name?: string } | string }
    allocatedAmount: number
  }[]
}

// ── Internal API response wrappers (sendSuccess shape) ───────────────────────

interface ApiResponse<T> {
  success: boolean
  data: T
  message: string
}

export interface AvailableClass {
  _id: string
  name?: string
}

interface PaginatedApiResponse<T> {
  success: boolean
  data: T[]
  message: string
  meta: {
    page: number
    limit: number
    total: number
    totalPages: number
    availableClasses?: AvailableClass[]
  }
  
}

export interface FeeAssignmentFilters {
  search?: string
  classId?: string
  status?: string  | string[]      // 'PENDING' | 'PARTIAL' | 'OVERDUE' | 'all'
  transport?: string
  page?: number
  limit?: number
}

interface CreatePaymentApiData {
  payment: PaymentTransactionRecord
  affectedAssignmentIds: string[]
}

export interface PendingFeeAssignmentsResult {
  items: FeeAssignmentRecord[]
  availableClasses: AvailableClass[]
  total: number
  page: number
  limit: number
  totalPages: number
}

// ── API calls ─────────────────────────────────────────────────────────────────

/**
 * POST /payments
 */
export async function createPayment(
  payload: CreatePaymentPayload,
): Promise<PaymentTransactionRecord> {
  const { data } = await axiosInstance.post<ApiResponse<CreatePaymentApiData>>(
    '/payments',
    payload,
  )
  return data.data.payment
}

/**
 * GET /payments?paymentDate=YYYY-MM-DD&limit=100
 * Used for "Collections Today" metric card.
 */
export async function getPaymentsByDate(
  date: string,
): Promise<PaymentTransactionRecord[]> {
  const { data } = await axiosInstance.get<PaginatedApiResponse<PaymentTransactionRecord>>(
    '/payments',
    { params: { paymentDate: date, limit: 100 } },
  )
  return Array.isArray(data.data) ? data.data : []
}

export async function reversePayment(
  paymentTransactionId: string,
  reason: string,
): Promise<PaymentTransactionRecord> {
  const { data } = await axiosInstance.post<ApiResponse<PaymentTransactionRecord>>(
    `/payments/${paymentTransactionId}/reverse`,
    { reason },
  )
  return data.data
}

// StudentFeeAssignment ka shape (jo Fee Collection page ko chahiye)
export interface FeeAssignmentRecord {
  _id: string
  studentId: {
    _id: string
    fullName: string
    studentId: string        // e.g. STU002
    className?: string
    section?: string
    parentContact?: string
    parentName?: string
    transportOpted?: boolean
    classId?: string | { _id: string; name?: string }
  }
  classId: string | { _id: string; name?: string }
  feeStructureId: string | { _id: string; name?: string }
  academicSessionId: string | { _id: string; name?: string }
  amountDue: number          // ✅ live — payment ke baad sahi value
  amountPaid: number
  discountAmount?: number
  netAmount: number
  grossAmount: number
  status: 'PENDING' | 'PARTIAL' | 'OVERDUE' | 'PAID'
  dueDate?: string
  lastPaymentDate?: string
lastYearBalance?: number
}

/**
 * GET /student-fee-assignments?status=PENDING,PARTIAL,OVERDUE&limit=200
 * Fee Collection page ke liye — live amountDue with populated student info.
 */
export async function getPendingFeeAssignments(
  filters: FeeAssignmentFilters = {},
): Promise<PendingFeeAssignmentsResult> {
  const { search, classId, status, transport, page = 1, limit = 100 } = filters

  const statusParam =
    !status || status === 'all'
      ? ['PENDING', 'PARTIAL', 'OVERDUE']
      : Array.isArray(status)
        ? status
        : [status]

  const { data } = await axiosInstance.get<PaginatedApiResponse<FeeAssignmentRecord>>(
    '/student-fee-assignments',
    {
      params: {
        ...(search && { search }),
        ...(classId && { classId }),
        ...(transport && { transport }),
        status: statusParam.join(','),
        page,
        limit,
      },
      // optional if needed in your axios setup
      // paramsSerializer: (params) => qs.stringify(params, { arrayFormat: 'repeat' }),
    },
  )

  return {
    items: Array.isArray(data.data) ? data.data : [],
    availableClasses: data.meta?.availableClasses ?? [],
    total: data.meta?.total ?? 0,
    page: data.meta?.page ?? page,
    limit: data.meta?.limit ?? limit,
    totalPages: data.meta?.totalPages ?? 1,
  }
}
