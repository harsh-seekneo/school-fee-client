export type StudentDetails = {
  _id: string
  studentId: string
  fullName: string
  className: string
  section: string
  feeStatus: 'PAID' | 'PARTIAL' | 'PENDING' | 'OVERDUE'
  dateOfBirth: string
  admissionDate: string
  transportRouteCode: string
  parentName: string
  motherName: string
  parentContact: string
  motherContact: string
  addressLine: string
  city: string
  state: string
  postalCode: string
  admissionNumber: string
  rollNumber: string
  academicSessionId: string 
  classId: string 
  gender:string
  lastYearBalance: number
  batchYear: string
  transportOpted: boolean
  isActive: boolean
}

export type StudentFeeSummary = {
  lastYearBalance: number
  totalFee: number
  discountAmount: number
  paidAmount: number
  pendingAmount: number
  paymentProgressPercent: number
}

export type StudentPaymentHistoryItem = {
  id: string
  date: string
  amount: number
  mode: string
  receiptNumber: string
  paymentStatus?: 'SUCCESS' | 'PARTIAL_ALLOCATED' | 'UNALLOCATED' | 'REVERSED' | string
  reversalReason?: string
  reversedAt?: string | null
}

export type StudentDiscountItem = {
  appliedTo: string
  appliedDate: string
  discountType: string
  discountValue: number
  appliedBy: string
}

export type StudentComponentItem = {
  name: string
  amount: number
  notes?: string
  baseAmount: number
}

export type StudentDetailsResponseData = {
  student: StudentDetails
  feeSummary: StudentFeeSummary
  paymentHistory: StudentPaymentHistoryItem[]
  discounts: StudentDiscountItem[]
  components: StudentComponentItem[]
  
}
