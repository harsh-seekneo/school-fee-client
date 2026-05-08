import { Eye, Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { StudentListItem, StudentsPagination } from '../../features/students/student.types'


type StudentsTableProps = {
  rows: StudentListItem[]
  pagination: StudentsPagination
  onPageChange: (page: number) => void
  onDelete: (student: StudentListItem) => void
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

export default function StudentsTable({
  rows,
  pagination,
  onPageChange,
  onDelete,
  canUpdate = false,
  canDelete = false,
}: StudentsTableProps) {

  console.log(rows)
  return (
    <div className="overflow-hidden rounded-[14px] border border-[#e6e8ee] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-[#fafbfc]">
            <tr className="border-b border-[#eef0f4]">
              <th className="px-4 py-4 text-left text-[12px] font-semibold text-[#6b7280]">Student ID</th>
              <th className="px-4 py-4 text-left text-[12px] font-semibold text-[#6b7280]">Name</th>
              <th className="px-4 py-4 text-left text-[12px] font-semibold text-[#6b7280]">Class</th>
              <th className="px-4 py-4 text-left text-[12px] font-semibold text-[#6b7280]">Parent Name</th>
              <th className="px-4 py-4 text-left text-[12px] font-semibold text-[#6b7280]">Contact Number</th>
              <th className="px-4 py-4 text-left text-[12px] font-semibold text-[#6b7280]">Fee Status</th>
              <th className="px-4 py-4 text-left text-[12px] font-semibold text-[#6b7280]">Actions</th>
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

      <div className="flex flex-col gap-3 border-t border-[#eef0f4] px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[12px] text-[#6b7280]">
          Showing {(pagination.page - 1) * pagination.limit + (rows.length ? 1 : 0)} to{' '}
          {(pagination.page - 1) * pagination.limit + rows.length} of {pagination.totalItems} results
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onPageChange(pagination.page - 1)}
            disabled={pagination.page <= 1}
            className="inline-flex h-9 items-center justify-center rounded-[10px] border border-[#e5e7eb] bg-white px-4 text-[12px] font-medium text-[#6b7280] transition hover:bg-[#f9fafb] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>

          {Array.from({ length: pagination.totalPages }, (_, index) => index + 1)
            .slice(Math.max(0, pagination.page - 2), Math.max(0, pagination.page - 2) + 3)
            .map((pageNumber) => (
              <button
                key={pageNumber}
                type="button"
                onClick={() => onPageChange(pageNumber)}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-[10px] text-[12px] font-medium transition ${
                  pageNumber === pagination.page
                    ? 'bg-[#2563eb] text-white'
                    : 'border border-[#e5e7eb] bg-white text-[#6b7280] hover:bg-[#f9fafb]'
                }`}
              >
                {pageNumber}
              </button>
            ))}

          <button
            type="button"
            onClick={() => onPageChange(pagination.page + 1)}
            disabled={pagination.page >= pagination.totalPages}
            className="inline-flex h-9 items-center justify-center rounded-[10px] border border-[#e5e7eb] bg-white px-4 text-[12px] font-medium text-[#6b7280] transition hover:bg-[#f9fafb] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  )
}
