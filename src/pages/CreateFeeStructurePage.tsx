// src/pages/CreateFeeStructurePage.tsx

import { useNavigate } from 'react-router-dom'
import DashboardLayout from '../components/layout/DashboardLayout'
import { FeeStructureBuilder } from '../components/feeStructures/FeeStructureBuilder'
import { useFeeComponentOptions } from '../features/feeStructure/useFeeComponents'
import { useFeeStructureForm } from '../features/feeStructure/useFeeStructureForm'
import { useClassOptions } from '../features/feeStructure/useClassOptions'
import type { StudentSelectionPayload } from '../features/feeStructure/feeStructure.types'

export default function CreateFeeStructurePage() {
  const navigate = useNavigate()

  const {
  data: feeComponentOptions = [],
  page: compPage,
  setPage: setCompPage,
  total: compTotal,
  totalPages: compTotalPages,
  pageSize: compPageSize,
  isLoading: compLoading,
} = useFeeComponentOptions()
  const { data: classOptions = [] }         = useClassOptions()

  const {
    form,
    toggleComponent,
    removeComponent,
    submit,
    totalFee,
    isSubmitting,
  } = useFeeStructureForm({
    mode: 'create',
    onSuccess: () => navigate('/fee-structures'),
  })

  return (
    <DashboardLayout
      title="Fee Structure Builder"
      subtitle="Create fee structures by selecting components"
    >
      <FeeStructureBuilder
      feeComponentOptions={feeComponentOptions}
  compPage={compPage}
  compTotalPages={compTotalPages}
  compTotal={compTotal}
  compPageSize={compPageSize}
  compLoading={compLoading}
  onCompPageChange={setCompPage}
        classOptions={classOptions}
        form={form}
        onToggleComponent={toggleComponent}
        onRemoveComponent={removeComponent}
        totalFee={totalFee}
        onSave={(selection: StudentSelectionPayload) => void submit(selection)}
        isSaving={isSubmitting}
      />
    </DashboardLayout>
  )
}