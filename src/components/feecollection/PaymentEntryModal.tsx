// ─────────────────────────────────────────────────────────────────────────────
// PaymentEntryModal.tsx
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, useRef, useState, type WheelEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { X, CreditCard, CheckCircle2 } from 'lucide-react'
import {
  PAYMENT_MODES,
  createPayment,
  type PaymentMode,
  type CreatePaymentPayload,
  type PaymentTransactionRecord,
} from '../../services/schoolApi.payment'
import { fetchStudentDetails } from '../../features/students/student.details.api'
import type { StudentPaymentHistoryItem } from '../../features/students/student.details.types'
import { formateDate } from '../../utils/formateDate'

// ── Types ─────────────────────────────────────────────────────────────────────

interface Props {
  studentName: string
  studentDisplayId: string
  studentMongoId: string
  assignmentId: string
  className: string
  pendingAmount: number
  onSuccess: (transaction: PaymentTransactionRecord) => void
  onClose: () => void
  lastYearBalance?: number
}

type DiscountType = 'fixed' | 'percentage'

const MODE_LABELS: Record<PaymentMode, string> = {
  CASH: 'Cash',
  UPI: 'UPI',
  CARD: 'Card',
  BANK_TRANSFER: 'Bank Transfer',
  CHEQUE: 'Cheque',
}

// ── Per-mode extra field config ───────────────────────────────────────────────

interface ModeFieldConfig {
  fieldKey: 'transactionId' | 'referenceNumber'
  label: string
  placeholder: string
  required: boolean
}

const MODE_FIELD_CONFIG: Partial<Record<PaymentMode, ModeFieldConfig>> = {
  [PAYMENT_MODES.CHEQUE]: {
    fieldKey: 'referenceNumber',
    label: 'Cheque Number',
    placeholder: 'Enter cheque number',
    required: true,
  },
  [PAYMENT_MODES.UPI]: {
    fieldKey: 'transactionId',
    label: 'UPI Transaction ID / UTR (Optional)',
    placeholder: 'e.g. 123456789012',
    required: false,
  },
  [PAYMENT_MODES.CARD]: {
    fieldKey: 'transactionId',
    label: 'Card Transaction ID (Optional)',
    placeholder: 'Enter transaction ID',
    required: false,
  },
  [PAYMENT_MODES.BANK_TRANSFER]: {
    fieldKey: 'transactionId',
    label: 'UTR Number (Optional)',
    placeholder: 'Enter UTR number',
    required: false,
  },
  // CASH — no extra field
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function toINR(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)
}

function todayISO(): string {
  return new Date().toISOString().split('T')[0] ?? ''
}

