// ─────────────────────────────────────────────────────────────────────────────
// PendingFeesReport.tsx
// ─────────────────────────────────────────────────────────────────────────────

import { useState } from 'react'
import { AlertCircle, Clock, Users } from 'lucide-react'
import type { AssignmentStatus, ReportFilterParams } from '../../features/report/report.types'
import type { DefaulterItem } from '../../features/report/report.types'
import { usePendingFeesReport } from '../../features/report/useReport'

function formatINR(amount: number): string {
  return '₹' + amount.toLocaleString('en-IN')
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return '—'
  return new Date(dateStr).toISOString().split('T')[0]
}

const STATUS_STYLES: Record<AssignmentStatus, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700 border border-yellow-200',
  PARTIAL: 'bg-blue-100 text-blue-700 border border-blue-200',
  PAID: 'bg-green-100 text-green-700 border border-green-200',
  OVERDUE: 'bg-red-100 text-red-700 border border-red-200',
}

function StatusBadge({ status }: { status: AssignmentStatus }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[status]}`}>
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  )
}

interface MetricCardProps {
  label: string
  value: string
  icon: React.ReactNode
  iconBg: string
}

function MetricCard({ label, value, icon, iconBg }: MetricCardProps) {
  return (
    <div className="flex items-center justify-between bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
      <div>
        <p className="text-sm text-gray-500 mb-1">{label}</p>
        <p className="text-2xl font-semibold text-gray-900 tabular-nums">{value}</p>
      </div>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${iconBg}`}>
        {icon}
      </div>
    </div>
  )
}

function SkeletonRow() {
  return (
    <tr className="border-b border-gray-100">
      {Array.from({ length: 8 }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 bg-gray-100 rounded animate-pulse" />
        </td>
      ))}
    </tr>
  )
}

// function exportCSV(items: DefaulterItem[]) {
//   const header = ['Student Name', 'Admission No', 'Class', 'Total Fee', 'Paid Amount', 'Pending Amount', 'Due Date', 'Status']
//   const rows = items.map((d) => [
//     d.studentName,
//     d.admissionNumber,
//     `${d.className}-${d.section}`,
//     d.netAmount,
//     d.amountPaid,
//     d.amountDue,
//     formatDate(d.dueDate),
//     d.status,
//   ])
//   const csv = [header, ...rows].map((r) => r.join(',')).join('\n')
//   const blob = new Blob([csv], { type: 'text/csv' })
//   const url = URL.createObjectURL(blob)
//   const a = document.createElement('a')
//   a.href = url
//   a.download = 'pending-fees-report.csv'
//   a.click()
//   URL.revokeObjectURL(url)
// }




// ── Main Component ────────────────────────────────────────────────────────────

export default function PendingFeesReport({
  onCollectPayment,
}: {
  onCollectPayment?: (item: DefaulterItem) => void
}) {
  const [classFilter, setClassFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState<AssignmentStatus | ''>('')

  const params: ReportFilterParams = {
    ...(classFilter ? { classId: classFilter } : {}),
    ...(statusFilter ? { status: statusFilter } : {}),
  }

  const {
    loading,
    error,
    items,
    totalPendingAmount,
    studentsPendingCount,
    studentsFullyPaid,
    reload,
  } = usePendingFeesReport(params)

  console.log(items);

  return (
   
      <div className="flex flex-col gap-6 p-6 max-w-[1200px] mx-auto w-full">

        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <MetricCard
            label="Total Pending Amount"
            value={loading ? '—' : formatINR(totalPendingAmount)}
            icon={<AlertCircle className="w-5 h-5 text-orange-500" />}
            iconBg="bg-orange-50"
          />
          <MetricCard
            label="Number of Students Pending"
            value={loading ? '—' : String(studentsPendingCount)}
            icon={<Users className="w-5 h-5 text-blue-500" />}
            iconBg="bg-blue-50"
          />
          <MetricCard
            label="Number of Students Paid fully"
            value={loading ? '—' : String(studentsFullyPaid)}
            icon={<Clock className="w-5 h-5 text-red-500" />}
            iconBg="bg-red-50"
          />
        </div>

        {/* Filters */}
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Class</label>
              <input
                type="text"
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                placeholder="Filter by class ID..."
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as AssignmentStatus | '')}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              >
                <option value="">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="PARTIAL">Partial</option>
                <option value="OVERDUE">Overdue</option>
              </select>
            </div>
          </div>
        </div>

        {/* Error */}
        {error !== null && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {error}
            <button onClick={reload} className="ml-auto underline hover:text-red-800">Retry</button>
          </div>
        )}

        {/* Table */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  {['Student Name', 'Class', 'Total Fee', 'Paid Amount', 'Pending Amount', 'Due Date', 'Status', 'Action'].map((col) => (
                    <th key={col} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading && Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}

                {!loading && items.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-16 text-center">
                      <div className="flex flex-col items-center gap-2 text-gray-400">
                        <Users className="w-10 h-10" />
                        <p className="text-base font-medium text-gray-500">No pending fees found</p>
                        <p className="text-sm">All students are up to date with their payments</p>
                      </div>
                    </td>
                  </tr>
                )}

                {!loading && items?.map((item, idx) => {
                  const isOverdue = item.status === 'OVERDUE'
                  return (
                    <tr
                      key={item.assignmentId}
                      className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                        isOverdue ? 'bg-red-50/40' : idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'
                      }`}
                    >
                      <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap">{item.studentName}</td>
                      <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{item.className}-{item.section}</td>
                      <td className="px-4 py-3 text-gray-700 tabular-nums whitespace-nowrap">{formatINR(item.netAmount)}</td>
                      <td className="px-4 py-3 text-gray-700 tabular-nums whitespace-nowrap">{formatINR(item.amountPaid)}</td>
                      <td className="px-4 py-3 font-semibold text-gray-900 tabular-nums whitespace-nowrap">{formatINR(item.amountDue)}</td>
                      <td className="px-4 py-3 text-gray-600 tabular-nums whitespace-nowrap">{formatDate(item.dueDate)}</td>
                      <td className="px-4 py-3 whitespace-nowrap"><StatusBadge status={item.status} /></td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onCollectPayment?.(item)}
                          className="px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          Collect Payment
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

      </div>
  )
}
