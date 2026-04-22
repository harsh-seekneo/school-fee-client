import { useNavigate } from 'react-router-dom'
import { FeeStructuresTable } from '../components/feeStructures/FeeStructuresTable'
import { useFeeStructures } from '../features/feeStructure/useFeeStructures'
import DashboardLayout from '../components/layout/DashboardLayout'

export default function FeeStructuresPage() {
  const navigate = useNavigate()

  const {
    items,
    query,
    meta,
    isLoading,
    isDeleting,
    setSearch,
    setAcademicSessionId,
    setStatus,
    setPage,
    setLimit,
    setSort,
    resetFilters,
    deleteFeeStructure,
  } = useFeeStructures()

  const handleDelete = async (feeStructureId: string) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this fee structure?'
    )

    if (!confirmed) return

    await deleteFeeStructure(feeStructureId)
  }

  return (
    <DashboardLayout title="Fee Structures" subtitle="Manage complete fee structures for different classes">
    <div className="space-y-6">

      <FeeStructuresTable
        items={items}
        query={query}
        totalItems={meta.totalItems}
        totalPages={meta.totalPages}
        onSearch={setSearch}
        onAcademicSessionChange={setAcademicSessionId}
        onStatusChange={setStatus}
        onPageChange={setPage}
        onLimitChange={setLimit}
        onSort={setSort}
        onReset={resetFilters}
        onView={(id) => navigate(`/fee-structures/${id}`)}
        onEdit={(id) => navigate(`/fee-structures/${id}/edit`)}
        onDelete={handleDelete}
        onCreate={() => navigate('/fee-structures/new')}
        isLoading={isLoading}
        isDeleting={isDeleting}
      />
    </div>
    </DashboardLayout>
  )
}