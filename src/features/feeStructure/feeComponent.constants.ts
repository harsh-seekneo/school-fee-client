import type {
  FeeComponentCategory,
  FeeComponentRecurrenceType,
  FeeComponentStatus,
} from './feeComponent.types'

export const feeComponentCategoryOptions: Array<{
  label: string
  value: FeeComponentCategory
}> = [
  { label: 'Tuition', value: 'TUITION' },
  { label: 'Admission', value: 'ADMISSION' },
  { label: 'Exam', value: 'EXAM' },
  { label: 'Transport', value: 'TRANSPORT' },
  { label: 'Fine', value: 'FINE' },
  { label: 'Other', value: 'OTHER' },
]

export const feeComponentRecurrenceTypeOptions: Array<{
  label: string
  value: FeeComponentRecurrenceType
}> = [
  { label: 'One Time', value: 'ONE_TIME' },
  { label: 'Monthly', value: 'MONTHLY' },
  { label: 'Quarterly', value: 'QUARTERLY' },
  { label: 'Yearly', value: 'YEARLY' },
]

export const feeComponentStatusOptions: Array<{
  label: string
  value: FeeComponentStatus | 'ALL'
}> = [
  { label: 'All Status', value: 'ALL' },
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Inactive', value: 'INACTIVE' },
]

export const feeComponentCategoryFilterOptions: Array<{
  label: string
  value: FeeComponentCategory | 'ALL'
}> = [
  { label: 'All Categories', value: 'ALL' },
  { label: 'Tuition', value: 'TUITION' },
  { label: 'Admission', value: 'ADMISSION' },
  { label: 'Exam', value: 'EXAM' },
  { label: 'Transport', value: 'TRANSPORT' },
  { label: 'Fine', value: 'FINE' },
  { label: 'Other', value: 'OTHER' },
]