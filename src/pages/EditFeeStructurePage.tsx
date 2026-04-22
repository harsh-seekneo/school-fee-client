import { useNavigate, useParams } from 'react-router-dom'
import { FeeStructureBuilder } from '../components/feeStructures/FeeStructureBuilder'
import { useFeeComponentOptions } from '../features/feeStructure/useFeeComponents'
import { useFeeStructureForm } from '../features/feeStructure/useFeeStructureForm'
import { useFeeStructureDetail, useFeeStructureOptions } from '../features/feeStructure/useFeeStructures'
import DashboardLayout from '../components/layout/DashboardLayout'


export default function EditFeeStructurePage() {
  const navigate = useNavigate()
  const { feeStructureId } = useParams<{ feeStructureId: string }>()

  const {
    data: feeStructure,
    isLoading: isFeeStructureLoading,
    isError,
  } = useFeeStructureDetail(feeStructureId)

  const {
    data: feeComponentOptions = [],
    isLoading: isFeeComponentsLoading,
  } = useFeeComponentOptions()

  const {
    data: feeStructureOptions,
    isLoading: isFeeStructureOptionsLoading,
  } = useFeeStructureOptions()

  const {
    form,
    toggleComponent,
    removeComponent,
    submit,
    totalFee,
    isSubmitting,
  } = useFeeStructureForm({
    mode: 'edit',
    initialData: feeStructure,
    feeStructureId,
    onSuccess: () => {
      navigate('/fee-structures')
    },
  })

  const selectedIds = form
    .watch('selectedComponents')
    .map((item) => item.feeComponentId)

  if (
    isFeeStructureLoading ||
    isFeeComponentsLoading ||
    isFeeStructureOptionsLoading
  ) {
    return (
      <DashboardLayout title="Students" subtitle="Manage your school's student records">
      <div className="rounded-2xl border border-black/10 bg-white p-6 text-sm text-slate-500 shadow-sm">
        Loading fee structure...
      </div>
      </DashboardLayout>
    )
  }

  if (isError || !feeStructureId || !feeStructure) {
    return (
      <DashboardLayout title="Students" subtitle="Manage your school's student records">
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 shadow-sm">
        Fee structure not found.
      </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout title="Edit Fee Structure" subtitle="Update fee structure settings and assigned components.">
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <button
          type="button"
          onClick={() => navigate('/fee-structures')}
          className="font-medium text-slate-700 transition hover:text-blue-600"
        >
          ← Back to Fee Structures
        </button>
      </div>

      

      <FeeStructureBuilder
        feeComponentOptions={feeComponentOptions}
        academicSessionOptions={feeStructureOptions?.academicSessions ?? []}
        classOptions={feeStructureOptions?.classes ?? []}
        studentOptions={feeStructureOptions?.students ?? []}
        currentSelectedIds={selectedIds}
        onToggleComponent={toggleComponent}
        onRemoveComponent={removeComponent}
        totalFee={totalFee}
        assignMode={form.watch('assignMode')}
        onAssignModeChange={(mode) =>
          form.setValue('assignMode', mode, { shouldDirty: true })
        }
        academicSessionId={form.watch('academicSessionId')}
        onAcademicSessionChange={(value) =>
          form.setValue('academicSessionId', value, { shouldDirty: true })
        }
        classId={form.watch('classId')}
        onClassChange={(value) =>
          form.setValue('classId', value, { shouldDirty: true })
        }
        studentIds={form.watch('studentIds')}
        onStudentIdsChange={(value) =>
          form.setValue('studentIds', value, { shouldDirty: true })
        }
        status={form.watch('status')}
        onStatusChange={(value) =>
          form.setValue('status', value, { shouldDirty: true })
        }
        onSave={() => {
          void submit()
        }}
        isSaving={isSubmitting}
      />
    </div>
    </DashboardLayout>
  )
}