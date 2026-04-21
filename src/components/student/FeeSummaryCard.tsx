import type { StudentFeeSummary } from "../../features/students/student.details.types"

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)
}

export default function FeeSummaryCard({ summary }: { summary: StudentFeeSummary }) {
  return (
    <div className="rounded-[16px] border border-[#e5e7eb] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <h2 className="text-[14px] font-semibold text-[#111827]">Fee Summary</h2>

      <div className="mt-5 space-y-4">
        <SummaryRow label="Last Year Balance" value={formatCurrency(summary.lastYearBalance)} />
        <SummaryRow label="Total Annual Fee" value={formatCurrency(summary.totalFee)} strong />
        <SummaryRow label="Discount Applied" value={formatCurrency(summary.discountAmount)} />
        <SummaryRow label="Paid Amount" value={formatCurrency(summary.paidAmount)} valueClass="text-[#16a34a]" strong />

        <div className="rounded-[12px] border border-[#d9efe0] bg-[#eefbf2] p-4">
          <p className="text-[11px] font-medium text-[#6b7280]">Pending Amount</p>
          <p className="mt-1 text-[26px] font-semibold text-[#16a34a]">
            {formatCurrency(summary.pendingAmount)}
          </p>
          <p className="mt-1 text-[11px] text-[#6b7280]">
            {summary.pendingAmount === 0 ? 'All fees paid on time' : 'Pending payment remains'}
          </p>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between text-[11px] text-[#6b7280]">
            <span>Payment Progress</span>
            <span>{summary.paymentProgressPercent}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[#e5e7eb]">
            <div
              className="h-full rounded-full bg-[#2563eb]"
              style={{ width: `${Math.min(summary.paymentProgressPercent, 100)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

function SummaryRow({
  label,
  value,
  strong,
  valueClass = 'text-[#111827]',
}: {
  label: string
  value: string
  strong?: boolean
  valueClass?: string
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-[12px] text-[#6b7280]">{label}</span>
      <span className={`text-[14px] ${strong ? 'font-semibold' : 'font-medium'} ${valueClass}`}>{value}</span>
    </div>
  )
}