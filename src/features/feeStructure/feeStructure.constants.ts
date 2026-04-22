import type {
  FeeStructureAssignMode,
  FeeStructureStatus,
} from './feeStructure.types'

export const feeStructureAssignModeOptions: Array<{
  label: string
  value: FeeStructureAssignMode
}> = [
  { label: 'Entire Class', value: 'CLASS' },
  { label: 'Selected Students', value: 'STUDENT' },
]

export const feeStructureStatusOptions: Array<{
  label: string
  value: FeeStructureStatus | 'ALL'
}> = [
  { label: 'All Status', value: 'ALL' },
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Inactive', value: 'INACTIVE' },
  { label: 'Draft', value: 'DRAFT' },
]

export const feeStructureSortOptions: Array<{
  label: string
  value: 'createdAt' | 'updatedAt' | 'totalAmount' | 'className'
}> = [
  { label: 'Created At', value: 'createdAt' },
  { label: 'Updated At', value: 'updatedAt' },
  { label: 'Total Amount', value: 'totalAmount' },
  { label: 'Class Name', value: 'className' },
]

export const feeStructurePageSizeOptions = [10, 20, 50] as const