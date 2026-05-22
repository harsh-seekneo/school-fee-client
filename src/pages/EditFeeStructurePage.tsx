// src/pages/EditFeeStructurePage.tsx

import { useNavigate, useParams } from 'react-router-dom'
import DashboardLayout from '../components/layout/DashboardLayout'
import { FeeStructureBuilder } from '../components/feeStructures/FeeStructureBuilder'
import { useFeeComponentOptions } from '../features/feeStructure/useFeeComponents'
import { useFeeStructureForm } from '../features/feeStructure/useFeeStructureForm'
import { useFeeStructureDetail } from '../features/feeStructure/useFeeStructures'
import { useClassOptions } from '../features/feeStructure/useClassOptions'
import type { StudentSelectionPayload } from '../features/feeStructure/feeStructure.types'

export default function EditFeeStructurePage() {
  const navigate = useNavigate()
  const { feeStructureId } = useParams<{ feeStructureId: string }>()

  const {
    data: feeStructure,
    isLoading: isFeeStructureLoading,
    error: feeStructureError,
  } = useFeeStructureDetail(feeStructureId)

  // ← naye return values lo
  const {
    data: feeComponentOptions = [],
    isLoading: isFeeComponentsLoading,
    page: compPage,
    setPage: setCompPage,
    total: compTotal,
    totalPages: compTotalPages,
    pageSize: compPageSize,
  } = useFeeComponentOptions()

  const { data: classOptions = [], isLoading: isClassLoading } = useClassOptions()

  const {
    form,
    toggleComponent,
    removeComponent,
    submit,
    totalFee,
    isSubmitting,
  } = useFeeStructureForm({
    mode: 'edit',
    initialData: feeStructure ?? undefined,
    feeStructureId,
    onSuccess: () => navigate('/fee-structures'),
  })

  const isPageLoading = isFeeStructureLoading || isFeeComponentsLoading || isClassLoading

  if (isPageLoading) {
    return (
      <DashboardLayout title="Edit Fee Structure" subtitle="Update fee structure settings.">
        <div className="rounded-2xl border border-black/10 bg-white p-6 text-sm text-slate-500 shadow-sm">
          Loading fee structure...
        </div>
      </DashboardLayout>
    )
  }

  if (feeStructureError || !feeStructureId || !feeStructure) {
    return (
      <DashboardLayout title="Edit Fee Structure" subtitle="Update fee structure settings.">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 shadow-sm">
          Fee structure not found.
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout title="Edit Fee Structure" subtitle="Update fee structure settings.">
      <FeeStructureBuilder
        feeComponentOptions={feeComponentOptions}
        classOptions={classOptions}
        form={form}
        onToggleComponent={toggleComponent}
        onRemoveComponent={removeComponent}
        totalFee={totalFee}
        onSave={(selection: StudentSelectionPayload) => void submit(selection)}
        isSaving={isSubmitting}
        onBack={() => navigate('/fee-structures')}
        // ← ye sab add karo
        compPage={compPage}
        compTotalPages={compTotalPages}
        compTotal={compTotal}
        compPageSize={compPageSize}
        compLoading={isFeeComponentsLoading}
        onCompPageChange={setCompPage}
        initialSelectedStudentIds={feeStructure.selectedStudentIds ?? []}
        initialStudentSelection={feeStructure.studentSelection ?? null}
      />
    </DashboardLayout>
  )
}
