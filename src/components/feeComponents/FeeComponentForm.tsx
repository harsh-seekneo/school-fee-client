import { useMemo } from 'react'
import type { UseFormReturn } from 'react-hook-form'
import type { FeeComponentFormSchemaInput, FeeComponentFormSchemaOutput } from '../../features/feeStructure/feeComponent.schema'

type Props = {
  form: UseFormReturn<FeeComponentFormSchemaInput, unknown, FeeComponentFormSchemaOutput>
  onSubmit: () => Promise<void>
  onCancel: () => void
  isSubmitting?: boolean
  isEditMode?: boolean
}

export function FeeComponentForm({
  form,
  onSubmit,
  onCancel,
  isSubmitting = false,
  isEditMode = false,
}: Props) {
  const {
    register,
    formState: { errors, isValid },
  } = form

  const submitLabel = useMemo(
    () => (isEditMode ? 'Update Component' : 'Add Component'),
    [isEditMode]
  )

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        void onSubmit()
      }}
      className="rounded-2xl border border-black/10 bg-white shadow-sm"
    >
      {/* Header */}
      <div className="border-b border-black/10 px-6 py-5">
        <h2 className="text-xl font-semibold text-slate-900">
          {isEditMode ? 'Edit Fee Component' : 'Add Fee Component'}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {isEditMode
            ? 'Update fee component details and save the changes.'
            : 'Create a new fee component for fee structures.'}
        </p>
      </div>

      {/* Fields */}
      <div className="grid gap-5 px-6 py-6">

        {/* Component Name */}
        <div className="grid gap-2">
          <label htmlFor="name" className="text-sm font-medium text-slate-700">
            Component Name <span className="text-red-500">*</span>
          </label>
          <input
            id="name"
            type="text"
            placeholder="e.g., Tuition Fee, Books, Uniform"
            {...register('name')}
            className="h-11 rounded-xl border border-black/10 bg-white px-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500"
          />
          {errors.name?.message && (
            <p className="text-sm text-red-600">{errors.name.message}</p>
          )}
        </div>

        {/* Default Amount */}
        <div className="grid gap-2">
          <label htmlFor="defaultAmount" className="text-sm font-medium text-slate-700">
            Default Amount <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-400">
              ₹
            </span>
            <input
              id="defaultAmount"
              type="text"
              inputMode="numeric"
              placeholder="0.00"
              {...register('defaultAmount')}
              className="h-11 w-full rounded-xl border border-black/10 bg-white pl-8 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500"
            />
          </div>
          {errors.defaultAmount?.message && (
            <p className="text-sm text-red-600">{errors.defaultAmount.message}</p>
          )}
        </div>

        {/* Description */}
        <div className="grid gap-2">
          <label htmlFor="description" className="text-sm font-medium text-slate-700">
            Description{' '}
            <span className="text-slate-400 font-normal">(Optional)</span>
          </label>
          <textarea
            id="description"
            rows={4}
            placeholder="Brief description of this fee component..."
            {...register('description')}
            className="rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 resize-none"
          />
          {errors.description?.message && (
            <p className="text-sm text-red-600">{errors.description.message}</p>
          )}
        </div>

      </div>

      {/* Footer Buttons */}
      <div className="flex flex-col gap-3 border-t border-black/10 px-6 py-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex h-11 items-center justify-center rounded-xl border border-black/10 px-5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSubmitting || !isValid}
          className="inline-flex h-11 items-center justify-center rounded-xl bg-blue-600 px-5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  )
}
