// src/pages/CreateFeeStructurePage.tsx

import { useNavigate } from 'react-router-dom'
import DashboardLayout from '../components/layout/DashboardLayout'
import { FeeStructureBuilder } from '../components/feeStructures/FeeStructureBuilder'
import { useFeeComponentOptions } from '../features/feeStructure/useFeeComponents'
import { useFeeStructureForm } from '../features/feeStructure/useFeeStructureForm'
import { useClassOptions } from '../features/feeStructure/useClassOptions'
import { useAcademicSessionOptions } from '../features/feeStructure/useAcademicSessionOptions'
import { useStudentOptions } from '../features/feeStructure/useStudentOptions'

// ✅ async NAHI — normal function
export default function CreateFeeStructurePage() {
  const navigate = useNavigate()

  const { data: feeComponentOptions = [] } = useFeeComponentOptions()
  const { data: classOptions = [] }           = useClassOptions()
  const { data: academicSessionOptions = [] } = useAcademicSessionOptions()

  const {
    form,
    toggleComponent,
    removeComponent,
    addSection,
    removeSection,
    updateSectionName,
    submit,
    totalFee,
    isSubmitting,
  } = useFeeStructureForm({
    mode: 'create',
    onSuccess: () => navigate('/fee-structures'),
  })

  const applicabilityType = form.watch('applicabilityType')

  const {
    data: studentResult,
  } = useStudentOptions({
    enabled: applicabilityType === 'SELECTED_STUDENTS',
  })

  const studentOptions = studentResult?.students ?? []

  return (
    <DashboardLayout
      title="Fee Structure Builder"
      subtitle="Create fee structures by selecting components"
    >
      <FeeStructureBuilder
        feeComponentOptions={feeComponentOptions}
        academicSessionOptions={academicSessionOptions}
        classOptions={classOptions}
        studentOptions={studentOptions}
      isStudentsLoading={applicabilityType === 'SELECTED_STUDENTS' && !studentResult}
        form={form}
        onToggleComponent={toggleComponent}
        onRemoveComponent={removeComponent}
        onAddSection={addSection}
        onRemoveSection={removeSection}
        onUpdateSectionName={updateSectionName}
        totalFee={totalFee}
        onSave={() => void submit()}
        isSaving={isSubmitting}
      />
    </DashboardLayout>
  )
}