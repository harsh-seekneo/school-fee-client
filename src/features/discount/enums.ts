// ─── Academic Session ───────────────────────────────────────────
export type AcademicSessionStatus = 'PLANNED' | 'ACTIVE' | 'CLOSED' | 'ARCHIVED';

// ─── Student ────────────────────────────────────────────────────
export type StudentGender = 'MALE' | 'FEMALE' | 'OTHER';
export type StudentProfileStatus = 'ACTIVE' | 'INACTIVE' | 'TRANSFERRED' | 'ALUMNI';

// ─── Fee Component ───────────────────────────────────────────────
export type FeeComponentCategory =
  | 'TUITION'
  | 'ADMISSION'
  | 'EXAM'
  | 'TRANSPORT'
  | 'FINE'
  | 'OTHER';

export type RecurrenceType = 'ONE_TIME' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';

// ─── Fee Structure ───────────────────────────────────────────────
export type FeeStructureApplicabilityType = 'CLASS' | 'STUDENT';
export type FeeStructureFrequency =
  | 'ONE_TIME'
  | 'MONTHLY'
  | 'QUARTERLY'
  | 'YEARLY'
  | 'ANNUAL'
  | 'CUSTOM';
export type FeeStructureStatus = 'DRAFT' | 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';

// ─── Student Fee Assignment ──────────────────────────────────────
export type StudentFeeAssignmentSource =
  | 'CLASS_STRUCTURE'
  | 'STUDENT_STRUCTURE'
  | 'MANUAL';

export type AssignmentStatus = 'PENDING' | 'PARTIAL' | 'PAID' | 'OVERDUE' | 'CANCELLED';
export type AssignmentComponentStatus = 'PENDING' | 'PARTIAL' | 'PAID' | 'WAIVED';
export type InstallmentStatus = 'PENDING' | 'PARTIAL' | 'PAID' | 'OVERDUE';

// ─── Discount ────────────────────────────────────────────────────
export type DiscountTargetType = 'CLASS' | 'STUDENT';
export type DiscountScopeType = 'FULL_ASSIGNMENT' | 'COMPONENT_ONLY';
export type DiscountType = 'PERCENTAGE' | 'FLAT';
export type DiscountStatus = 'ACTIVE' | 'INACTIVE' | 'EXPIRED';
export type DiscountAppliedScope = 'ASSIGNMENT' | 'COMPONENT';

// ─── Payment ─────────────────────────────────────────────────────
export type PaymentMode = 'CASH' | 'UPI' | 'CARD' | 'BANK_TRANSFER' | 'CHEQUE';
export type PaymentStatus =
  | 'SUCCESS'
  | 'PARTIAL_ALLOCATED'
  | 'UNALLOCATED'
  | 'FAILED'
  | 'REVERSED';
export type AllocationType = 'FULL' | 'PARTIAL';