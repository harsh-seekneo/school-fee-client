import { Download, Plus } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import DashboardLayout from '../components/layout/DashboardLayout'
import StudentFilters from '../components/student/StudentFilters'
import StudentsPageSkeleton from '../components/student/StudentsPageSkeleton'
import StudentsTable from '../components/student/StudentsTable'
import { useStudentsList } from '../features/students/useStudentsList'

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
  onExport: () => void;
  onAddStudent: () => void;
};

const ExtraButtons: React.FC<ExtraButtonsProps> = ({
  onExport,
  onAddStudent,
}) => {
  return (
    <div className="flex items-center gap-3">
      {/* Export Button */}
      <button
        onClick={onExport}
        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 hover:border-gray-400 transition duration-200"
      >
        Export Data
      </button>

      {/* Add Student Button */}
      <button
        onClick={onAddStudent}
        className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg shadow-md hover:bg-blue-700 active:scale-95 transition duration-200"
      >
        + Add Student
      </button>
    </div>
  );
};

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
  } = useStudentsList()

  const navigate = useNavigate();

  const handleFilterChange = (patch: Partial<typeof filters>) => {
    setFilters((previous) => ({
      ...previous,
      ...patch,
    }))
  }

  const handlePageChange = (page: number) => {
    setFilters((previous) => ({
      ...previous,
      page,
    }))
  }

  const handleExport = (): void => {
    console.log("Export logic here");
  };

  const handleAddStudent = (): void => {
    navigate("/students/new");
  };

  

  return (
    <DashboardLayout title="Students" subtitle="Manage your school's student records" ExtraButtons={ <ExtraButtons
      onExport={handleExport}
      onAddStudent={handleAddStudent}
    />}>
      
        <div className="space-y-5">

          <StudentFilters
            filters={filters}
            classOptions={classOptions}
            onFilterChange={handleFilterChange}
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
          />
           )}
        </div>
     
    </DashboardLayout>
  )
}