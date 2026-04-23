import { useNavigate } from 'react-router-dom'
import { FeeComponentForm } from '../components/feeComponents/FeeComponentForm'
import { useFeeComponentForm } from '../features/feeStructure/useFeeComponentForm'
import DashboardLayout from '../components/layout/DashboardLayout'

export function AddFeeComponentPage() {
  const navigate = useNavigate()

  const { form, submit, resetForm, isSubmitting, isEditMode } =
    useFeeComponentForm({
      mode: 'create',
      initialData: null,
      onSuccess: () => {
        navigate('/fee-components')
      },
    })

  return (
    <DashboardLayout title="Add Fee Component" subtitle="Create a new fee component for your fee structures">
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <button
          type="button"
          onClick={() => navigate('/fee-components')}
          className="font-medium text-slate-700 transition hover:text-blue-600"
        >
          ← Back to Fee Components
        </button>
      </div>

      <FeeComponentForm
        form={form}
        onSubmit={submit}
        onCancel={resetForm}
        isSubmitting={isSubmitting}
        isEditMode={isEditMode}
      />
    </div>
    </DashboardLayout>
  )
}