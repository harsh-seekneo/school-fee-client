// ─────────────────────────────────────────────────────────────────────────────
// FeeCollectionPage.tsx
// ─────────────────────────────────────────────────────────────────────────────
import { type ReactNode, useEffect, useMemo, useState } from 'react'
import {
  Banknote,
  CalendarCheck2,
  CircleDollarSign,
  CreditCard,
  Download,
  RotateCcw,
  Search,
} from 'lucide-react'
import DashboardLayout from '../components/layout/DashboardLayout'
import { formatCurrency } from '../services/schoolApi'
import {
  getPendingFeeAssignments,
  getPaymentsByDate,
  type FeeAssignmentRecord,
  type PaymentTransactionRecord,
} from '../services/schoolApi.payment'
import PaymentEntryModal from '../components/feecollection/PaymentEntryModal'
import PaymentSuccessModal from '../components/feecollection/PaymentSuccessModal'
import { exportElementToPdf } from '../utils/exportUtils'

// ── Types ─────────────────────────────────────────────────────────────────────

type FeeStatusFilter = 'all' | 'PENDING' | 'PARTIAL' | 'OVERDUE'

const FEE_STATUS_LABELS: Record<FeeStatusFilter, string> = {
  all: 'All Pending',
  PENDING: '100% Pending',
  PARTIAL: 'Partial Paid',
  OVERDUE: 'Overdue',
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function todayISO(): string {
  return new Date().toISOString().split('T')[0] ?? ''
}

function escapeCsv(value: string | number): string {
  const text = String(value ?? '')
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

// studentId populated object se string id nikalo
function resolveStudentMongoId(
  studentId: FeeAssignmentRecord['studentId'],
): string {
  if (typeof studentId === 'string') return studentId
  return studentId._id
}

// populated studentId se name nikalo
function resolveStudentName(
  studentId: FeeAssignmentRecord['studentId'],
): string {
  if (typeof studentId === 'string') return ''
  return studentId.fullName
}

// populated studentId se display ID nikalo (e.g. STU002)
function resolveStudentDisplayId(
  studentId: FeeAssignmentRecord['studentId'],
): string {
  if (typeof studentId === 'string') return ''
  return studentId.studentId
}

function resolveClassName(assignment: FeeAssignmentRecord): string {
  if (typeof assignment.studentId === 'string') return ''
  const cls = assignment.studentId.className ?? ''
  const sec = assignment.studentId.section ?? ''
  return sec ? `${cls}-${sec}` : cls
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function FeeCollectionPage() {
  const [assignments, setAssignments] = useState<FeeAssignmentRecord[]>([])
  const [collectionsToday, setCollectionsToday] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [searchTerm, setSearchTerm] = useState('')
  const [classFilter, setClassFilter] = useState('')
  const [feeStatusFilter, setFeeStatusFilter] = useState<FeeStatusFilter>('all')
  const [transportFilter, setTransportFilter] = useState('')

  const [selectedAssignment, setSelectedAssignment] =
    useState<FeeAssignmentRecord | null>(null)
  const [completedTransaction, setCompletedTransaction] =
    useState<PaymentTransactionRecord | null>(null)
  const [remainingAfterPayment, setRemainingAfterPayment] = useState(0)

  // success modal ke liye student info store karo
  // (selectedAssignment null ho jaata hai before success modal opens)
  const [successStudentName, setSuccessStudentName] = useState('')
  const [successStudentDisplayId, setSuccessStudentDisplayId] = useState('')
  const [successClassSection, setSuccessClassSection] = useState('')
  const [successFatherName, setSuccessFatherName] = useState('')

  // ── Load ────────────────────────────────────────────────────────────────

  useEffect(() => {
    const load = async () => {
      try {
        setIsLoading(true)
        setError(null)
        const [assignmentData, todayPayments] = await Promise.all([
          getPendingFeeAssignments(),
          getPaymentsByDate(todayISO()).catch(
            () => [] as PaymentTransactionRecord[],
          ),
        ])
        setAssignments(assignmentData)
        setCollectionsToday(
          todayPayments.reduce((sum, p) => sum + (p.amountReceived ?? 0), 0),
        )
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : 'Unable to load fee data.',
        )
      } finally {
        setIsLoading(false)
      }
    }
    void load()
  }, [])

  // ── Derived ──────────────────────────────────────────────────────────────

  const classOptions = useMemo(() => {
    const seen = new Set<string>()
    const options: string[] = []
    for (const a of assignments) {
      if (typeof a.studentId !== 'string') {
        const cls = a.studentId?.className ?? ''
        if (cls && !seen.has(cls)) {
          seen.add(cls)
          options.push(cls)
        }
      }
    }
    return options
  }, [assignments])

  const filteredAssignments = useMemo(() => {
    return assignments.filter((a) => {
      const name =
        typeof a.studentId === 'string' ? '' : a.studentId?.fullName
      const displayId =
        typeof a.studentId === 'string' ? '' : a.studentId?.studentId
      const className =
        typeof a.studentId === 'string' ? '' : (a.studentId?.className ?? '')
      const transport =
        typeof a.studentId === 'string' ? '' : (a.studentId?.transport ?? '')

      const matchesSearch = `${name} ${displayId}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
      const matchesClass = classFilter ? className === classFilter : true
      const matchesTransport = transportFilter
        ? transport === transportFilter
        : true
      const matchesStatus =
        feeStatusFilter === 'all' ? true : a.status === feeStatusFilter

      return matchesSearch && matchesClass && matchesTransport && matchesStatus
    })
  }, [assignments, searchTerm, classFilter, feeStatusFilter, transportFilter])

  const totalPendingAmount = useMemo(
    () => filteredAssignments.reduce((sum, a) => sum + (a.amountDue ?? 0), 0),
    [filteredAssignments],
  )

  // ── Handlers ─────────────────────────────────────────────────────────────

  const handleReset = () => {
    setSearchTerm('')
    setClassFilter('')
    setFeeStatusFilter('all')
    setTransportFilter('')
  }

  const handleExport = () => {
    const rows = filteredAssignments.map((assignment) => ({
      studentId: resolveStudentDisplayId(assignment.studentId),
      studentName: resolveStudentName(assignment.studentId),
      classSection: resolveClassName(assignment),
      parentContact:
        typeof assignment.studentId === 'string'
          ? ''
          : assignment.studentId.parentContact ?? '',
      status: assignment.status,
      grossAmount: assignment.grossAmount,
      discountAmount: assignment.discountAmount ?? 0,
      netAmount: assignment.netAmount,
      amountPaid: assignment.amountPaid,
      amountDue: assignment.amountDue,
      dueDate: assignment.dueDate ?? '',
    }))

    const headers = [
      'Student ID',
      'Student Name',
      'Class',
      'Parent Contact',
      'Status',
      'Gross Amount',
      'Discount Amount',
      'Net Amount',
      'Amount Paid',
      'Amount Due',
      'Due Date',
    ]

    const csv = [
      headers.map(escapeCsv).join(','),
      ...rows.map((row) =>
        [
          row.studentId,
          row.studentName,
          row.classSection,
          row.parentContact,
          row.status,
          row.grossAmount,
          row.discountAmount,
          row.netAmount,
          row.amountPaid,
          row.amountDue,
          row.dueDate,
        ].map(escapeCsv).join(','),
      ),
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `fee-collection-${todayISO()}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleExportPdf = () => {
    const container = document.getElementById('fee-collection-export-area')
    if (!container) return

    try {
      exportElementToPdf(container, 'Fee Collection')
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Unable to export PDF.')
    }
  }

  const handleCollect = (assignment: FeeAssignmentRecord) => {
    // student info pehle se store karo — success modal ke liye
    setSuccessStudentName(resolveStudentName(assignment.studentId))
    setSuccessStudentDisplayId(resolveStudentDisplayId(assignment.studentId))
    setSuccessClassSection(resolveClassName(assignment))
    setSuccessFatherName(
      typeof assignment.studentId === 'string'
        ? ''
        : assignment.studentId.parentName ?? '',
    )
    setSelectedAssignment(assignment)
  }

  const handlePaymentSuccess = (txn: PaymentTransactionRecord) => {
    const previousBalance = selectedAssignment?.amountDue ?? 0

    // amountAllocated is cash applied; discountAmount is fee waived.
    const remainingBalance = Math.max(
      0,
      previousBalance - txn.amountAllocated - (txn.discountAmount ?? 0),
    )

    setRemainingAfterPayment(remainingBalance)
    setCompletedTransaction(txn)

    // Optimistic update — amountDue update karo + fully paid hata do
    setAssignments((prev) =>
      prev
        .map((a) =>
          a._id === selectedAssignment?._id
            ? {
                ...a,
                amountDue: remainingBalance,
                status:
                  remainingBalance === 0
                    ? ('PAID' as const)
                    : a.status,
              }
            : a,
        )
        .filter((a) => a.amountDue > 0),
    )

    setCollectionsToday((prev) => prev + txn.amountReceived)
    setSelectedAssignment(null)
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <DashboardLayout
      title="Fee Collection"
      subtitle="Quick access to collect pending fees from students"
    >
      <div className="space-y-5">

        {/* Metric cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <MetricCard
            title="Total Pending Students"
            value={String(filteredAssignments.length)}
            icon={<CircleDollarSign className="h-3.5 w-3.5 text-[#f87171]" />}
          />
          <MetricCard
            title="Total Pending Amount"
            value={formatCurrency(totalPendingAmount)}
            icon={<Banknote className="h-3.5 w-3.5 text-[#ef4444]" />}
            valueClassName="text-[#ef4444]"
          />
          <MetricCard
            title="Collections Today"
            value={formatCurrency(collectionsToday)}
            icon={<CalendarCheck2 className="h-3.5 w-3.5 text-[#22c55e]" />}
            valueClassName="text-[#22c55e]"
          />
        </div>

        {/* Student table card */}
        <div
          id="fee-collection-export-area"
          className="rounded-xl border border-[#e8e8ee] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
        >

          {/* Header */}
          <div className="flex items-center justify-between px-4 py-4">
            <h2 className="text-[15px] font-semibold text-[#111827]">
              Pending Fee Students ({filteredAssignments.length})
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex h-9 items-center gap-2 rounded-md border border-[#e5e7eb] bg-white px-3 text-[11px] font-medium text-[#6b7280] hover:bg-[#f9fafb] transition-colors"
              >
                Export CSV
                <Download className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleExportPdf}
                className="inline-flex h-9 items-center gap-2 rounded-md border border-[#e5e7eb] bg-white px-3 text-[11px] font-medium text-[#6b7280] hover:bg-[#f9fafb] transition-colors"
              >
                Export PDF
                <Download className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="border-t border-[#f0f1f4] px-3 py-3">
            <div className="flex flex-wrap items-center gap-2">

              <div className="relative min-w-[200px] flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9ca3af]" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by name or ID..."
                  className="h-10 w-full rounded-md border border-[#e5e7eb] bg-white pl-9 pr-3 text-[12px] text-[#111827] outline-none placeholder:text-[#9ca3af] focus:border-[#2f66e0] transition-colors"
                />
              </div>

              <select
                value={feeStatusFilter}
                onChange={(e) =>
                  setFeeStatusFilter(e.target.value as FeeStatusFilter)
                }
                className="h-10 min-w-[130px] rounded-md border border-[#e5e7eb] bg-white px-3 text-[12px] text-[#374151] outline-none focus:border-[#2f66e0] transition-colors"
              >
                {(
                  Object.entries(FEE_STATUS_LABELS) as [
                    FeeStatusFilter,
                    string,
                  ][]
                ).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>

              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="h-10 min-w-[90px] rounded-md border border-[#e5e7eb] bg-white px-3 text-[12px] text-[#374151] outline-none focus:border-[#2f66e0] transition-colors"
              >
                <option value="">Class</option>
                {classOptions.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>

              <select
                value={transportFilter}
                onChange={(e) => setTransportFilter(e.target.value)}
                className="h-10 min-w-[100px] rounded-md border border-[#e5e7eb] bg-white px-3 text-[12px] text-[#374151] outline-none focus:border-[#2f66e0] transition-colors"
              >
                <option value="">Transport</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md border border-[#e5e7eb] bg-white px-3 text-[12px] text-[#6b7280] hover:bg-[#f9fafb] transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="border-t border-[#f0f1f4] bg-[#fff7ed] px-4 py-3 text-[12px] text-[#c2410c]">
              {error}
            </div>
          )}

          {/* List */}
          <div className="border-t border-[#f0f1f4]">
            {isLoading ? (
              <StudentListSkeleton />
            ) : filteredAssignments.length > 0 ? (
              filteredAssignments.map((assignment) => (
                <AssignmentRow
                  key={assignment._id}
                  assignment={assignment}
                  onCollect={() => handleCollect(assignment)}
                />
              ))
            ) : (
              <EmptyState />
            )}
          </div>
        </div>
      </div>

      {/* Payment Entry Modal */}
      {selectedAssignment !== null && (
        <PaymentEntryModal
          studentName={resolveStudentName(selectedAssignment.studentId)}
          studentDisplayId={resolveStudentDisplayId(selectedAssignment.studentId)}
          studentMongoId={resolveStudentMongoId(selectedAssignment.studentId)}
          assignmentId={selectedAssignment._id}
          className={resolveClassName(selectedAssignment)}
          pendingAmount={selectedAssignment.amountDue}
          lastYearBalance={selectedAssignment.lastYearBalance}
          onSuccess={handlePaymentSuccess}
          onClose={() => setSelectedAssignment(null)}
        />
      )}

      {/* Payment Success Modal */}
      {completedTransaction !== null && (
        <PaymentSuccessModal
          studentName={successStudentName}
          studentDisplayId={successStudentDisplayId}
          classSection={successClassSection}
          fatherName={successFatherName}
          transaction={completedTransaction}
          remainingBalance={remainingAfterPayment}
          onClose={() => setCompletedTransaction(null)}
        />
      )}
    </DashboardLayout>
  )
}

// ── Assignment Row ─────────────────────────────────────────────────────────────

const STATUS_BADGE: Record<
  FeeAssignmentRecord['status'],
  { label: string; className: string }
> = {
  PENDING: {
    label: 'Pending',
    className: 'border-[#fecaca] bg-[#fff1f2] text-[#ef4444]',
  },
  PARTIAL: {
    label: 'Partial',
    className: 'border-[#fed7aa] bg-[#fff7ed] text-[#f97316]',
  },
  OVERDUE: {
    label: 'Overdue',
    className: 'border-[#fca5a5] bg-[#fef2f2] text-[#dc2626]',
  },
  PAID: {
    label: 'Paid',
    className: 'border-[#bbf7d0] bg-[#f0fdf4] text-[#16a34a]',
  },
}

function AssignmentRow({
  assignment,
  onCollect,
}: {
  assignment: FeeAssignmentRecord
  onCollect: () => void
}) {
  const name =
    typeof assignment.studentId === 'string'
      ? '—'
      : assignment.studentId?.fullName

  const displayId =
    typeof assignment.studentId === 'string'
      ? '—'
      : assignment.studentId?.studentId

  const className =
    typeof assignment.studentId === 'string'
      ? '—'
      : `${assignment.studentId?.className ?? ''}${
          assignment.studentId?.section
            ? `-${assignment.studentId?.section}`
            : ''
        }`

  const contact =
    typeof assignment.studentId === 'string'
      ? '—'
      : (assignment.studentId?.parentContact ?? '—')

  const badge = STATUS_BADGE[assignment.status] ?? STATUS_BADGE.PENDING

  return (
    <div className="flex flex-col gap-4 border-b border-[#f3f4f6] px-4 py-4 last:border-b-0 lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-[14px] font-semibold text-[#111827]">{name}</h3>
          <span
            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${badge.className}`}
          >
            {badge.label}
          </span>
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] text-[#9ca3af]">
          <span>{displayId}</span>
          <span className="text-[#d1d5db]">•</span>
          <span>{className}</span>
          <span className="text-[#d1d5db]">•</span>
          <span>{contact}</span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 lg:min-w-[260px] lg:justify-end">
        <div className="text-right">
          <p className="text-[10px] font-medium text-[#9ca3af]">
            Pending Amount
          </p>
          <p className="mt-0.5 text-[24px] font-bold leading-none tracking-tight text-[#ef4444]">
            {formatCurrency(assignment.amountDue)}
          </p>
        </div>
        <button
          type="button"
          onClick={onCollect}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-[#2f66e0] px-4 text-[12px] font-medium text-white hover:bg-[#2558c8] active:bg-[#1e4ab5] transition-colors"
        >
          <CreditCard className="h-4 w-4" />
          Collect Payment
        </button>
      </div>
    </div>
  )
}

// ── Skeleton ──────────────────────────────────────────────────────────────────

function StudentListSkeleton() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="flex items-center justify-between border-b border-[#f3f4f6] px-4 py-4 last:border-b-0"
          aria-hidden="true"
        >
          <div className="flex-1 space-y-2">
            <div className="h-4 w-36 animate-pulse rounded bg-[#f3f4f6]" />
            <div className="h-3 w-56 animate-pulse rounded bg-[#f3f4f6]" />
          </div>
          <div className="flex items-center gap-4">
            <div className="h-7 w-24 animate-pulse rounded bg-[#f3f4f6]" />
            <div className="h-10 w-36 animate-pulse rounded-md bg-[#f3f4f6]" />
          </div>
        </div>
      ))}
    </>
  )
}

// ── Empty State ───────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#f3f4f6] text-[#d1d5db]">
        <CircleDollarSign className="h-6 w-6" />
      </div>
      <p className="text-[13px] font-medium text-[#374151]">
        No pending students found
      </p>
      <p className="mt-1 text-[12px] text-[#9ca3af]">
        Try adjusting your filters or search term.
      </p>
    </div>
  )
}

// ── Metric Card ───────────────────────────────────────────────────────────────

function MetricCard({
  title,
  value,
  icon,
  valueClassName = 'text-[#111827]',
}: {
  title: string
  value: string
  icon: ReactNode
  valueClassName?: string
}) {
  return (
    <div className="rounded-xl border border-[#e8e8ee] bg-white px-4 py-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div className="mb-3 flex items-start justify-between">
        <p className="text-[10px] font-medium text-[#9ca3af]">{title}</p>
        {icon}
      </div>
      <p
        className={`text-[28px] font-semibold leading-none tracking-[-0.03em] ${valueClassName}`}
      >
        {value}
      </p>
    </div>
  )
}
