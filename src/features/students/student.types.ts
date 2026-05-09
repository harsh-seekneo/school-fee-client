export type StudentFeeStatus = 'PAID' | 'PENDING' | 'PARTIAL' | 'OVERDUE'
export type SortOrder = 'asc' | 'desc'

export type StudentListItem = {
  id: string
  studentId: string
  fullName: string
  className: string
  section: string
  parentContact: string
  parentName: string
  feeStatus: StudentFeeStatus
  transportOpted: boolean
  lastYearBalance: number
  profileStatus: string
  amountPaid?: number
  amountDue?: number
  paymentProgressPercent?: number
}

export type ClassSectionOption = {
  name: string
  displayOrder: number
  isActive: boolean
  _id: string
}

export type StudentClassOption = {
  label: string
  value: string
  sections?: ClassSectionOption[] 
}

export type SectionOption = {
  label: string
  value: string
}

export type StudentsListFilters = {
  search: string
  academicSessionId: string
  classId: string
  feeStatus: string
  transportOpted: string
  page: number
  limit: number
  sortBy: string
  sortOrder: SortOrder
  searchValue?: string
  feeComponentId?: string
}

export type StudentsPagination = {
  page: number
  limit: number
  totalItems: number
  totalPages: number
}

export type StudentsListResponseData = {
  items: StudentListItem[]
  pagination: StudentsPagination
  
}

export type StudentsListApiResponse = {
  success?: boolean
  message?: string
  data?:Array<Partial<StudentListItem>>
  meta: Partial<StudentsPagination> 
  
}

export const defaultStudentsFilters: StudentsListFilters = {
  search: '',
  academicSessionId: '',
  classId: '',
  feeStatus: '',
  transportOpted: '',
  page: 1,
  limit: 10,
  sortBy: 'createdAt',
  sortOrder: 'desc',
}


export type AcademicSessionOption = {
  label: string
  value: string
  isCurrent?: boolean
}

export type GenderOption = 'MALE' | 'FEMALE' | 'OTHER'


export type StudentCreatePayload = {
  fullName: string
  studentId?: string
  dateOfBirth: string
  admissionDate: string
  academicSessionId: string
  classId: string
  section?: string
  gender: 'MALE' | 'FEMALE' | 'OTHER'
  lastYearBalance: number
  parentName: string
  motherName?: string
  parentContact: string
  motherContact?: string
  addressLine: string
  city: string
  state: string
  postalCode: string
  transportOpted: boolean
  transportRouteCode: string
  isActive: boolean
}



