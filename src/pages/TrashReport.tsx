import { useState } from 'react'
import { AlertCircle, RotateCcw, Trash2 } from 'lucide-react'
import { useTrashReport } from '../features/report/useReport'
import type { TrashReportItem } from '../features/report/report.types'
import { restoreTrashRecord } from '../features/report/reportApi'

function formatDateTime(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatType(value: string): string {
  return value
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ')
}

function deletedByLabel(item: TrashReportItem): string {
  if (!item.deletedBy) return '-'
  return item.deletedBy.fullName || item.deletedBy.email || '-'
}

function SkeletonRow() {
  return (
    <tr className="border-b border-gray-100">
      {Array.from({ length: 8 }).map((_, index) => (
        <td key={index} className="px-4 py-3">
          <div className="h-4 bg-gray-100 rounded animate-pulse" />
        </td>
      ))}
    </tr>
  )
}

export default function TrashReport() {
  const { loading, error, items, totalDeleted, reload } = useTrashReport({})
  const [restoringId, setRestoringId] = useState<string | null>(null)

  const handleRestore = async (item: TrashReportItem) => {
    const confirmed = window.confirm(`Restore student "${item.displayName || 'this student'}"?`)
    if (!confirmed) return

    setRestoringId(item._id)
    try {
      await restoreTrashRecord(item._id)
      await reload()
    } finally {
      setRestoringId(null)
    }
  }

  const countsByType = items.reduce<Record<string, number>>((acc, item) => {
    acc[item.entityType] = (acc[item.entityType] ?? 0) + 1
    return acc
  }, {})

  return (
    <div className="flex flex-col gap-6 p-6 max-w-[1200px] mx-auto w-full">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <p className="text-xs text-gray-500 mb-1">Deleted Records</p>
          <p className="text-xl font-semibold tabular-nums text-gray-900">
            {loading ? '-' : totalDeleted}
          </p>
        </div>
        {Object.entries(countsByType).slice(0, 2).map(([type, count]) => (
          <div key={type} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
            <p className="text-xs text-gray-500 mb-1">{formatType(type)}</p>
            <p className="text-xl font-semibold tabular-nums text-gray-900">{count}</p>
          </div>
        ))}
      </div>

      {error !== null && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
          <button onClick={reload} className="ml-auto underline hover:text-red-800">Retry</button>
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                {['Type', 'Name', 'Class', 'Section', 'Remark', 'Deleted By', 'Deleted At', 'Action'].map((col) => (
                  <th key={col} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && Array.from({ length: 5 }).map((_, index) => <SkeletonRow key={index} />)}

              {!loading && items.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-16 text-center">
                    <div className="flex flex-col items-center gap-2 text-gray-400">
                      <Trash2 className="w-10 h-10" />
                      <p className="text-base font-medium text-gray-500">No trash data found</p>
                    </div>
                  </td>
                </tr>
              )}

              {!loading && items.map((item, index) => (
                <tr
                  key={item._id}
                  className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                    index % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'
                  }`}
                >
                  <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{formatType(item.entityType)}</td>
                  <td className="px-4 py-3 font-semibold text-gray-900 whitespace-nowrap">{item.displayName || '-'}</td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{item.className || '-'}</td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{item.section || '-'}</td>
                  <td className="px-4 py-3 text-gray-600 max-w-[260px]">
                    <span className="line-clamp-2">{item.deletionRemark || '-'}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{deletedByLabel(item)}</td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{formatDateTime(item.deletedAt)}</td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                    {item.restoredAt ? (
                      <span className="rounded-full bg-green-50 px-2 py-1 text-xs font-medium text-green-700">Restored</span>
                    ) : item.entityType === 'STUDENT' ? (
                      <button
                        type="button"
                        onClick={() => void handleRestore(item)}
                        disabled={restoringId === item._id}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-50 disabled:opacity-60"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        {restoringId === item._id ? 'Restoring...' : 'Restore'}
                      </button>
                    ) : (
                      '-'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
