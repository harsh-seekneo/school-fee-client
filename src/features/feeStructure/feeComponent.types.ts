export const feeComponentCategoryValues = [
  'TUITION',
  'ADMISSION',
  'EXAM',
  'TRANSPORT',
  'FINE',
  'OTHER',
] as const

export const feeComponentRecurrenceTypeValues = [
  'ONE_TIME',
  'MONTHLY',
  'QUARTERLY',
  'YEARLY',
] as const

export type FeeComponentCategory = (typeof feeComponentCategoryValues)[number]

export type FeeComponentRecurrenceType =
  (typeof feeComponentRecurrenceTypeValues)[number]

export type FeeComponentStatus = 'ACTIVE' | 'INACTIVE' |'DRAFT' | 'ALL'

export type FeeComponentListItem = {
  _id: string
  code: string
  name: string
  description: string
  category: FeeComponentCategory
  recurrenceType: FeeComponentRecurrenceType
  defaultAmount: number
  isOptional: boolean
  isActive: boolean
  status: FeeComponentStatus
  createdAt: string
  updatedAt: string
}

export type FeeComponentDetails = FeeComponentListItem

export type FeeComponentTableQuery = {
  search: string
  category: FeeComponentCategory | 'ALL'
  status: FeeComponentStatus | 'ALL'
  page: number
  limit: number
  sortBy: 'name' | 'defaultAmount' | 'createdAt' | 'updatedAt'
  sortOrder: 'asc' | 'desc'
}

export type FeeComponentListResponse = {
  items: FeeComponentListItem[]
  meta: {
    page: number
    limit: number
    totalItems: number
    totalPages: number
  }
}

export type FeeComponentOption = {
  name: string
  _id: string
  frequency: FeeComponentRecurrenceType
  description: string
  defaultAmount: number
  recurrenceType: FeeComponentRecurrenceType
  category: FeeComponentCategory
  isOptional: boolean
}

export type FeeComponentFormValues = {
  code: string
  name: string
  description: string
  category: '' | FeeComponentCategory
  recurrenceType: '' | FeeComponentRecurrenceType
  defaultAmount: string
  isOptional: boolean
  isActive: boolean
}

export type CreateFeeComponentPayload = {
  code: string
  name: string
  description: string
  category: FeeComponentCategory
  recurrenceType: FeeComponentRecurrenceType
  defaultAmount: number
  isOptional: boolean
  isActive: boolean
}

export type UpdateFeeComponentPayload = Partial<CreateFeeComponentPayload>

export type FeeComponentStudentListItem = {
  studentId: string
  studentMongoId: string
  fullName: string
  className: string
  section: string
  contactNumber: string
  feeStatus: 'PAID' | 'PENDING' | 'PARTIAL' | 'OVERDUE'
  totalFees: number
}

export type FeeComponentStudentListResponse = {
  component: {
    _id: string
    name: string
    description: string
    defaultAmount: number
  }
  items: FeeComponentStudentListItem[]
  meta: {
    page: number
    limit: number
    totalItems: number
    totalPages: number
  }
}