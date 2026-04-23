import { useEffect, useMemo, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import {
  createFeeComponent,
  updateFeeComponent,
} from './feeComponent.api'
import {
  defaultFeeComponentFormValues,
  feeComponentFormSchema,
  mapFeeComponentFormToPayload,
  type FeeComponentFormSchemaInput,
  type FeeComponentFormSchemaOutput,
} from './feeComponent.schema'
import type { FeeComponentDetails } from './feeComponent.types'

type UseFeeComponentFormParams = {
  mode: 'create' | 'edit'
  initialData: FeeComponentDetails | null
  componentId?: string
  onSuccess?: (component: FeeComponentDetails) => void
}

export function useFeeComponentForm({
  mode,
  initialData,
  componentId,
  onSuccess,
}: UseFeeComponentFormParams) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const defaultValues = useMemo<FeeComponentFormSchemaInput>(() => {
    if (mode === 'edit' && initialData) {
      return {
        code: initialData.code,
        name: initialData.name,
        description: initialData.description ?? '',
        category: initialData.category,
        recurrenceType: initialData.recurrenceType,
        defaultAmount: String(initialData.defaultAmount),
        isOptional: initialData.isOptional,
        isActive: initialData.isActive,
      }
    }
    return defaultFeeComponentFormValues
  }, [initialData, mode])

  const form = useForm<
    FeeComponentFormSchemaInput,
    unknown,
    FeeComponentFormSchemaOutput
  >({
    resolver: zodResolver(feeComponentFormSchema),
    defaultValues,
    mode: 'onChange',
  })

  useEffect(() => {
    form.reset(defaultValues)
  }, [defaultValues, form])

  const submit = async () => {
    setError(null)

    const valid = await form.trigger()
    if (!valid) return

    const values = form.getValues()

    try {
      setIsSubmitting(true)

      if (mode === 'create') {
        const res = await createFeeComponent(
          mapFeeComponentFormToPayload(values)
        )
        onSuccess?.(res)
      } else {
        if (!componentId) throw new Error('Component id is required')

        const res = await updateFeeComponent(
          componentId,
          mapFeeComponentFormToPayload(values)
        )
        onSuccess?.(res)
      }
    } catch (err: any) {
      setError(err?.message || 'Something went wrong')
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    form,
    submit,
    resetForm: () => form.reset(defaultValues),
    isSubmitting,
    isEditMode: mode === 'edit',
    error,
  }
}