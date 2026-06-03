import { CreditCard, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import type { StudentPaymentHistoryItem } from '../../features/students/student.details.types'
import { formateDate } from '../../utils/formateDate'
import { printReceipt } from '../receipt/printReceipt'
import { fetchTransactionData } from '../../features/report/useReport'
import type { ReceiptData } from '../receipt/generateReceiptHTML'
import { reversePayment } from '../../services/schoolApi.payment'

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)
}

export default function PaymentHistoryCard({
  items,
}: {
  items: StudentPaymentHistoryItem[]
}) {
  const [reversingId, setReversingId] = useState<string | null>(null)
  const [error, setError] = useState('')

  const handleReverse = async (item: StudentPaymentHistoryItem) => {
    const reason = window.prompt(
      `Reverse receipt ${item.receiptNumber}?\n\nThis will restore the student's fee balance. Enter a clear reason:`,
    )

    if (!reason) return

    const trimmedReason = reason.trim()
    if (trimmedReason.length < 5) {
      setError('Reversal reason must be at least 5 characters.')
      return
    }

    const confirmed = window.confirm(
      'Final confirmation: this payment will be marked REVERSED and its allocations will be removed from the fee balance.',
    )

    if (!confirmed) return

    try {
      setError('')
      setReversingId(item.id)
      await reversePayment(item.id, trimmedReason)
      window.location.reload()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reverse payment.')
    } finally {
      setReversingId(null)
    }
  }

    const handlePrint = async (id:string) => {
  
        const transaction=await fetchTransactionData(id);
        const receiptSummary = transaction.receiptSummary
        const remainingBalance =
          receiptSummary?.remainingAfterPayment ?? transaction?.remainingAmount ?? 0
        const discountApplied = receiptSummary?.discountApplied ?? transaction.discountAmount ?? 0
        const amountSettled =
          receiptSummary?.amountSettled ?? transaction.amountAllocated + discountApplied
        const balanceBeforePayment =
          receiptSummary?.remainingBeforePayment ?? amountSettled + remainingBalance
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
        classSection: `${transaction.studentId?.className}  ${transaction.studentId?.section}`,
        studentName: transaction.studentId?.fullName,
        fatherName: transaction.studentId?.parentName || 'N/A',
        paymentDate: transaction?.paymentDate,
    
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
        remainingBalance: remainingBalance,
    
        // Transaction ref
        transactionRef: transaction?.transactionId || transaction?.referenceNumber || '—',
      }
  
      
    
      printReceipt(data)
    }


  return (
    <div className="rounded-[16px] border border-[#e5e7eb] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="flex items-center gap-2 border-b border-[#eef0f4] px-5 py-4">
        <CreditCard className="h-4 w-4 text-[#6b7280]" />
        <h2 className="text-[14px] font-semibold text-[#111827]">Payment History</h2>
      </div>
      {error ? (
        <div className="border-b border-[#fee2e2] bg-[#fef2f2] px-5 py-3 text-[12px] font-medium text-[#b91c1c]">
          {error}
        </div>
      ) : null}

      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-[#fafbfc]">
            <tr className="border-b border-[#eef0f4]">
              <th className="px-5 py-3 text-left text-[11px] font-semibold text-[#6b7280]">Date</th>
              <th className="px-5 py-3 text-left text-[11px] font-semibold text-[#6b7280]">Amount Paid</th>
              <th className="px-5 py-3 text-left text-[11px] font-semibold text-[#6b7280]">Mode</th>
              <th className="px-5 py-3 text-left text-[11px] font-semibold text-[#6b7280]">Status</th>
              <th className="px-5 py-3 text-left text-[11px] font-semibold text-[#6b7280]">Receipt ID</th>
              <th className="px-5 py-3 text-right text-[11px] font-semibold text-[#6b7280]">Action</th>
            </tr>
          </thead>

          <tbody>
            {items.length > 0 ? (
              items.map((item, index) => (
                <tr key={`${item.receiptNumber}-${index}`} className="border-b border-[#eef0f4] last:border-b-0">
                  <td className="px-5 py-4 text-[13px] text-[#374151]">{formateDate(item.date)}</td>
                  <td className="px-5 py-4 text-[13px] font-medium text-[#111827]">{formatCurrency(item.amount)}</td>
                  <td className="px-5 py-4 text-[13px] text-[#4b5563]">{item.mode}</td>
                  <td className="px-5 py-4 text-[12px] font-semibold text-[#4b5563]">
                    {item.paymentStatus === 'REVERSED' ? 'REVERSED' : 'ACTIVE'}
                  </td>
                  <td className="px-5 py-4 text-[12px] font-medium text-[#2563eb]"><button className="text-blue-500 hover:text-blue-700 cursor-pointer" onClick={() => handlePrint(item.id)}>{item.receiptNumber}</button></td>
                  <td className="px-5 py-4 text-right">
                    {item.paymentStatus === 'REVERSED' ? (
                      <span className="text-[12px] text-[#6b7280]">Done</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleReverse(item)}
                        disabled={reversingId === item.id}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#fecaca] text-[#dc2626] hover:bg-[#fef2f2] disabled:cursor-not-allowed disabled:opacity-60"
                        title="Reverse wrong payment"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-[13px] text-[#6b7280]">
                  No payment history found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
