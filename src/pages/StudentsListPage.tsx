import { useNavigate } from 'react-router-dom'
import DashboardLayout from '../components/layout/DashboardLayout'
import StudentFilters from '../components/student/StudentFilters'
import StudentsPageSkeleton from '../components/student/StudentsPageSkeleton'
import StudentsTable from '../components/student/StudentsTable'
import { deleteStudent } from '../features/students/student.api'
import { useStudentsList } from '../features/students/useStudentsList'
import type { StudentListItem } from '../features/students/student.types'
import { permissions } from '../features/auth/permissions'
import { useCan } from '../features/auth/useCan'
import { requestDeletionRemark } from '../utils/deletionRemark'
 
function StudentsErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="rounded-[14px] border border-[#f1d0d0] bg-[#fff6f6] px-5 py-6">
      <h3 className="text-[14px] font-semibold text-[#111827]">Unable to load students</h3>
      <p className="mt-1 text-[12px] text-[#6b7280]">
        Something went wrong while fetching student records.
      </p>
 
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex h-9 items-center justify-center rounded-[10px] bg-[#2f66e0] px-4 text-[12px] font-medium text-white transition hover:bg-[#2557c8]"
      >
        Retry
      </button>
    </div>
  )
}
 
type ExtraButtonsProps = {
  onExport: () => void
  onAddStudent: () => void
  canCreate: boolean
}
 
const ExtraButtons: React.FC<ExtraButtonsProps> = ({ onExport, onAddStudent, canCreate }) => {
  return (
    <div className="flex items-center gap-3">
      <button
        onClick={onExport}
        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 hover:border-gray-400 transition duration-200"
      >
        Export Data
      </button>
 
      {canCreate && (
        <button
          onClick={onAddStudent}
          className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg shadow-md hover:bg-blue-700 active:scale-95 transition duration-200"
        >
          + Add Student
        </button>
      )}
    </div>
  )
}
 
export default function StudentsListPage() {
  const {
    students,
    pagination,
    classOptions,
    filters,
    loading,
    error,
    setFilters,
    handleRetry,
    handleResetFilters,
    feecomponentOptions,
  } = useStudentsList()
 
  const navigate = useNavigate()
  const canCreate = useCan(permissions.students.create)
  const canUpdate = useCan(permissions.students.update)
  const canDelete = useCan(permissions.students.delete)
 
  const handleFilterChange = (patch: Partial<typeof filters>) => {
    setFilters((previous) => ({
      ...previous,
      ...patch,
    }))
  }
 
  const handlePageChange = (page: number) => {
    setFilters((previous) => ({ ...previous, page }))
  }
 
  // ── Dynamic limit ──────────────────────────────────────────────
  const handleLimitChange = (limit: number) => {
    setFilters((previous) => ({ ...previous, limit, page: 1 }))
  }
 
  // ── Sorting ────────────────────────────────────────────────────
  type SortableField = 'studentId' | 'fullName' | 'parentName' | 'className'
 
  const handleSortChange = (field: SortableField) => {
    setFilters((previous) => ({
      ...previous,
      sortBy: field,
      sortOrder:
        previous.sortBy === field && previous.sortOrder === 'asc' ? 'desc' : 'asc',
      page: 1,
    }))
  }
 
  // ── Export ─────────────────────────────────────────────────────
  const handleExport = (): void => {
    const headers = [
      'Student ID',
      'Name',
      'Class',
      'Parent Name',
      'Contact Number',
      'Fee Status',
      'Amount Paid',
      'Amount Due',
    ]
    const escapeCsv = (value: string | number | undefined) => {
      const text = String(value ?? '')
      return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
    }
    const csv = [
      headers.map(escapeCsv).join(','),
      ...students.map((student) =>
        [
          student.studentId,
          student.fullName,
          student.className,
          student.parentName,
          student.parentContact,
          student.feeStatus,
          student.amountPaid,
          student.amountDue,
        ]
          .map(escapeCsv)
          .join(','),
      ),
    ].join('\n')
 
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'students.csv'
    link.click()
    URL.revokeObjectURL(url)
  }
 
  const handleDeleteStudent = async (student: StudentListItem): Promise<void> => {
    const confirmed = window.confirm(`Are you sure you want to delete ${student.fullName}?`)
    if (!confirmed) return
    const deletionRemark = requestDeletionRemark(student.fullName)
    if (!deletionRemark) return
    await deleteStudent(student.id, deletionRemark)
    await handleRetry()
  }
 
  const handleAddStudent = (): void => {
    navigate('/students/new')
  }
 
  return (
    <DashboardLayout
      title="Students"
      subtitle="Manage your school's student records"
      ExtraButtons={
        <ExtraButtons
          onExport={handleExport}
          onAddStudent={handleAddStudent}
          canCreate={canCreate}
        />
      }
    >
      <div className="space-y-5">
        <StudentFilters
          filters={filters}
          classOptions={classOptions}
          onFilterChange={handleFilterChange}
          feeComponentOptions={feecomponentOptions}
          onReset={handleResetFilters}
        />
 
        {loading ? (
          <StudentsPageSkeleton />
        ) : error ? (
          <StudentsErrorState onRetry={() => void handleRetry()} />
        ) : (
          <StudentsTable
            rows={students}
            pagination={pagination}
            onPageChange={handlePageChange}
            onLimitChange={handleLimitChange}
            onDelete={(student) => void handleDeleteStudent(student)}
            sortBy={filters.sortBy as SortableField | undefined}
            sortOrder={filters.sortOrder as 'asc' | 'desc' | undefined}
            onSortChange={handleSortChange}
            canUpdate={canUpdate}
            canDelete={canDelete}
          />
        )}
      </div>
    </DashboardLayout>
  )
}
