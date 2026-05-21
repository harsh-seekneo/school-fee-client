import { Eye, Pencil, Trash2, ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { StudentListItem, StudentsPagination } from '../../features/students/student.types'
 
type SortOrder = 'asc' | 'desc'
type SortableField = 'studentId' | 'fullName' | 'parentName' | 'className'
 
type StudentsTableProps = {
  rows: StudentListItem[]
  pagination: StudentsPagination
  onPageChange: (page: number) => void
  onDelete: (student: StudentListItem) => void
  onLimitChange: (limit: number) => void
  sortBy?: SortableField
  sortOrder?: SortOrder
  onSortChange?: (field: SortableField) => void
  canUpdate?: boolean
  canDelete?: boolean
}
 
function getFeeStatusClasses(status: StudentListItem['feeStatus']) {
  if (status === 'PAID') {
    return 'border border-[#cdebd6] bg-[#ebf8ef] text-[#16a34a]'
  }
 
  if (status === 'PARTIAL') {
    return 'border border-[#fde7ba] bg-[#fff7e6] text-[#d97706]'
  }
 
  if (status === 'OVERDUE') {
    return 'border border-[#f4c7c7] bg-[#fff0f0] text-[#dc2626]'
  }
 
  return 'border border-[#f4d6d6] bg-[#fff1f1] text-[#e11d48]'
}
 
type SortIconProps = {
  field: SortableField
  sortBy?: SortableField
  sortOrder?: SortOrder
}
 
function SortIcon({ field, sortBy, sortOrder }: SortIconProps) {
  if (sortBy !== field) {
    return <ChevronsUpDown className="h-3.5 w-3.5 text-[#9ca3af]" />
  }
  if (sortOrder === 'asc') {
    return <ChevronUp className="h-3.5 w-3.5 text-[#2563eb]" />
  }
  return <ChevronDown className="h-3.5 w-3.5 text-[#2563eb]" />
}
 
const PAGE_SIZE_OPTIONS = [10, 20, 50, 100, 200]
 
export default function StudentsTable({
  rows,
  pagination,
  onPageChange,
  onDelete,
  onLimitChange,
  sortBy,
  sortOrder,
  onSortChange,
  canUpdate = false,
  canDelete = false,
}: StudentsTableProps) {
 
  const handleSortClick = (field: SortableField) => {
    onSortChange?.(field)
  }
 
  const sortableHeaderClass = (field: SortableField) =>
    `group inline-flex cursor-pointer select-none items-center gap-1 text-[12px] font-semibold transition hover:text-[#111827] ${
      sortBy === field ? 'text-[#2563eb]' : 'text-[#6b7280]'
    }`
 
  // Pagination window: always show 5 pages centered around current page
  const totalPages = pagination.totalPages
  const currentPage = pagination.page
  const windowSize = 5
 
  let startPage = Math.max(1, currentPage - Math.floor(windowSize / 2))
  let endPage = startPage + windowSize - 1
 
  if (endPage > totalPages) {
    endPage = totalPages
    startPage = Math.max(1, endPage - windowSize + 1)
  }
 
  const pageNumbers = Array.from(
    { length: endPage - startPage + 1 },
    (_, i) => startPage + i
  )
 
  return (
    <div className="overflow-hidden rounded-[14px] border border-[#e6e8ee] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-[#fafbfc]">
            <tr className="border-b border-[#eef0f4]">
              <th className="px-4 py-4 text-left">
                <button
                  type="button"
                  className={sortableHeaderClass('studentId')}
                  onClick={() => handleSortClick('studentId')}
                >
                  Student ID
                  <SortIcon field="studentId" sortBy={sortBy} sortOrder={sortOrder} />
                </button>
              </th>
 
              <th className="px-4 py-4 text-left">
                <button
                  type="button"
                  className={sortableHeaderClass('fullName')}
                  onClick={() => handleSortClick('fullName')}
                >
                  Name
                  <SortIcon field="fullName" sortBy={sortBy} sortOrder={sortOrder} />
                </button>
              </th>
 
              <th className="px-4 py-4 text-left">
                <button
                  type="button"
                  className={sortableHeaderClass('className')}
                  onClick={() => handleSortClick('className')}
                >
                  Class
                  <SortIcon field="className" sortBy={sortBy} sortOrder={sortOrder} />
                </button>
              </th>
 
              <th className="px-4 py-4 text-left">
                <button
                  type="button"
                  className={sortableHeaderClass('parentName')}
                  onClick={() => handleSortClick('parentName')}
                >
                  Parent Name
                  <SortIcon field="parentName" sortBy={sortBy} sortOrder={sortOrder} />
                </button>
              </th>
 
              <th className="px-4 py-4 text-left text-[12px] font-semibold text-[#6b7280]">
                Contact Number
              </th>
              <th className="px-4 py-4 text-left text-[12px] font-semibold text-[#6b7280]">
                Fee Status
              </th>
              <th className="px-4 py-4 text-left text-[12px] font-semibold text-[#6b7280]">
                Actions
              </th>
            </tr>
          </thead>
 
          <tbody>
            {rows.length > 0 ? (
              rows.map((student) => (
                <tr key={student.id} className="border-b border-[#eef0f4] last:border-b-0">
                  <td className="px-4 py-4 text-[13px] font-semibold text-[#1f2937]">
                    {student.studentId}
                  </td>
                  <td className="px-4 py-4 text-[13px] text-[#111827]">{student.fullName}</td>
                  <td className="px-4 py-4 text-[13px] text-[#4b5563]">{student.className}</td>
                  <td className="px-4 py-4 text-[13px] text-[#4b5563]">{student.parentName}</td>
                  <td className="px-4 py-4 text-[13px] text-[#4b5563]">{student.parentContact}</td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium ${getFeeStatusClasses(
                        student.feeStatus
                      )}`}
                    >
                      {student.feeStatus.charAt(0) + student.feeStatus.slice(1).toLowerCase()}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3 text-[#6b7280]">
                      <Link
                        to={`/students/${student.id}`}
                        className="transition hover:text-[#2563eb]"
                        title="View Student"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
 
                      {canUpdate && (
                        <Link
                          to={`/students/${student.id}/edit`}
                          className="transition hover:text-[#111827]"
                          title="Edit Student"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                      )}
 
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => onDelete(student)}
                          className="transition hover:text-[#dc2626]"
                          title="Delete Student"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="px-4 py-14 text-center">
                  <div>
                    <h3 className="text-[14px] font-semibold text-[#111827]">No students found</h3>
                    <p className="mt-1 text-[12px] text-[#9ca3af]">
                      Try changing the search term or filters.
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
 
      {/* Footer: results info + limit selector + pagination */}
      <div className="flex flex-col gap-3 border-t border-[#eef0f4] px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
 
        {/* Left: showing X–Y of Z + rows-per-page */}
        <div className="flex items-center gap-3">
          <p className="text-[12px] text-[#6b7280]">
            Showing{' '}
            {(pagination.page - 1) * pagination.limit + (rows.length ? 1 : 0)} to{' '}
            {(pagination.page - 1) * pagination.limit + rows.length} of{' '}
            {pagination.totalItems} results
          </p>
 
          <div className="flex items-center gap-1.5">
            <label className="text-[12px] text-[#6b7280]" htmlFor="page-size-select">
              Rows:
            </label>
            <select
              id="page-size-select"
              value={pagination.limit}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              className="h-8 rounded-[8px] border border-[#e5e7eb] bg-white px-2 text-[12px] text-[#374151] outline-none transition focus:border-[#2f66e0] focus:ring-2 focus:ring-[#2f66e0]/10"
            >
              {PAGE_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>
        </div>
 
        {/* Right: pagination buttons */}
        <div className="flex items-center gap-1.5">
          {/* First page */}
          <button
            type="button"
            onClick={() => onPageChange(1)}
            disabled={currentPage <= 1}
            className="inline-flex h-9 items-center justify-center rounded-[10px] border border-[#e5e7eb] bg-white px-3 text-[12px] font-medium text-[#6b7280] transition hover:bg-[#f9fafb] disabled:cursor-not-allowed disabled:opacity-50"
            title="First page"
          >
            «
          </button>
 
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            className="inline-flex h-9 items-center justify-center rounded-[10px] border border-[#e5e7eb] bg-white px-4 text-[12px] font-medium text-[#6b7280] transition hover:bg-[#f9fafb] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>
 
          {/* First page ellipsis */}
          {startPage > 1 && (
            <span className="inline-flex h-9 w-9 items-center justify-center text-[12px] text-[#9ca3af]">
              …
            </span>
          )}
 
          {pageNumbers.map((pageNumber) => (
            <button
              key={pageNumber}
              type="button"
              onClick={() => onPageChange(pageNumber)}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-[10px] text-[12px] font-medium transition ${
                pageNumber === currentPage
                  ? 'bg-[#2563eb] text-white'
                  : 'border border-[#e5e7eb] bg-white text-[#6b7280] hover:bg-[#f9fafb]'
              }`}
            >
              {pageNumber}
            </button>
          ))}
 
          {/* Last page ellipsis */}
          {endPage < totalPages && (
            <span className="inline-flex h-9 w-9 items-center justify-center text-[12px] text-[#9ca3af]">
              …
            </span>
          )}
 
          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className="inline-flex h-9 items-center justify-center rounded-[10px] border border-[#e5e7eb] bg-white px-4 text-[12px] font-medium text-[#6b7280] transition hover:bg-[#f9fafb] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
 
          {/* Last page */}
          <button
            type="button"
            onClick={() => onPageChange(totalPages)}
            disabled={currentPage >= totalPages}
            className="inline-flex h-9 items-center justify-center rounded-[10px] border border-[#e5e7eb] bg-white px-3 text-[12px] font-medium text-[#6b7280] transition hover:bg-[#f9fafb] disabled:cursor-not-allowed disabled:opacity-50"
            title="Last page"
          >
            »
          </button>
        </div>
      </div>
    </div>
  )
}