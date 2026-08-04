import { useNavigate } from 'react-router-dom'
import { FeeStructuresTable } from '../components/feeStructures/FeeStructuresTable'
import { useFeeStructures } from '../features/feeStructure/useFeeStructures'
import DashboardLayout from '../components/layout/DashboardLayout'
import { permissions } from '../features/auth/permissions'
import { useCan } from '../features/auth/useCan'
import { requestDeletionRemark } from '../utils/deletionRemark'

export default function FeeStructuresPage() {
  const navigate = useNavigate()
  const canCreate = useCan(permissions.feeStructures.create)
  const canUpdate = useCan(permissions.feeStructures.update)
  const canDelete = useCan(permissions.feeStructures.delete)

  const {
    items,
    query,
    meta,
    isLoading,
    isDeleting,
    deletingId,
    setPage,
    setLimit,
    setSort,
    deleteFeeStructure,
  } = useFeeStructures()

  const handleDelete = async (feeStructureId: string) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this fee structure?'
    )

    if (!confirmed) return

    const deletionRemark = requestDeletionRemark('this fee structure')
    if (!deletionRemark) return

    try {
      await deleteFeeStructure(feeStructureId, deletionRemark)
    } catch (error) {
      window.alert(
        error instanceof Error
          ? error.message
          : 'Unable to delete fee structure.'
      )
    }
  }


  const ExtraButtons = () => {
  return (
    <div className="flex items-center gap-3">
     
      {/* <button
        onClick={()=>navigate(`/fee-structures`)}
        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 hover:border-gray-400 transition duration-200"
      >
        View  Fee Structures
      </button> */}

      {/* Add Component Button */}
      {canCreate && (
        <button
          onClick={()=>navigate('/fee-structures/new')}
          className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg shadow-md hover:bg-blue-700 active:scale-95 transition duration-200"
        >
          + Create Fee Structure
        </button>
      )}
    </div>
  );
};

  return (
    <DashboardLayout title="Fee Structures" subtitle="Manage complete fee structures for different classes" ExtraButtons={<ExtraButtons/>}>
    <div className="space-y-6">

      <FeeStructuresTable
        items={items}
        query={query}
        totalItems={meta.totalItems}
        totalPages={meta.totalPages}
        onPageChange={setPage}
        onLimitChange={setLimit}
        onSort={setSort}
        // onView={(id) => navigate(`/fee-structures/${id}`)}
        onEdit={(id) => navigate(`/fee-structures/${id}/edit`)}
        onDelete={handleDelete}
        onCreate={() => navigate('/fee-structures/new')}
        isLoading={isLoading}
        isDeleting={isDeleting}
        deletingId={deletingId}
        canCreate={canCreate}
        canUpdate={canUpdate}
        canDelete={canDelete}
      />
    </div>
    </DashboardLayout>
  )
}
