// ─────────────────────────────────────────────────────────────────────────────
// report.types.ts
// ─────────────────────────────────────────────────────────────────────────────

export type AssignmentStatus = 'PENDING' | 'PARTIAL' | 'PAID' | 'OVERDUE'
export type ReportPeriod = 'today' | 'thisMonth' | 'custom'
export type PaymentMode = 'CASH' | 'CHEQUE' | 'UPI' | 'CARD' | 'BANK_TRANSFER' | 'OTHER'

export interface ReportFilterParams {
  academicSessionId?: string
  classId?: string
  studentId?: string
  studentName?: string 
  fromDate?: string
  toDate?: string
  status?: AssignmentStatus
  period?: ReportPeriod
  chartView?: 'monthly' | 'weekly'
}

// ── Pending Fees / Defaulters ─────────────────────────────────────────────────



export interface DefaulterItem {
  assignmentId: string
  studentId: string
  studentName: string
  parentName?: string
  parentContact?: string
  admissionNumber: string
  className: string
  section: string
  dueDate: string | null
  netAmount: number
  amountPaid: number
  amountDue: number
  status: AssignmentStatus
}

export interface DefaulerItemResponse {
  defaulters: DefaulterItem[]
  counts: {
    defaulters: number
    fullyPaid: number
  }[]
}
// ── Dashboard Summary ─────────────────────────────────────────────────────────

export interface AssignmentSummary {
  totalStudentsWithAssignments: number
  totalGrossAmount: number
  totalDiscountAmount: number
  totalFineAmount: number
  totalNetAmount: number
  totalPaidAmount: number
  totalDueAmount: number
}

export interface PaymentSummaryData {
  totalCollectedAmount: number
  totalAllocatedAmount: number
  totalUnallocatedAmount: number
  totalTransactions: number
}

export interface CollectionOverviewPoint {
  label: string
  amount: number
}

export interface RecentTransaction {
  id: string
  studentName: string
  parentName?: string
  parentContact?: string
  amount: number
  className: string 
  paymentMode: string
  paidAtLabel: string
}

export interface PendingFeeItem {
  id: string
  studentName: string
  className: string
  amountDue: number
}

export interface DashboardSummaryResponse {
  assignmentSummary: AssignmentSummary
  paymentSummary: PaymentSummaryData
  collectionOverview: CollectionOverviewPoint[]
  recentTransactions: RecentTransaction[]
  pendingFees: PendingFeeItem[]
}

// ── Class-wise ────────────────────────────────────────────────────────────────

export interface ClassWiseCollectionItem {
  classId: string
  className: string
  section: string
  totalStudents: number | null      // ✅ new
  totalExpected: number | null      // ✅ new
  totalCollectedAmount: number
  totalPending: number | null       // ✅ new
  totalAllocatedAmount: number
  totalUnallocatedAmount: number
  totalTransactions: number
}

export interface ClassWiseRow {
  classId: string
  displayName: string
  totalStudents: number | null
  totalExpected: number | null
  totalCollected: number
  totalPending: number | null
  collectionPercent: number | null
}

export interface TrashReportItem {
  _id: string
  entityType: string
  entityId: string
  displayName: string
  academicSessionId?: string | null
  classId?: string | null
  className?: string
  section?: string
  deletedBy?: {
    _id: string
    fullName?: string
    email?: string
  } | null
  deletedAt: string
  deletionRemark?: string
  restoredAt?: string | null
  snapshot?: unknown
  relatedSnapshots?: unknown
}

// ── API wrapper ───────────────────────────────────────────────────────────────

export interface ApiSuccess<T> {
  success: true
  data: T
  message: string
}
