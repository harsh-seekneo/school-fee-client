import { useNavigate } from 'react-router-dom'
import { FeeComponentsTable } from '../components/feeComponents/FeeComponentsTable'
import { useFeeComponents } from '../features/feeStructure/useFeeComponents'
import DashboardLayout from '../components/layout/DashboardLayout'

export default function FeeComponentsPage() {
  const navigate = useNavigate()

  const {
    items,
    query,
    meta,
    isLoading,
    isDeleting,
    setSearch,
    setCategory,
    setStatus,
    setPage,
    setLimit,
    setSort,
    resetFilters,
    deleteComponent,
  } = useFeeComponents()

  const handleDelete = async (componentId: string) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this fee component?'
    )

    if (!confirmed) return

    await deleteComponent(componentId)
  }

  return (
     <DashboardLayout title="Students" subtitle="Manage your school's student records">
    <div className="space-y-6">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Fee Components
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage fee components used to build fee structures.
          </p>
        </div>
      </header>

      <FeeComponentsTable
        items={items}
        query={query}
        totalItems={meta.totalItems}
        totalPages={meta.totalPages}
        onSearch={setSearch}
        onCategoryChange={setCategory}
        onStatusChange={setStatus}
        onPageChange={setPage}
        onLimitChange={setLimit}
        onSort={setSort}
        onReset={resetFilters}
        onView={(componentId) =>
          navigate(`/fee-components/${componentId}/students`)
        }
        onEdit={(componentId) => navigate(`/fee-components/${componentId}/edit`)}
        onDelete={handleDelete}
        onCreate={() => navigate('/fee-components/new')}
        isLoading={isLoading}
        isDeleting={isDeleting}
      />
    </div>
    </DashboardLayout>
  )
}