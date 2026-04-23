// src/pages/EditFeeStructurePage.tsx

import { useNavigate, useParams } from 'react-router-dom'
import DashboardLayout from '../components/layout/DashboardLayout'
import { FeeStructureBuilder } from '../components/feeStructures/FeeStructureBuilder'
import { useFeeComponentOptions } from '../features/feeStructure/useFeeComponents'
import { useFeeStructureForm } from '../features/feeStructure/useFeeStructureForm'
import { useFeeStructureDetail } from '../features/feeStructure/useFeeStructures'
import { useClassOptions } from '../features/feeStructure/useClassOptions'
import { useAcademicSessionOptions } from '../features/feeStructure/useAcademicSessionOptions'
import { useStudentOptions } from '../features/feeStructure/useStudentOptions'

export default function EditFeeStructurePage() {
  const navigate       = useNavigate()
  const { feeStructureId } = useParams<{ feeStructureId: string }>()

  // ── Existing record ────────────────────────────────────────────────────────
  const {
    data: feeStructure,
    isLoading: isFeeStructureLoading,
    error: feeStructureError,
  } = useFeeStructureDetail(feeStructureId)

  // ── Fee component checkbox list ───────────────────────────────────────────
  const {
    data: feeComponentOptions = [],
    isLoading: isFeeComponentsLoading,
  } = useFeeComponentOptions()

  // ── Dropdowns — always needed ─────────────────────────────────────────────
  const { data: classOptions = [],           isLoading: isClassLoading }   = useClassOptions()
  const { data: academicSessionOptions = [], isLoading: isSessionLoading } = useAcademicSessionOptions()

  // ── Form ───────────────────────────────────────────────────────────────────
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
    mode: 'edit',
    initialData: feeStructure ?? undefined,
    feeStructureId,
    onSuccess: () => navigate('/fee-structures'),
  })

  // ── Students — fetched ONLY when selected-student mode is active ──────────
  const applicabilityType = form.watch('applicabilityType')

  const {
    data: studentResult,
    isLoading: isStudentsLoading,
  } = useStudentOptions({
    enabled: applicabilityType === 'SELECTED_STUDENTS',
  })

  const studentOptions = studentResult?.students ?? []

  // ── Loading guard (students are lazy — not a page blocker) ────────────────
  const isPageLoading =
    isFeeStructureLoading ||
    isFeeComponentsLoading ||
    isClassLoading ||
    isSessionLoading

  if (isPageLoading) {
    return (
      <DashboardLayout
        title="Edit Fee Structure"
        subtitle="Update fee structure settings and assigned components."
      >
        <div className="rounded-2xl border border-black/10 bg-white p-6 text-sm text-slate-500 shadow-sm">
          Loading fee structure...
        </div>
      </DashboardLayout>
    )
  }

  if (feeStructureError || !feeStructureId || !feeStructure) {
    return (
      <DashboardLayout
        title="Edit Fee Structure"
        subtitle="Update fee structure settings and assigned components."
      >
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 shadow-sm">
          Fee structure not found.
        </div>
      </DashboardLayout>
    )
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <DashboardLayout
      title="Edit Fee Structure"
      subtitle="Update fee structure settings and assigned components."
    >
      <FeeStructureBuilder
        feeComponentOptions={feeComponentOptions}
        academicSessionOptions={academicSessionOptions}
        classOptions={classOptions}
        studentOptions={studentOptions}
        isStudentsLoading={isStudentsLoading}
        form={form}
        onToggleComponent={toggleComponent}
        onRemoveComponent={removeComponent}
        onAddSection={addSection}
        onRemoveSection={removeSection}
        onUpdateSectionName={updateSectionName}
        totalFee={totalFee}
        onSave={() => void submit()}
        isSaving={isSubmitting}
        onBack={() => navigate('/fee-structures')}
      />
    </DashboardLayout>
  )
}