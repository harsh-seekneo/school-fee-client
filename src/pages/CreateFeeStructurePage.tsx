import { useNavigate } from 'react-router-dom'
import { FeeStructureBuilder } from '../components/feeStructures/FeeStructureBuilder'
import { useFeeComponentOptions } from '../features/feeStructure/useFeeComponents'
import { useFeeStructureForm } from '../features/feeStructure/useFeeStructureForm'
import { useFeeStructureOptions } from '../features/feeStructure/useFeeStructures'
import DashboardLayout from '../components/layout/DashboardLayout'

export  default function CreateFeeStructurePage() {
  const navigate = useNavigate()

  const {
    data: feeComponentOptions = [],
  } = useFeeComponentOptions()

  const {
    data: feeStructureOptions,
  } = useFeeStructureOptions()

  const {
    form,
    toggleComponent,
    removeComponent,
    submit,
    totalFee,
    isSubmitting,
  } = useFeeStructureForm({
    mode: 'create',
    onSuccess: () => {
      navigate('/fee-structures')
    },
  })

  const selectedIds = form
    .watch('selectedComponents')
    .map((item) => item.feeComponentId)


    console.log(feeStructureOptions);
    


  return (
<DashboardLayout title="Create Fee Structure" subtitle="Set up a new fee structure for your school">
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <button
          type="button"
          onClick={() => navigate('/fee-structure')}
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