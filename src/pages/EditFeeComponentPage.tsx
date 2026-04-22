import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { FeeComponentForm } from '../components/feeComponents/FeeComponentForm'
import { useFeeComponentDetail } from '../features/feeStructure/useFeeComponents'
import { useFeeComponentForm } from '../features/feeStructure/useFeeComponentForm'

export function EditFeeComponentPage() {
  const navigate = useNavigate()
  const { componentId } = useParams<{ componentId: string }>()

  const { data: initialData, isLoading, isError } = useFeeComponentDetail(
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

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-black/10 bg-white p-6 text-sm text-slate-500 shadow-sm">
        Loading fee component...
      </div>
    )
  }

  if (isError || !componentId) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 shadow-sm">
        Fee component not found or failed to load.
      </div>
    )
  }

  return (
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
  )
}