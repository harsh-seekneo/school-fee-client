import { useMemo } from 'react'
import { Controller, type UseFormReturn } from 'react-hook-form'
import type { FeeComponentFormSchemaInput } from '../../features/feeStructure/feeComponent.schema'
import { feeComponentCategoryOptions, feeComponentRecurrenceTypeOptions } from '../../features/feeStructure/feeComponent.constants'


type Props = {
  form: UseFormReturn<FeeComponentFormSchemaInput, unknown, any>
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
    control,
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

      <div className="grid gap-5 px-6 py-6">
        <div className="grid gap-2">
          <label htmlFor="code" className="text-sm font-medium text-slate-700">
            Component Code <span className="text-red-500">*</span>
          </label>
          <input
            id="code"
            type="text"
            placeholder="e.g. TUTION-001"
            {...register('code')}
            className="h-11 rounded-xl border border-black/10 bg-white px-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500"
          />
          {errors.code?.message && (
            <p className="text-sm text-red-600">{errors.code.message}</p>
          )}
        </div>

        <div className="grid gap-2">
          <label htmlFor="name" className="text-sm font-medium text-slate-700">
            Component Name <span className="text-red-500">*</span>
          </label>
          <input
            id="name"
            type="text"
            placeholder="e.g. Tuition Fee"
            {...register('name')}
            className="h-11 rounded-xl border border-black/10 bg-white px-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500"
          />
          {errors.name?.message && (
            <p className="text-sm text-red-600">{errors.name.message}</p>
          )}
        </div>

        <div className="grid gap-2">
          <label
            htmlFor="description"
            className="text-sm font-medium text-slate-700"
          >
            Description
          </label>
          <textarea
            id="description"
            rows={4}
            placeholder="Brief description of this fee component..."
            {...register('description')}
            className="rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500"
          />
          {errors.description?.message && (
            <p className="text-sm text-red-600">
              {errors.description.message}
            </p>
          )}
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Controller
            control={control}
            name="category"
            render={({ field }) => (
              <div className="grid gap-2">
                <label
                  htmlFor="category"
                  className="text-sm font-medium text-slate-700"
                >
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  id="category"
                  value={field.value}
                  onChange={field.onChange}
                  className="h-11 rounded-xl border border-black/10 bg-white px-4 text-sm outline-none transition focus:border-blue-500"
                >
                  <option value="">Select category</option>
                  {feeComponentCategoryOptions.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
                {errors.category?.message && (
                  <p className="text-sm text-red-600">
                    {errors.category.message}
                  </p>
                )}
              </div>
            )}
          />

          <Controller
            control={control}
            name="recurrenceType"
            render={({ field }) => (
              <div className="grid gap-2">
                <label
                  htmlFor="recurrenceType"
                  className="text-sm font-medium text-slate-700"
                >
                  Recurrence Type <span className="text-red-500">*</span>
                </label>
                <select
                  id="recurrenceType"
                  value={field.value}
                  onChange={field.onChange}
                  className="h-11 rounded-xl border border-black/10 bg-white px-4 text-sm outline-none transition focus:border-blue-500"
                >
                  <option value="">Select recurrence</option>
                  {feeComponentRecurrenceTypeOptions.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
                {errors.recurrenceType?.message && (
                  <p className="text-sm text-red-600">
                    {errors.recurrenceType.message}
                  </p>
                )}
              </div>
            )}
          />
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="grid gap-2">
            <label
              htmlFor="defaultAmount"
              className="text-sm font-medium text-slate-700"
            >
              Default Amount <span className="text-red-500">*</span>
            </label>
            <input
              id="defaultAmount"
              type="text"
              inputMode="numeric"
              placeholder="0"
              {...register('defaultAmount')}
              className="h-11 rounded-xl border border-black/10 bg-white px-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500"
            />
            {errors.defaultAmount?.message && (
              <p className="text-sm text-red-600">
                {errors.defaultAmount.message}
              </p>
            )}
          </div>

          <div className="flex items-end gap-4">
            <label className="flex flex-1 items-center gap-3 rounded-xl border border-black/10 px-4 py-3">
              <input
                type="checkbox"
                {...register('isOptional')}
                className="h-4 w-4 rounded border-black/20 text-blue-600 focus:ring-blue-500"
              />
              <div>
                <p className="text-sm font-medium text-slate-700">
                  Optional Fee
                </p>
                <p className="text-xs text-slate-500">
                  Students can skip this component if allowed.
                </p>
              </div>
            </label>

            <label className="flex flex-1 items-center gap-3 rounded-xl border border-black/10 px-4 py-3">
              <input
                type="checkbox"
                {...register('isActive')}
                className="h-4 w-4 rounded border-black/20 text-blue-600 focus:ring-blue-500"
              />
              <div>
                <p className="text-sm font-medium text-slate-700">
                  Active
                </p>
                <p className="text-xs text-slate-500">
                  Visible in fee structure builder.
                </p>
              </div>
            </label>
          </div>
        </div>
      </div>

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