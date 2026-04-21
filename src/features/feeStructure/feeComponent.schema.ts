import { z } from 'zod'
import {
  feeComponentCategoryValues,
  feeComponentRecurrenceTypeValues,
  type CreateFeeComponentPayload,
} from './feeComponent.types'

export const feeComponentFormSchema = z.object({
  code: z.string().trim().min(2, 'Component code is required').max(30, 'Component code must be at most 30 characters'),
  name: z.string().trim().min(2, 'Component name is required').max(100, 'Component name must be at most 100 characters'),
  description: z.string().trim().max(300, 'Description must be at most 300 characters'),
  category: z.string().trim().min(1, 'Category is required').refine(
    (value) =>
      feeComponentCategoryValues.includes(
        value as (typeof feeComponentCategoryValues)[number]
      ),
    { message: 'Category is required' }
  ),
  recurrenceType: z.string().trim().min(1, 'Recurrence type is required').refine(
    (value) =>
      feeComponentRecurrenceTypeValues.includes(
        value as (typeof feeComponentRecurrenceTypeValues)[number]
      ),
    { message: 'Recurrence type is required' }
  ),
  defaultAmount: z.string().trim().min(1, 'Default amount is required').refine(
    (value) => !Number.isNaN(Number(value)),
    { message: 'Default amount must be a valid number' }
  ).refine(
    (value) => Number(value) >= 0,
    { message: 'Default amount cannot be negative' }
  ),
  isOptional: z.boolean(),
  isActive: z.boolean(),
})

export type FeeComponentFormSchemaInput = z.input<typeof feeComponentFormSchema>
export type FeeComponentFormSchemaOutput = z.output<typeof feeComponentFormSchema>

export const defaultFeeComponentFormValues: FeeComponentFormSchemaInput = {
  code: '',
  name: '',
  description: '',
  category: '',
  recurrenceType: '',
  defaultAmount: '',
  isOptional: false,
  isActive: true,
}

export function mapFeeComponentFormToPayload(
  values: FeeComponentFormSchemaOutput
): CreateFeeComponentPayload {
  return {
    code: values.code.trim(),
    name: values.name.trim(),
    description: values.description.trim(),
    category: values.category as CreateFeeComponentPayload['category'],
    recurrenceType: values.recurrenceType as CreateFeeComponentPayload['recurrenceType'],
    defaultAmount: Number(values.defaultAmount),
    isOptional: values.isOptional,
    isActive: values.isActive,
  }
}