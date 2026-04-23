import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { FeeComponentForm } from '../components/feeComponents/FeeComponentForm'
import { useFeeComponentDetail } from '../features/feeStructure/useFeeComponents'
import { useFeeComponentForm } from '../features/feeStructure/useFeeComponentForm'
import DashboardLayout from '../components/layout/DashboardLayout'

export function EditFeeComponentPage() {
  const navigate = useNavigate()
  const { componentId } = useParams<{ componentId: string }>()

  const { data: initialData } = useFeeComponentDetail(
    componentId
  )

  const { form, submit, resetForm, isSubmitting, isEditMode } =
    useFeeComponentForm({
      mode: 'edit',
      initialData,
      componentId,
      onSuccess: () => {
        navigate('/fee-components')
      },
    })

  useEffect(() => {
    if (initialData) {
      form.reset({
        code: initialData.code,
        name: initialData.name,
        description: initialData.description ?? '',
        category: initialData.category,
        recurrenceType: initialData.recurrenceType,
        defaultAmount: String(initialData.defaultAmount),
        isOptional: initialData.isOptional,
        isActive: initialData.isActive,
      })
    }
  }, [form, initialData])



  return (

    <DashboardLayout title="Edit Fee Component" subtitle="Manage your school's fee components">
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