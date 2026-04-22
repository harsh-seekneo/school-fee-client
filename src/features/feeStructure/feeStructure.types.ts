export type FeeStructureAssignMode = 'CLASS' | 'STUDENT'

export type FeeStructureStatus = 'ACTIVE' | 'INACTIVE' | 'DRAFT'

export type FeeStructureComponentItem = {
  feeComponentId: string
  componentName: string
  description?: string
  amount: number
  recurrenceType: 'ONE_TIME' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY'
  isOptional: boolean
}

export type FeeStructureListItem = {
  _id: string
  classId: string
  className: string
  section?: string
  academicSessionId: string
  academicSessionName: string
  totalAmount: number
  status: FeeStructureStatus
  componentsCount: number
  componentsPreview: FeeStructureComponentItem[]
  createdAt: string
  updatedAt: string
}

export type FeeStructureListResponse = {
  items: FeeStructureListItem[]
  meta: {
    page: number
    limit: number
    totalItems: number
    totalPages: number
  }
}

export type FeeStructureDetails = {
  _id: string
  classId: string
  className: string
  section?: string
  academicSessionId: string
  academicSessionName: string
  assignMode: FeeStructureAssignMode
  studentIds: string[]
  totalAmount: number
  status: FeeStructureStatus
  components: FeeStructureComponentItem[]
  createdAt: string
  updatedAt: string
}

export type FeeStructureListQuery = {
  search: string
  academicSessionId: string | 'ALL'
  status: FeeStructureStatus | 'ALL'
  page: number
  limit: number
  sortBy: 'createdAt' | 'updatedAt' | 'totalAmount' | 'className'
  sortOrder: 'asc' | 'desc'
}

export type FeeStructureFormComponentSelection = {
  feeComponentId: string
  componentName: string
  amount: number
  recurrenceType: 'ONE_TIME' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY'
  isOptional: boolean
}

export type FeeStructureBuilderFormValues = {
  assignMode: FeeStructureAssignMode
  academicSessionId: string
  classId: string
  studentIds: string[]
  selectedComponents: FeeStructureFormComponentSelection[]
  status: FeeStructureStatus
}

export type FeeStructureBuilderPayload = {
  assignMode: FeeStructureAssignMode
  academicSessionId: string
  classId: string
  studentIds: string[]
  components: FeeStructureFormComponentSelection[]
  status: FeeStructureStatus
}