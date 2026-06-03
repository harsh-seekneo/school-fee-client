import type {
  AcademicSessionStatus,
  StudentGender,
  StudentProfileStatus,
  FeeComponentCategory,
  RecurrenceType,
  FeeStructureApplicabilityType,
  FeeStructureFrequency,
  FeeStructureStatus,
  StudentFeeAssignmentSource,
  AssignmentStatus,
  AssignmentComponentStatus,
  InstallmentStatus,
  DiscountTargetType,
  DiscountScopeType,
  DiscountType,
  DiscountStatus,
  DiscountAppliedScope,
  PaymentMode,
  PaymentStatus,
  AllocationType,
} from './enums';

// ─── Role ────────────────────────────────────────────────────────
export interface IRole {
  _id: string;
  name: string;
  permissions: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── User ────────────────────────────────────────────────────────
export interface IUser {
  _id: string;
  fullName: string;
  email: string;
  phone: string;
  roleId: IRole | string;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

// ─── Academic Session ────────────────────────────────────────────
export interface IAcademicSession {
  _id: string;
  name: string;
  code: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  status: AcademicSessionStatus;
  createdAt: string;
  updatedAt: string;
}

// ─── Class Section ───────────────────────────────────────────────
export interface IClassSection {
  name: string;
  displayOrder: number;
  isActive: boolean;
}

// ─── Class ───────────────────────────────────────────────────────
export interface IClass {
  _id: string;
  name: string;
  sections: IClassSection[];
  displayOrder: number;
  academicSessionId: IAcademicSession | string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── Student ─────────────────────────────────────────────────────
export interface IStudent {
  _id: string;
  studentId: string;
  admissionNumber: string;
  rollNumber: string;
  fullName: string;
  gender: StudentGender;
  dateOfBirth: string;
  admissionDate: string;
  academicSessionId: IAcademicSession | string;
  classId: IClass | string;
  className: string;
  section: string;
  batchYear: number;
  transportRouteCode: string;
  transportOpted: boolean;
  lastYearBalance: number;
  profileStatus: StudentProfileStatus;
  parentName: string;
  motherName: string;
  parentContact: string;
  motherContact: string;
  addressLine: string;
  city: string;
  state: string;
  postalCode: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── Fee Component ───────────────────────────────────────────────
export interface IFeeComponent {
  _id: string;
  code: string;
  name: string;
  defaultAmount: number;
  category: FeeComponentCategory;
  recurrenceType: RecurrenceType;
  isOptional: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── Fee Structure Component ─────────────────────────────────────
export interface IFeeStructureComponent {
  _id: string;
  feeStructureId: string;
  feeComponentId: IFeeComponent | string;
  componentName: string;
  amount: number;
  displayOrder: number;
  isOptional: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── Fee Structure ───────────────────────────────────────────────
export interface IFeeStructure {
  _id: string;
  name: string;
  code: string;
  academicSessionId: IAcademicSession | string;
  applicabilityType: FeeStructureApplicabilityType;
  classId: IClass | string | null;
  studentIds: string[];
  frequency: FeeStructureFrequency;
  installmentAllowed: boolean;
  installmentCount: number;
  dueDate: string;
  totalAmount: number;
  status: FeeStructureStatus;
  notes: string;
  createdBy: IUser | string;
  createdAt: string;
  updatedAt: string;
}

// ─── Student Fee Assignment Component ────────────────────────────
export interface IStudentFeeAssignmentComponent {
  _id: string;
  assignmentId: string;
  feeComponentId: IFeeComponent | string;
  componentName: string;
  baseAmount: number;
  discountAmount: number;
  fineAmount: number;
  netAmount: number;
  amountPaid: number;
  amountDue: number;
  status: AssignmentComponentStatus;
  createdAt: string;
  updatedAt: string;
}

// ─── Student Fee Assignment ───────────────────────────────────────
export interface IStudentFeeAssignment {
  _id: string;
  academicSessionId: IAcademicSession | string;
  studentId: IStudent | string;
  classId: IClass | string;
  feeStructureId: IFeeStructure | string;
  assignmentSource: StudentFeeAssignmentSource;
  assignedOn: string;
  dueDate: string;
  lastYearBalance: number;
  grossAmount: number;
  discountAmount: number;
  fineAmount: number;
  netAmount: number;
  amountPaid: number;
  amountDue: number;
  paymentProgressPercent: number;
  status: AssignmentStatus;
  lastPaymentDate: string | null;
  createdBy: IUser | string;
  createdAt: string;
  updatedAt: string;
}

// ─── Installment ─────────────────────────────────────────────────
export interface IInstallment {
  _id: string;
  assignmentId: string;
  installmentNo: number;
  title: string;
  dueDate: string;
  amount: number;
  amountPaid: number;
  amountDue: number;
  status: InstallmentStatus;
  createdAt: string;
  updatedAt: string;
}

// ─── Discount ────────────────────────────────────────────────────
export interface IDiscount {
  _id: string;
  name: string;
  code: string;
  academicSessionId: IAcademicSession | string;
  targetType: DiscountTargetType;
  classId: IClass | string | null;
  studentId: IStudent | string | null;
  scopeType: DiscountScopeType;
  feeComponentId: IFeeComponent | string | null;
  discountType: DiscountType;
  value: number;
  maxDiscountAmount: number | null;
  priority: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  status: DiscountStatus;
  remark?: string; 
  createdBy: IUser | string;
  createdAt: string;
  updatedAt: string;
  after?: number; 
  before?: number; 
}

// ─── Student Discount Application ────────────────────────────────
export interface IStudentDiscountApplication {
  _id: string;
  academicSessionId: IAcademicSession | string;
  studentId: IStudent | string;
  assignmentId: IStudentFeeAssignment | string;
  discountId: IDiscount | string;
  feeComponentId: IFeeComponent | string | null;
  appliedScope: DiscountAppliedScope;
  discountAmount: number;
  appliedOn: string;
  remarks: string;
  createdBy: IUser | string;
  createdAt: string;
  updatedAt: string;
}

// ─── Payment Transaction ──────────────────────────────────────────
export interface IPaymentTransaction {
  _id: string;
  receiptNumber: string;
  academicSessionId: IAcademicSession | string;
  studentId: IStudent | string;
  classId: IClass | string;
  paymentDate: string;
  paymentMode: PaymentMode;
  transactionId: string;
  referenceNumber: string;
  amountReceived: number;
  amountAllocated: number;
  amountUnallocated: number;
  paymentStatus: PaymentStatus;
  collectedBy: IUser | string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Payment Allocation ───────────────────────────────────────────
export interface IPaymentAllocation {
  _id: string;
  paymentTransactionId: IPaymentTransaction | string;
  assignmentId: IStudentFeeAssignment | string;
  assignmentComponentId?: IStudentFeeAssignmentComponent | string | null;
  allocationHead?: "COMPONENT" | "LAST_YEAR_BALANCE";
  allocatedAmount: number;
  allocationType: AllocationType;
  allocatedOn: string;
  createdBy: IUser | string;
  createdAt: string;
  updatedAt: string;
}

// ─── School Setting ───────────────────────────────────────────────
export interface ISchoolSetting {
  _id: string;
  schoolName: string;
  schoolCode: string;
  logoUrl: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  currency: string;
  timezone: string;
  receiptPrefix: string;
  createdAt: string;
  updatedAt: string;
}
