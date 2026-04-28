// ─────────────────────────────────────────────────────────────────────────────
// ClassWiseReport.tsx
// ─────────────────────────────────────────────────────────────────────────────

import { AlertCircle, LayoutGrid } from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import type { ClassWiseRow } from '../features/report/report.types'
import { useClassWiseReport } from '../features/report/useReport'

function formatINR(amount: number): string {
  return '₹' + amount.toLocaleString('en-IN')
}

function CollectionBar({ percent }: { percent: number | null }) {
  if (percent === null) {
    return <span className="text-gray-400 text-xs tabular-nums">—</span>
  }
  const color =
    percent >= 90 ? 'bg-green-500' :
    percent >= 85 ? 'bg-yellow-400' :
    'bg-red-400'
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden min-w-[60px]">
        <div
          className={`h-full rounded-full transition-all ${color}`}
          style={{ width: `${Math.min(percent, 100)}%` }}
        />
      </div>
      <span className="text-xs tabular-nums text-gray-700 font-medium w-10 text-right">
        {percent.toFixed(1)}%
      </span>
    </div>
  )
}

function SkeletonRow() {
  return (
    <tr className="border-b border-gray-100">
      {Array.from({ length: 7 }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 bg-gray-100 rounded animate-pulse" />
        </td>
      ))}
    </tr>
  )
}

interface TooltipProps {
  active?: boolean
  payload?: Array<{ name: string; value: number; fill: string }>
  label?: string
}

function ChartTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-md px-3 py-2 text-sm">
      <p className="font-semibold text-gray-800 mb-1">Class {label}</p>
      {payload.map((p) => (
        <p key={p.name} className="flex items-center gap-1.5 text-gray-600">
          <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: p.fill }} />
          {p.name}: <span className="font-medium tabular-nums">{formatINR(p.value)}</span>
        </p>
      ))}
    </div>
  )
}



// ── Main Component ────────────────────────────────────────────────────────────

export default function ClassWiseReport() {
  const { loading, error, rows, totalClasses, reload } = useClassWiseReport({})

  const chartData = rows.map((r) => ({
    name: r.displayName,
    Collected: r.totalCollected,
    Pending: r.totalPending ?? 0,
  }))

  const totalStudents = rows.reduce((sum, r) => sum + (r.totalStudents ?? 0), 0)
const totalExpected = rows.reduce((sum, r) => sum + (r.totalExpected ?? 0), 0)
const totalCollected = rows.reduce((sum, r) => sum + r.totalCollected, 0)
const overallPercent =
  totalExpected > 0
    ? ((totalCollected / totalExpected) * 100).toFixed(1)
    : null

  return (
   
      <div className="flex flex-col gap-6 p-6 max-w-[1200px] mx-auto w-full">

        {/* Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
  {[
    {
      label: 'Total Classes',
      value: loading ? '—' : String(totalClasses)
    },
    {
      label: 'Total Students',
      value: loading ? '—' : String(totalStudents)   // ✅
    },
    {
      label: 'Total Expected',
      value: loading ? '—' : formatINR(totalExpected) // ✅
    },
    {
      label: 'Overall Collection %',
      value: loading ? '—' : overallPercent !== null ? `${overallPercent}%` : '—', // ✅
      green: true
    },
  ].map((card) => (
    <div key={card.label} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
      <p className="text-xs text-gray-500 mb-1">{card.label}</p>
      <p className={`text-xl font-semibold tabular-nums ${card.green === true ? 'text-green-600' : 'text-gray-900'}`}>
        {card.value}
      </p>
    </div>
  ))}
</div>

        {/* Chart */}
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <h2 className="text-base font-semibold text-gray-800 mb-4">Collection vs Pending by Class</h2>
          {loading ? (
            <div className="h-64 flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : chartData.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-gray-400 gap-2">
              <LayoutGrid className="w-10 h-10" />
              <p className="text-sm">No data available</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData} barSize={28} margin={{ top: 4, right: 8, left: 8, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} tickFormatter={(v: number) => `${v / 1000}k`} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: '#f3f4f6' }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                <Bar dataKey="Collected" fill="#22c55e" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Pending" fill="#ef4444" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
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
                  {['Class', 'Total Students', 'Total Fee Expected', 'Total Collected', 'Total Pending', 'Collection %', 'Action'].map((col) => (
                    <th key={col} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading && Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}

                {!loading && rows.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-16 text-center">
                      <div className="flex flex-col items-center gap-2 text-gray-400">
                        <LayoutGrid className="w-10 h-10" />
                        <p className="text-base font-medium text-gray-500">No class-wise data found</p>
                      </div>
                    </td>
                  </tr>
                )}

                {!loading && rows.map((row: ClassWiseRow, idx: number) => {
                  const isLow = row.collectionPercent !== null && row.collectionPercent < 85
                  return (
                    <tr
                      key={row.classId}
                      className={`border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer ${
                        isLow ? 'bg-red-50/40' : idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'
                      }`}
                    >
                      <td className="px-4 py-3 font-semibold text-gray-900 whitespace-nowrap">{row.displayName}</td>
                      <td className="px-4 py-3 text-gray-600 tabular-nums whitespace-nowrap">{row.totalStudents ?? '—'}</td>
                      <td className="px-4 py-3 text-gray-700 tabular-nums whitespace-nowrap">
                        {row.totalExpected !== null ? formatINR(row.totalExpected) : '—'}
                      </td>
                      <td className="px-4 py-3 text-gray-700 tabular-nums whitespace-nowrap">{formatINR(row.totalCollected)}</td>
                      <td className="px-4 py-3 text-gray-700 tabular-nums whitespace-nowrap">
                        {row.totalPending !== null ? formatINR(row.totalPending) : '—'}
                      </td>
                      <td className="px-4 py-3 min-w-[140px]">
                        <CollectionBar percent={row.collectionPercent} />
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <button className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-0.5 transition-colors">
                          View Details
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Note */}
        <div className="bg-blue-50 border border-blue-100 rounded-lg px-4 py-3 text-sm text-blue-700">
          <span className="font-semibold">Note:</span> Rows highlighted in red indicate classes with collection percentage below 85%. Click on any row to drill down to student-level details.
        </div>

      </div>
  )
}