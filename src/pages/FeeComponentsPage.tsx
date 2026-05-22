import { useNavigate } from 'react-router-dom'
import { FeeComponentsTable } from '../components/feeComponents/FeeComponentsTable'
import { useFeeComponents } from '../features/feeStructure/useFeeComponents'
import DashboardLayout from '../components/layout/DashboardLayout'
import { permissions } from '../features/auth/permissions'
import { useCan } from '../features/auth/useCan'
import { requestDeletionRemark } from '../utils/deletionRemark'

export default function FeeComponentsPage() {
  const navigate = useNavigate()
  const canCreate = useCan(permissions.feeComponents.create)
  const canUpdate = useCan(permissions.feeComponents.update)
  const canDelete = useCan(permissions.feeComponents.delete)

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

    const deletionRemark = requestDeletionRemark('this fee component')
    if (!deletionRemark) return

    await deleteComponent(componentId, deletionRemark)
  }




const ExtraButtons = () => {
  return (
    <div className="flex items-center gap-3">
     
      <button
        onClick={()=>navigate(`/fee-structures`)}
        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 hover:border-gray-400 transition duration-200"
      >
        View  Fee Structures
      </button>

      {canCreate && (
        <button
          onClick={()=>navigate('/fee-components/new')}
          className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg shadow-md hover:bg-blue-700 active:scale-95 transition duration-200"
        >
          + Add Component
        </button>
      )}
    </div>
  );
};

  return (
     <DashboardLayout title="Fee Components" subtitle="Manage fee components used to build fee structures." ExtraButtons={<ExtraButtons/>}>
    <div className="space-y-6">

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
        canCreate={canCreate}
        canUpdate={canUpdate}
        canDelete={canDelete}
      />
    </div>
    </DashboardLayout>
  )
}
