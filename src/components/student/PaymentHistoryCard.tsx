import { CreditCard } from 'lucide-react'
import type { StudentPaymentHistoryItem } from '../../features/students/student.details.types'
import { formateDate } from '../../utils/formateDate'
import { printReceipt } from '../receipt/printReceipt'
import { fetchTransactionData } from '../../features/report/useReport'
import type { ReceiptData } from '../receipt/generateReceiptHTML'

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

    const handlePrint = async (id:string) => {
  
        const transaction=await fetchTransactionData(id);
        const remainingBalance = transaction?.remainingAmount
  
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
            const component = allocation.assignmentComponentId
            const label =
              typeof component === 'string'
                ? 'Fee Component'
                : component.componentName ||
                  (typeof component.feeComponentId === 'object'
                    ? component.feeComponentId.name
                    : '') ||
                  'Fee Component'
    
            return { label, amount: allocation.allocatedAmount }
          }) ?? []),
          ...(transaction.discountAmount && transaction.discountAmount > 0
            ? [{ label: 'Discount / Concession', amount: -transaction.discountAmount }]
            : []),
        ],
        totalFee: transaction?.amountAllocated + (transaction.discountAmount ?? 0) + remainingBalance,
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

      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-[#fafbfc]">
            <tr className="border-b border-[#eef0f4]">
              <th className="px-5 py-3 text-left text-[11px] font-semibold text-[#6b7280]">Date</th>
              <th className="px-5 py-3 text-left text-[11px] font-semibold text-[#6b7280]">Amount Paid</th>
              <th className="px-5 py-3 text-left text-[11px] font-semibold text-[#6b7280]">Mode</th>
              <th className="px-5 py-3 text-left text-[11px] font-semibold text-[#6b7280]">Receipt ID</th>
            </tr>
          </thead>

          <tbody>
            {items.length > 0 ? (
              items.map((item, index) => (
                <tr key={`${item.receiptNumber}-${index}`} className="border-b border-[#eef0f4] last:border-b-0">
                  <td className="px-5 py-4 text-[13px] text-[#374151]">{formateDate(item.date)}</td>
                  <td className="px-5 py-4 text-[13px] font-medium text-[#111827]">{formatCurrency(item.amount)}</td>
                  <td className="px-5 py-4 text-[13px] text-[#4b5563]">{item.mode}</td>
                  <td className="px-5 py-4 text-[12px] font-medium text-[#2563eb]"><button className="text-blue-500 hover:text-blue-700 cursor-pointer" onClick={() => handlePrint(item.id)}>{item.receiptNumber}</button></td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-[13px] text-[#6b7280]">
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