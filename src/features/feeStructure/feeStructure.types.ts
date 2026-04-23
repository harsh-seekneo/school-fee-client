export type FeeStructureAssignMode = 'CLASS' | 'STUDENT' | 'SELECTED_STUDENTS'



export type FeeStructureComponentItem = {
  _id?: string
  feeComponentId: string
  componentName: string
  amount: number
  displayOrder?: number
  isOptional: boolean
}

export type FeeStructureSection = {
  _id?: string
  name: string
  displayOrder?: number
  components: FeeStructureComponentItem[]
}

export type FeeStructureListItem = {
  _id: string
  name: string
  code: string
  classId: { _id: string; name: string }
  className: string
  academicSessionId: {name: string}
  academicSessionName: {name: string}
  totalAmount: number
  status: string
  sections: FeeStructureSection[]
  createdAt: string
  updatedAt: string;
  components: FeeStructureComponentItem[]
    // Added for easier access in table listing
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
  name: string
  code: string
  classId: string
  className: string
  academicSessionId: string
  academicSessionName: string
  applicabilityType: FeeStructureAssignMode
  frequency: string
  installmentAllowed: boolean
  installmentCount: number
  dueDate?: string
  totalAmount: number
  status: string
  sections: FeeStructureSection[]
  notes?: string
  createdAt: string
  updatedAt: string
  studentId?: string
}

export type FeeStructureListQuery = {
  search: string
  academicSessionId: string | 'ALL'
  status: string 
  page: number
  limit: number
  sortBy: string
  sortOrder: string
}

export type FeeStructureFormComponentSelection = {
  feeComponentId: string
  componentName: string
  amount: number
  isOptional: boolean
}

export type FeeStructureSectionFormData = {
  name: string
  components: FeeStructureFormComponentSelection[]
}

export type FeeStructureBuilderFormValues = {
  name: string
  code: string
  applicabilityType: FeeStructureAssignMode
  academicSessionId: string
  classId: string
  studentId?: string
  frequency: string
  installmentAllowed: boolean
  installmentCount: number
  dueDate?: string
  status: string
  sections: FeeStructureSectionFormData[]
  notes?: string
}

export type FeeStructureBuilderPayload = {
  name: string
  code: string
  applicabilityType: FeeStructureAssignMode
  academicSessionId: string
  classId: string
  studentId?: string
  frequency: string
  installmentAllowed: boolean
  installmentCount: number
  dueDate?: string
  status: string
  sections: FeeStructureSectionFormData[]
  notes?: string
}