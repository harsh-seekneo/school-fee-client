// ─────────────────────────────────────────────────────────────────────────────
// PaymentSuccessModal.tsx
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect } from 'react'
import { Download } from 'lucide-react'
import {
  PAYMENT_MODES,
  PAYMENT_STATUSES,
  type PaymentTransactionRecord,
} from '../../services/schoolApi.payment'
import type { ReceiptData } from '../receipt/generateReceiptHTML'
import { printReceipt } from '../receipt/printReceipt'

// ── Types ─────────────────────────────────────────────────────────────────────

interface Props {
  studentName: string
  studentDisplayId: string
  classSection: string
    fatherName: string
  transaction: PaymentTransactionRecord
  remainingBalance: number
  onClose: () => void
}

// ── Constants ─────────────────────────────────────────────────────────────────

const MODE_LABELS: Record<string, string> = {
  [PAYMENT_MODES.CASH]: 'Cash',
  [PAYMENT_MODES.UPI]: 'UPI',
  [PAYMENT_MODES.CARD]: 'Card',
  [PAYMENT_MODES.BANK_TRANSFER]: 'Bank Transfer',
  [PAYMENT_MODES.CHEQUE]: 'Cheque',
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function toINR(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)
}

function formatDate(value: string | Date): string {
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function PaymentSuccessModal({
  studentName,
  studentDisplayId,
  classSection,
  fatherName,
  transaction,
  remainingBalance,
  onClose,
}: Props) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  // Backend-computed status — not frontend guess
  const modeLabel =
    MODE_LABELS[transaction.paymentMode] ?? transaction.paymentMode
  const receiptSummary = transaction.receiptSummary
  const discountApplied = receiptSummary?.discountApplied ?? transaction.discountAmount ?? 0
  const amountSettled =
    receiptSummary?.amountSettled ?? transaction.amountAllocated + discountApplied
  const finalRemainingBalance =
    receiptSummary?.remainingAfterPayment ?? remainingBalance
  const isFullyPaid =
    transaction.paymentStatus === PAYMENT_STATUSES.SUCCESS &&
    transaction.amountUnallocated === 0 &&
    finalRemainingBalance === 0

  // ── Download receipt ──────────────────────────────────────────────────────

  const handlePrint = () => {
  const balanceBeforePayment =
    receiptSummary?.remainingBeforePayment ?? amountSettled + finalRemainingBalance
  const totalFee = receiptSummary?.totalFee ?? balanceBeforePayment
  const data: ReceiptData = {
    // School Info — abhi hardcode, baad mein Settings se
    schoolName: 'Akshara Public School',
    schoolLocation: 'Kavadimatti',
    schoolPhone: '8970849999',
    schoolEmail: 'aksharapublicschool@gmail.com',
    schoolWebsite: 'aksharapublicschool.in',
    schoolLogoUrl: '/logo.png',          // apna logo path
    sessionTitle: 'School Fee 26-27',

    // Student
    receiptNumber: transaction.receiptNumber,
    paymentMode: transaction.paymentMode,
    classSection: classSection || 'N/A',
    studentName: studentName,
    fatherName: fatherName || 'N/A',
    paymentDate: transaction.paymentDate,

    feeBreakdown: [
      ...(transaction.allocations?.filter((allocation) => allocation.allocatedAmount > 0).map((allocation) => {
        if (allocation.allocationHead === 'LAST_YEAR_BALANCE') {
          return { label: 'Last Year Balance', amount: allocation.allocatedAmount }
        }

        const component = allocation.assignmentComponentId
        const label =
          !component
            ? 'Fee Component'
            : typeof component === 'string'
            ? 'Fee Component'
            : component.componentName ||
              (typeof component.feeComponentId === 'object'
                ? component.feeComponentId.name
                : '') ||
              'Fee Component'

        return { label, amount: allocation.allocatedAmount }
      }) ?? []),
    ],
    totalFee,
    lastYearBalance: receiptSummary?.lastYearBalance ?? 0,
    remainingBeforePayment: balanceBeforePayment,
    discountApplied,
    amountSettled,
    amountPaid: transaction.amountReceived,
    remainingBalance: finalRemainingBalance,

    // Transaction ref
    transactionRef: transaction.transactionId || transaction.referenceNumber || '—',
  }

  printReceipt(data)
}

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="success-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="w-full max-w-[400px] rounded-2xl bg-white shadow-[0_20px_60px_rgba(0,0,0,0.15)]">

        {/* Success icon */}
        <div className="flex flex-col items-center px-6 pt-8 pb-5 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border-[3px] border-[#22c55e]">
            <svg
              className="h-7 w-7 text-[#22c55e]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 6L9 17l-5-5" />
            </svg>
          </div>
          <h2
            id="success-modal-title"
            className="text-[18px] font-bold text-[#111827]"
          >
            Payment Successful!
          </h2>
          <p className="mt-1 text-[12px] text-[#9ca3af]">
            Fee payment has been recorded successfully
          </p>
        </div>

        <div className="mx-6 border-t border-[#f0f1f4]" />

        {/* Receipt body */}
        <div className="px-6 py-5 space-y-1">
          <p className="text-[10px] font-medium uppercase tracking-wider text-[#9ca3af]">
            Student Details
          </p>
          <p className="text-[14px] font-semibold text-[#111827]">
            {studentName}
          </p>
          <p className="pb-3 text-[12px] text-[#9ca3af]">{studentDisplayId}</p>

          <div className="border-t border-[#f0f1f4] pt-3 space-y-2.5">
            <ReceiptRow
              label="Amount Received"
              value={
                <span className="text-[18px] font-bold text-[#22c55e]">
                  {toINR(transaction.amountReceived)}
                </span>
              }
            />
            {discountApplied > 0 && (
              <ReceiptRow
                label="Discount Applied"
                value={
                  <span className="font-semibold text-[#dc2626]">
                    -{toINR(discountApplied)}
                  </span>
                }
              />
            )}
            {discountApplied > 0 && (
              <ReceiptRow
                label="Total Fee Settled"
                value={
                  <span className="font-semibold text-[#2563eb]">
                    {toINR(amountSettled)}
                  </span>
                }
              />
            )}
            <ReceiptRow
              label="Payment Mode"
              value={
                <span className="font-semibold text-[#111827]">
                  {modeLabel}
                </span>
              }
            />
            <ReceiptRow
              label="Payment Date"
              value={
                <span className="font-semibold text-[#111827]">
                  {formatDate(transaction.paymentDate)}
                </span>
              }
            />
            <ReceiptRow
              label="Receipt ID"
              value={
                <span className="font-mono text-[12px] font-semibold text-[#111827]">
                  {transaction.receiptNumber}
                </span>
              }
            />
          </div>
        </div>

        {/* Remaining balance */}
        <div
          className={`mx-6 mb-5 rounded-xl border px-4 py-3.5 transition-colors
            ${
              isFullyPaid
                ? 'border-[#bbf7d0] bg-[#f0fdf4]'
                : 'border-[#fecaca] bg-[#fef2f2]'
            }`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p
                className={`text-[12px] font-medium ${
                  isFullyPaid ? 'text-[#15803d]' : 'text-[#ef4444]'
                }`}
              >
                Remaining Balance
              </p>
              <p
                className={`mt-0.5 text-[11px] ${
                  isFullyPaid ? 'text-[#15803d]' : 'text-[#ef4444]'
                }`}
              >
                {isFullyPaid
                  ? 'All fees have been paid for this student!'
                  : 'Partial payment recorded.'}
              </p>
            </div>
            <p
              className={`text-[20px] font-bold ${
                isFullyPaid ? 'text-[#15803d]' : 'text-[#ef4444]'
              }`}
            >
              {toINR(finalRemainingBalance)}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 px-6 pb-6">
          <button
            type="button"
            onClick={handlePrint}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-[#e5e7eb] bg-white text-[13px] font-medium text-[#374151] hover:bg-[#f9fafb] transition-colors"
          >
            <Download className="h-4 w-4" />
            Print Receipt
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-11 rounded-xl bg-[#2f66e0] text-[13px] font-medium text-white hover:bg-[#2558c8] transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Receipt Row ───────────────────────────────────────────────────────────────

function ReceiptRow({
  label,
  value,
}: {
  label: string
  value: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[12px] text-[#6b7280]">{label}</span>
      <span className="text-[12px]">{value}</span>
    </div>
  )
}
