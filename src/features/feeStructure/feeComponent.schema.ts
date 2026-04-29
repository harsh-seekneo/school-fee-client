import { z } from 'zod'
import type { CreateFeeComponentPayload } from './feeComponent.types'

export const feeComponentFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Component name is required')
    .max(100, 'Component name must be at most 100 characters'),

  defaultAmount: z
    .string()
    .trim()
    .min(1, 'Default amount is required')
    .refine(
      (value) => !Number.isNaN(Number(value)),
      { message: 'Default amount must be a valid number' }
    )
    .refine(
      (value) => Number(value) >= 0,
      { message: 'Default amount cannot be negative' }
    ),

  description: z
    .string()
    .trim()
    .max(300, 'Description must be at most 300 characters')
    .optional(),
})

export type FeeComponentFormSchemaInput = z.input<typeof feeComponentFormSchema>
export type FeeComponentFormSchemaOutput = z.output<typeof feeComponentFormSchema>

export const defaultFeeComponentFormValues: FeeComponentFormSchemaInput = {
  name: '',
  defaultAmount: '',
  description: '',
}

export function mapFeeComponentFormToPayload(
  values: FeeComponentFormSchemaOutput
): CreateFeeComponentPayload {
  return {
    name: values.name,
    defaultAmount: Number(values.defaultAmount),
    description: values.description ?? '',
  }
}