function preventNumberInputWheel(event: WheelEvent<HTMLInputElement>) {
  event.preventDefault()
  event.currentTarget.blur()
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function PaymentEntryModal({
  studentName,
  studentDisplayId,
  studentMongoId,
  assignmentId,
  className,
  pendingAmount,
  lastYearBalance,
  onSuccess,
  onClose,
}: Props) {
  const navigate = useNavigate()
  const [amountStr, setAmountStr] = useState(String(pendingAmount))
  const [paymentMode, setPaymentMode] = useState<PaymentMode>(PAYMENT_MODES.CASH)
  const [modeFieldValue, setModeFieldValue] = useState('')   // chequeNumber / transactionId / UTR
  const [discountType, setDiscountType] = useState<DiscountType>('fixed')
  const [discountStr, setDiscountStr] = useState('0')
  const [remarks, setRemarks] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [fieldError, setFieldError] = useState<string | null>(null)
const [paymentDate, setPaymentDate] = useState(todayISO())
  const [previousPayments, setPreviousPayments] = useState<StudentPaymentHistoryItem[]>([])
  const firstInputRef = useRef<HTMLInputElement>(null)
  const [displayDate, setDisplayDate] = useState(() => {
    const today = new Date()
    const dd = String(today.getDate()).padStart(2, '0')
    const mm = String(today.getMonth() + 1).padStart(2, '0')
    const yyyy = today.getFullYear()
    return `${dd}/${mm}/${yyyy}`
  })

  useEffect(() => {
    firstInputRef.current?.focus()
  }, [])

  useEffect(() => {
    let isMounted = true

    fetchStudentDetails(studentMongoId)
      .then((details) => {
        if (isMounted) {
          setPreviousPayments(details.paymentHistory)
        }
      })
      .catch(() => {
        if (isMounted) {
          setPreviousPayments([])
        }
      })

    return () => {
      isMounted = false
    }
  }, [studentMongoId])

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])



  // ── Derived values ────────────────────────────────────────────────────────

  const feeAmountToSettle = Math.max(0, parseFloat(amountStr) || 0)
  const discountRaw = Math.max(0, parseFloat(discountStr) || 0)

  const discountAmount =
    discountType === 'percentage'
      ? Math.min(feeAmountToSettle, (feeAmountToSettle * discountRaw) / 100)
      : Math.min(feeAmountToSettle, discountRaw)

  const netReceived = Math.max(0, feeAmountToSettle - discountAmount)
  const amountSettled = netReceived + discountAmount
  const remainingBalance = Math.max(0, pendingAmount - feeAmountToSettle)
  const isFullyPaid = remainingBalance === 0 && (netReceived > 0 || discountAmount > 0)

  const isAmountValid = feeAmountToSettle > 0 && feeAmountToSettle <= pendingAmount
  const isDiscountValid =
    discountType === 'percentage'
      ? discountRaw >= 0 && discountRaw <= 100
      : discountRaw >= 0 && discountRaw <= feeAmountToSettle

  // Current mode's extra field config
  const modeFieldConfig = MODE_FIELD_CONFIG[paymentMode] ?? null

  // ── Submit ────────────────────────────────────────────────────────────────

  const handleSubmit = async () => {
    setFieldError(null)

    if (!isAmountValid) {
      setFieldError(`Amount must be between ₹1 and ${toINR(pendingAmount)}.`)
      return
    }
    if (!isDiscountValid) {
      setFieldError('Discount value is invalid.')
      return
    }

    // Validate required mode fields
    if (modeFieldConfig?.required && modeFieldValue.trim() === '') {
      setFieldError(`Please enter the ${modeFieldConfig.label.replace(' (Optional)', '')}.`)
      return
    }

    setIsSubmitting(true)
    try {
      const payload: CreatePaymentPayload = {
        studentId: studentMongoId,
        assignmentId,
        paymentDate: paymentDate,
        paymentMode,
        amountReceived: netReceived,
        discountAmount,
        discountType:
          discountAmount > 0
            ? discountType === 'percentage'
              ? 'PERCENTAGE'
              : 'FLAT'
            : undefined,
        discountValue: discountAmount > 0 ? discountRaw : undefined,
        ...(remarks.trim() && { notes: remarks.trim() }),
      }

      // Attach correct field based on mode
      if (modeFieldConfig && modeFieldValue.trim()) {
        if (modeFieldConfig.fieldKey === 'referenceNumber') {
          payload.referenceNumber = modeFieldValue.trim()
        } else {
          payload.transactionId = modeFieldValue.trim()
        }
      }

      const result = await createPayment(payload)
      onSuccess(result)
    } catch (err: unknown) {
      setFieldError(
        err instanceof Error ? err.message : 'Payment failed. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="relative w-full max-w-[560px] rounded-2xl bg-white shadow-[0_20px_60px_rgba(0,0,0,0.15)] max-h-[90vh] overflow-y-auto">

        {/* Header */}
        <div className="flex items-start justify-between px-6 pt-6 pb-5">
          <div>
            <h2
              id="payment-modal-title"
              className="text-[16px] font-semibold text-[#111827]"
            >
              Payment Entry
            </h2>
            <p className="mt-0.5 text-[12px] text-[#9ca3af]">
              Enter payment details for fee collection
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close payment entry"
            className="ml-4 flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#6b7280] hover:bg-[#f3f4f6] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Student info banner */}
        <div className="mx-6 mb-5 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] px-4 py-3.5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[14px] font-semibold text-[#111827]">{studentName}</p>
              <p className="mt-0.5 text-[12px] text-[#9ca3af]">
                {studentDisplayId} • Class {className}
              </p>
            </div>
            <div className="text-right">

<div>
              <p className="text-[10px] font-medium text-[#9ca3af]">Pending Amount</p>
              <p className="text-[20px] font-bold leading-tight text-[#ef4444]">
                {toINR(pendingAmount-(lastYearBalance??0))}
              </p>
              </div>

              <div className='mt-2'>
              <p className="text-[10px] font-medium text-[#9ca3af]">Last Year Balance</p>
              <p className="text-[20px] font-bold leading-tight text-[#ef4444]">
                {toINR(lastYearBalance ?? 0)}
              </p>
              </div>
              
            </div>
          </div>
        </div>

        <CompactPreviousPayments
          items={previousPayments}
          onViewAll={() => navigate(`/students/${studentMongoId}`)}
        />

        {/* Form */}
        <div className="px-6 pb-6 space-y-4">
          <p className="text-[13px] font-semibold text-[#111827]">Payment Details</p>

          {/* Amount to Pay */}
          <div>
            <label
              htmlFor="pm-amount"
              className="mb-1.5 block text-[12px] font-medium text-[#374151]"
            >
              Fee Amount to Settle <span className="text-[#ef4444]">*</span>
            </label>
            <div
              className={`flex items-center rounded-lg border bg-white px-3 transition-colors
                ${isAmountValid || amountStr === ''
                  ? 'border-[#e5e7eb] focus-within:border-[#2f66e0]'
                  : 'border-[#ef4444]'}`}
            >
              <span className="mr-2 text-[13px] text-[#9ca3af]">₹</span>
              <input
                ref={firstInputRef}
                id="pm-amount"
                type="number"
                min={1}
                max={pendingAmount}
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                onWheel={preventNumberInputWheel}
                className="h-10 w-full bg-transparent text-[13px] text-[#111827] outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
            </div>
            {isAmountValid && (
              <p className="mt-1 flex items-center gap-1 text-[11px] text-[#22c55e]">
                <CheckCircle2 className="h-3 w-3" /> Valid amount
              </p>
            )}
          </div>

          {/* Payment Mode */}
          <div>
            <label
              htmlFor="pm-mode"
              className="mb-1.5 block text-[12px] font-medium text-[#374151]"
            >
              Payment Mode <span className="text-[#ef4444]">*</span>
            </label>
            <div className="relative flex items-center rounded-lg border border-[#e5e7eb] bg-white px-3 focus-within:border-[#2f66e0] transition-colors">
              <CreditCard className="mr-2 h-4 w-4 shrink-0 text-[#9ca3af]" />
              <select
                id="pm-mode"
                value={paymentMode}
                onChange={(e) => {
  setPaymentMode(e.target.value as PaymentMode)
  setModeFieldValue('')   // ← ye add karo
}}
                className="h-10 w-full bg-transparent text-[13px] text-[#111827] outline-none appearance-none cursor-pointer"
              >
                {(Object.entries(MODE_LABELS) as [PaymentMode, string][]).map(
                  ([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ),
                )}
              </select>
              <svg
                className="pointer-events-none absolute right-3 h-4 w-4 text-[#9ca3af]"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
          </div>

          {/* ✅ Dynamic Mode-specific field — CHEQUE / UPI / CARD / BANK_TRANSFER */}
          {modeFieldConfig !== null && (
            <div>
              <label
                htmlFor="pm-mode-field"
                className="mb-1.5 block text-[12px] font-medium text-[#374151]"
              >
                {modeFieldConfig.label}
                {modeFieldConfig.required && (
                  <span className="text-[#ef4444]"> *</span>
                )}
              </label>
              <input
                id="pm-mode-field"
                type="text"
                placeholder={modeFieldConfig.placeholder}
                value={modeFieldValue}
                onChange={(e) => setModeFieldValue(e.target.value)}
                className={`h-10 w-full rounded-lg border bg-white px-3 text-[13px] text-[#111827] outline-none placeholder:text-[#d1d5db] focus:border-[#2f66e0] transition-colors
                  ${modeFieldConfig.required && modeFieldValue.trim() === ''
                    ? 'border-[#fca5a5]'
                    : 'border-[#e5e7eb]'}`}
              />
              {/* Helper text per mode */}
              <p className="mt-1 text-[11px] text-[#9ca3af]">
                {paymentMode === PAYMENT_MODES.UPI && 'UTR is 12-digit number from your UPI app'}
                {paymentMode === PAYMENT_MODES.BANK_TRANSFER && 'UTR number from bank transfer confirmation'}
                {paymentMode === PAYMENT_MODES.CARD && 'Transaction ID from card payment slip'}
                {paymentMode === PAYMENT_MODES.CHEQUE && '6-digit number printed on top right of cheque'}
              </p>
            </div>
          )}


          <div>
  <label
    htmlFor="pm-date"
    className="mb-1.5 block text-[12px] font-medium text-[#374151]"
  >
    Payment Date <span className="text-[#ef4444]">*</span>
  </label>
  <div className="flex items-center rounded-lg border border-[#e5e7eb] bg-white px-3 focus-within:border-[#2f66e0] transition-colors">
  <input
  type="text"
  placeholder="DD/MM/YYYY"
  maxLength={10}
  value={displayDate}
  onChange={(e) => {
    const val = e.target.value.replace(/\D/g, '') // sirf numbers
    let formatted = val
    if (val.length > 2) formatted = val.slice(0,2) + '/' + val.slice(2)
    if (val.length > 4) formatted = val.slice(0,2) + '/' + val.slice(2,4) + '/' + val.slice(4,8)
    setDisplayDate(formatted)
    // Backend ke liye convert: DD/MM/YYYY → YYYY-MM-DD
    if (val.length === 8) {
      const iso = `${val.slice(4,8)}-${val.slice(2,4)}-${val.slice(0,2)}`
      setPaymentDate(iso)
    }
  }}
/>
  </div>
  {paymentDate !== todayISO() && (
    <p className="mt-1 text-[11px] text-[#f59e0b]">
      ⚠ Backdated payment — {new Date(paymentDate + 'T00:00:00').toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric'
      })}
    </p>
  )}
</div>


          {/* Discount */}
          <div>
            <p className="mb-2 text-[12px] font-medium text-[#374151]">
              Add Discount{' '}
              <span className="font-normal text-[#9ca3af]">(Optional)</span>
            </p>
            <div className="mb-2.5 flex items-center gap-4">
              {(['fixed', 'percentage'] as DiscountType[]).map((type) => (
                <label
                  key={type}
                  className="flex cursor-pointer items-center gap-1.5 text-[12px] text-[#374151]"
                >
                  <span
                    role="radio"
                    aria-checked={discountType === type}
                    tabIndex={0}
                    onClick={() => setDiscountType(type)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') setDiscountType(type)
                    }}
                    className={`flex h-4 w-4 items-center justify-center rounded-full border-2 transition-colors
                      ${discountType === type ? 'border-[#2f66e0]' : 'border-[#d1d5db]'}`}
                  >
                    {discountType === type && (
                      <span className="block h-2 w-2 rounded-full bg-[#2f66e0]" />
                    )}
                  </span>
                  {type === 'fixed' ? 'Fixed Amount' : 'Percentage'}
                </label>
              ))}
            </div>
            <div
              className={`flex items-center rounded-lg border bg-white px-3 transition-colors
                ${isDiscountValid
                  ? 'border-[#e5e7eb] focus-within:border-[#2f66e0]'
                  : 'border-[#ef4444]'}`}
            >
              <span className="mr-2 text-[13px] text-[#9ca3af]">
                {discountType === 'percentage' ? '%' : '₹'}
              </span>
              <input
                id="pm-discount"
                type="number"
                min={0}
                max={discountType === 'percentage' ? 100 : feeAmountToSettle}
                value={discountStr}
                onChange={(e) => setDiscountStr(e.target.value)}
                onWheel={preventNumberInputWheel}
                className="h-10 w-full bg-transparent text-[13px] text-[#111827] outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
            </div>
            {discountAmount > 0 && isDiscountValid && (
              <p className="mt-1 flex items-center gap-1 text-[11px] text-[#22c55e]">
                <CheckCircle2 className="h-3 w-3" /> Discount applied: {toINR(discountAmount)}
              </p>
            )}
            {isAmountValid && isDiscountValid && (
              <p className="mt-1 text-[11px] text-[#6b7280]">
                Amount to receive after discount: {toINR(netReceived)}
                {discountAmount > 0 ? ` • Total fee settled: ${toINR(amountSettled)}` : ''}
              </p>
            )}
          </div>

          {/* Remarks */}
          <div>
            <label
              htmlFor="pm-remarks"
              className="mb-1.5 block text-[12px] font-medium text-[#374151]"
            >
              Remarks{' '}
              <span className="font-normal text-[#9ca3af]">(Optional)</span>
            </label>
            <textarea
              id="pm-remarks"
              rows={3}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Add any additional notes about this payment..."
              className="w-full resize-none rounded-lg border border-[#e5e7eb] bg-white px-3 py-2.5 text-[12px] text-[#111827] outline-none placeholder:text-[#d1d5db] focus:border-[#2f66e0] transition-colors"
            />
          </div>

          {/* Remaining balance card */}
          <div
            className={`rounded-xl border px-4 py-3.5 transition-colors
              ${isFullyPaid
                ? 'border-[#bbf7d0] bg-[#f0fdf4]'
                : amountSettled > 0
                ? 'border-[#fecaca] bg-[#fef2f2]'
                : 'border-[#e5e7eb] bg-[#f9fafb]'}`}
          >
            <p
              className={`text-[12px] font-medium ${
                isFullyPaid ? 'text-[#15803d]' : amountSettled > 0 ? 'text-[#ef4444]' : 'text-[#6b7280]'
              }`}
            >
              Remaining Balance After Payment
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <p
                className={`text-[24px] font-bold leading-none ${
                  isFullyPaid ? 'text-[#15803d]' : amountSettled > 0 ? 'text-[#ef4444]' : 'text-[#111827]'
                }`}
              >
                {toINR(remainingBalance)}
              </p>
              {amountSettled > 0 && (
                <span
                  className={`text-[11px] font-medium ${
                    isFullyPaid ? 'text-[#15803d]' : 'text-[#ef4444]'
                  }`}
                >
                  • {isFullyPaid ? 'Fully Settled' : 'Partial Settled'}
                </span>
              )}
            </div>
          </div>

          {/* Inline error */}
          {fieldError !== null && (
            <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3 py-2.5 text-[12px] text-[#dc2626]">
              {fieldError}
            </p>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 h-11 rounded-xl border border-[#e5e7eb] bg-white text-[13px] font-medium text-[#374151] hover:bg-[#f9fafb] disabled:opacity-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSubmit()}
              disabled={isSubmitting || !isAmountValid}
              className="flex-1 h-11 rounded-xl bg-[#2f66e0] text-[13px] font-medium text-white hover:bg-[#2558c8] disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  Processing…
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Proceed to Confirm
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function CompactPreviousPayments({
  items,
  onViewAll,
}: {
  items: StudentPaymentHistoryItem[]
  onViewAll: () => void
}) {
  if (items.length === 0) {
    return null
  }

  const visibleItems = items.slice(0, 5)
  const hasMore = items.length > 5

  return (
    <div className="mx-6 mb-5 rounded-xl border border-[#e5e7eb] bg-white">
      <div className="flex items-center justify-between border-b border-[#eef0f4] px-4 py-3">
        <div>
          <p className="text-[13px] font-semibold text-[#111827]">Previous Payments</p>
          <p className="mt-0.5 text-[11px] text-[#9ca3af]">Latest {visibleItems.length} transactions</p>
        </div>
        {hasMore && (
          <button
            type="button"
            onClick={onViewAll}
            className="h-8 rounded-md border border-[#dbe4ff] px-3 text-[11px] font-medium text-[#2563eb] hover:bg-[#eff6ff] transition-colors"
          >
            View all
          </button>
        )}
      </div>

      <div className="divide-y divide-[#f3f4f6]">
        {visibleItems.map((item) => {
          const isReversed = item.paymentStatus === 'REVERSED'

          return (
            <div key={item.id || item.receiptNumber} className="grid grid-cols-[1fr_auto] gap-3 px-4 py-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[12px] font-semibold text-[#111827]">{toINR(item.amount)}</p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      isReversed
                        ? 'bg-[#fef2f2] text-[#dc2626]'
                        : 'bg-[#f0fdf4] text-[#15803d]'
                    }`}
                  >
                    {isReversed ? 'Reversed' : 'Active'}
                  </span>
                </div>
                <p className="mt-1 truncate text-[11px] text-[#6b7280]">
                  {formateDate(item.date)} - {item.mode || 'Mode N/A'}
                </p>
              </div>
              <p className="max-w-[150px] truncate text-right text-[11px] font-medium text-[#2563eb]">
                {item.receiptNumber || '-'}
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
