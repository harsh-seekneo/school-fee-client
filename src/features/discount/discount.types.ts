import type {
  DiscountTargetType,
  DiscountScopeType,
  DiscountType,
  DiscountStatus,
  DiscountAppliedScope,
} from './enums';

import type {
  IDiscount,
  IStudentDiscountApplication,
  IStudentFeeAssignment,
} from './models';

// ─── API Request Payloads ─────────────────────────────────────────

export interface CreateDiscountPayload {
  name: string;
  code: string;
  academicSessionId: string;
  targetType: DiscountTargetType;
  classId?: string | null;
  studentId?: string | null;
  scopeType: DiscountScopeType;
  feeComponentId?: string | null;
  discountType: DiscountType;
  value: number;
  maxDiscountAmount?: number | null;
  priority?: number;
  startDate: string;
  endDate: string;
  isActive?: boolean;
  status?: DiscountStatus;
}

export interface UpdateDiscountPayload {
  name?: string;
  code?: string;
  academicSessionId?: string;
  targetType?: DiscountTargetType;
  classId?: string | null;
  studentId?: string | null;
  scopeType?: DiscountScopeType;
  feeComponentId?: string | null;
  discountType?: DiscountType;
  value?: number;
  maxDiscountAmount?: number | null;
  priority?: number;
  startDate?: string;
  endDate?: string;
  isActive?: boolean;
  status?: DiscountStatus;
}

export interface ApplyDiscountPayload {
  assignmentId: string;
  discountId: string;
  remarks?: string;
}

// ─── API Query Params ─────────────────────────────────────────────

export interface ListDiscountsQuery {
  page?: number;
  limit?: number;
  search?: string;
  academicSessionId?: string;
  classId?: string;
  studentId?: string;
  feeComponentId?: string;
  targetType?: DiscountTargetType;
  scopeType?: DiscountScopeType;
  discountType?: DiscountType;
  status?: DiscountStatus;
  isActive?: boolean;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// ─── API Responses ────────────────────────────────────────────────

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedDiscountsResponse {
  items: IDiscount[];
  meta: PaginationMeta;
}

export interface ApplyDiscountResponse {
  assignment: IStudentFeeAssignment;
  applications: IStudentDiscountApplication[];
}

// ─── 3-Step Wizard State ──────────────────────────────────────────

export type WizardTargetMode = 'CLASS' | 'STUDENT';

export interface WizardStep1State {
  targetMode: 'CLASS' | 'STUDENT';
  classId: string;
  studentIds: string[];
  grossAmount: number; // ✅ Add karo — real fee store hogi yahan
}

export interface WizardStep2State {
  name: string;
  code: string;
  discountType: DiscountType;
  value: number;
  remark: string;
  startDate: string;
  endDate: string;
}

export interface WizardFormState {
  step: 1 | 2 | 3;
  step1: WizardStep1State;
  step2: WizardStep2State;
}

// ─── Filter State (Discounts List Page) ──────────────────────────

export interface DiscountFiltersState {
  search: string;
  classId: string;
  discountType: DiscountType | '';
  targetType: DiscountTargetType | '';
  status: DiscountStatus | '';
  page: number;
  limit: number;
}

// ─── Re-exports for convenience ───────────────────────────────────
export type {
  IDiscount,
  IStudentDiscountApplication,
  DiscountTargetType,
  DiscountScopeType,
  DiscountType,
  DiscountStatus,
  DiscountAppliedScope,
};