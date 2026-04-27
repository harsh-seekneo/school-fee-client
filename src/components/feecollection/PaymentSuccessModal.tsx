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

// ── Types ─────────────────────────────────────────────────────────────────────

interface Props {
  studentName: string
  studentDisplayId: string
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
  const isFullyPaid =
    transaction.paymentStatus === PAYMENT_STATUSES.SUCCESS &&
    transaction.amountUnallocated === 0

  const modeLabel =
    MODE_LABELS[transaction.paymentMode] ?? transaction.paymentMode

  // ── Download receipt ──────────────────────────────────────────────────────

  const handleDownload = () => {
    const win = window.open('', '_blank', 'width=420,height=640')
    if (!win) return

    win.document.write(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <title>Receipt ${transaction.receiptNumber}</title>
  <style>
    body{font-family:sans-serif;padding:32px;font-size:14px;color:#111;max-width:400px;margin:0 auto}
    h1{font-size:20px;margin-bottom:4px}
    .sub{color:#6b7280;margin-bottom:24px;font-size:13px}
    .section-label{font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:#9ca3af;margin-bottom:6px}
    .student-name{font-size:15px;font-weight:600;margin-bottom:2px}
    .student-id{font-size:12px;color:#9ca3af;margin-bottom:20px}
    .row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f3f4f6}
    .label{color:#6b7280}
    .value{font-weight:600}
    .amount{color:#22c55e;font-size:18px;font-weight:700}
    .balance-box{background:#f0fdf4;border:1px solid #bbf7d0;padding:14px;border-radius:10px;margin-top:20px;display:flex;justify-content:space-between;align-items:center}
    .balance-label{color:#15803d;font-size:12px;font-weight:500}
    .balance-sub{color:#15803d;font-size:11px;margin-top:3px}
    .balance-value{color:#15803d;font-size:20px;font-weight:700}
  </style>
</head>
<body>
  <h1>Payment Successful!</h1>
  <p class="sub">Fee payment has been recorded successfully</p>
  <p class="section-label">Student Details</p>
  <p class="student-name">${studentName}</p>
  <p class="student-id">${studentDisplayId}</p>
  <div class="row"><span class="label">Amount Paid</span><span class="value amount">${toINR(transaction.amountReceived)}</span></div>
  <div class="row"><span class="label">Payment Mode</span><span class="value">${modeLabel}</span></div>
  <div class="row"><span class="label">Payment Date</span><span class="value">${formatDate(transaction.paymentDate)}</span></div>
  <div class="row"><span class="label">Receipt ID</span><span class="value">${transaction.receiptNumber}</span></div>
  <div class="balance-box">
    <div>
      <p class="balance-label">Remaining Balance</p>
      <p class="balance-sub">${isFullyPaid ? 'All fees have been paid for this student!' : 'Partial payment recorded.'}</p>
    </div>
    <span class="balance-value">${toINR(remainingBalance)}</span>
  </div>
</body>
</html>`)

    win.document.close()
    win.print()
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
              label="Amount Paid"
              value={
                <span className="text-[18px] font-bold text-[#22c55e]">
                  {toINR(transaction.amountReceived)}
                </span>
              }
            />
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
              {toINR(remainingBalance)}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 px-6 pb-6">
          <button
            type="button"
            onClick={handleDownload}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-[#e5e7eb] bg-white text-[13px] font-medium text-[#374151] hover:bg-[#f9fafb] transition-colors"
          >
            <Download className="h-4 w-4" />
            Download Receipt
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