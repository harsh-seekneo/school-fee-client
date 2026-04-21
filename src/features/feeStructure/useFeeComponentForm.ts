import { useEffect, useMemo } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import {
  createFeeComponent,
  updateFeeComponent,
} from './feeComponent.api'
import { feeComponentQueryKeys } from './useFeeComponents'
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
  initialData?: FeeComponentDetails
  componentId?: string
  onSuccess?: (component: FeeComponentDetails) => void
}

export function useFeeComponentForm({
  mode,
  initialData,
  componentId,
  onSuccess,
}: UseFeeComponentFormParams) {
  const queryClient = useQueryClient()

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

  const createMutation = useMutation({
    mutationFn: createFeeComponent,
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: feeComponentQueryKeys.all })
      onSuccess?.(data)
    },
  })

  const updateMutation = useMutation({
    mutationFn: (payload: FeeComponentFormSchemaOutput) => {
      if (!componentId) throw new Error('Component id is required')
      return updateFeeComponent(componentId, mapFeeComponentFormToPayload(payload))
    },
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: feeComponentQueryKeys.all })
      onSuccess?.(data)
    },
  })

  const submit = async () => {
    const valid = await form.trigger()
    if (!valid) return

    const values = form.getValues()

    if (mode === 'create') {
      await createMutation.mutateAsync(mapFeeComponentFormToPayload(values))
      return
    }

    await updateMutation.mutateAsync(values)
  }

  const resetForm = () => form.reset(defaultValues)

  return {
    form,
    submit,
    resetForm,
    isSubmitting: createMutation.isPending || updateMutation.isPending,
    isEditMode: mode === 'edit',
  }
}