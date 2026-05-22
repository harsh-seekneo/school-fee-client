import axiosInstance from '../../services/axiosInstance';
import type {
  IDiscount,
  CreateDiscountPayload,
  UpdateDiscountPayload,
  ApplyDiscountPayload,
  ListDiscountsQuery,
  ApplyDiscountResponse,
  PaginationMeta,
} from './discount.types';
import type { IAcademicSession, IClass, IStudent, IStudentFeeAssignment } from './models';

// ─── Generic API wrapper ──────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

// ─── Build query params safely ────────────────────────────────────
function buildParams(query: ListDiscountsQuery): Record<string, string> {
  return Object.entries(query).reduce((acc, [key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      acc[key] = String(value);
    }
    return acc;
  }, {} as Record<string, string>);
}

// ─── Common response handler ─────────────────────────────────────
function extractData<T>(res: { data: ApiResponse<T> }): T {
  return res.data.data;
}

interface PaginatedResult<T> {
  items: T[];
  meta: PaginationMeta;
}

function extractPaginated<T>(res: { data: ApiResponse<T[]> }): PaginatedResult<T> {
  return {
    items: res.data.data,
    meta: res.data.meta!,
  };
}

// ─── GET /discounts ───────────────────────────────────────────────
export async function fetchDiscounts(
  query: ListDiscountsQuery
): Promise<PaginatedResult<IDiscount>> {
  const params = buildParams(query);
  const response = await axiosInstance.get<ApiResponse<IDiscount[]>>('/discounts', { params });
  return extractPaginated<IDiscount>(response);
}

// ─── GET /discounts/:id ───────────────────────────────────────────
export async function fetchDiscountById(discountId: string): Promise<IDiscount> {
  const res = await axiosInstance.get<ApiResponse<IDiscount>>(
    `/discounts/${discountId}`
  );

  return extractData(res);
}

// ─── POST /discounts ──────────────────────────────────────────────
export async function createDiscount(
  payload: CreateDiscountPayload
): Promise<IDiscount> {
  const res = await axiosInstance.post<ApiResponse<IDiscount>>(
    '/discounts',
    payload
  );

  return extractData(res);
}

// ─── PATCH /discounts/:id ─────────────────────────────────────────
export async function updateDiscount(
  discountId: string,
  payload: UpdateDiscountPayload
): Promise<IDiscount> {
  const res = await axiosInstance.patch<ApiResponse<IDiscount>>(
    `/discounts/${discountId}`,
    payload
  );

  return extractData(res);
}

// ─── DELETE /discounts/:id ────────────────────────────────────────
export async function deleteDiscount(discountId: string, deletionRemark: string): Promise<void> {
  await axiosInstance.delete(`/discounts/${discountId}`, {
    data: { deletionRemark },
  });
}

// ─── POST /discounts/apply ────────────────────────────────────────
export async function applyDiscount(
  payload: ApplyDiscountPayload
): Promise<ApplyDiscountResponse> {
  const res = await axiosInstance.post<ApiResponse<ApplyDiscountResponse>>(
    '/discounts/apply',
    payload
  );

  return extractData(res);
}



// ─── Students (for Step 1 student selector) ───────────────────────
export interface FetchStudentsQuery {
  academicSessionId: string;
  classId?: string;
  gender?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedStudentsResponse {
  items: IStudent[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export async function fetchStudents(
  query: FetchStudentsQuery
): Promise<PaginatedStudentsResponse> {
  const params: Record<string, string> = {
    academicSessionId: query.academicSessionId,
    page: String(query.page ?? 1),
    limit: String(query.limit ?? 100),
  };

  if (query.classId) params.classId = query.classId;
  if (query.gender) params.gender = query.gender;
  if (query.search) params.search = query.search;

  const response = await axiosInstance.get<ApiResponse<IStudent[]>>('/students', { params });

  return {
    items: response.data.data,
    meta: response.data.meta!,
  };
}

// ─── Classes (for Step 1 class dropdown) ─────────────────────────
export async function fetchClasses(academicSessionId: string): Promise<IClass[]> {
  const response = await axiosInstance.get<ApiResponse<IClass[]>>('/classes', {
    params: { academicSessionId, limit: '100' },
  });
  return response.data.data;
}

// ─── Student Fee Assignment (needed for applyDiscount) ────────────
export async function fetchAssignmentByStudentId(
  studentId: string,
  academicSessionId: string
): Promise<IStudentFeeAssignment | null> {
  const response = await axiosInstance.get<ApiResponse<IStudentFeeAssignment[]>>(
    '/student-fee-assignments',
    {
      params: { studentId, academicSessionId, limit: '1' },
    }
  );

  const items = response.data.data;
  return Array.isArray(items) && items.length > 0 ? items[0] : null;
}

export async function fetchCurrentAcademicSession(): Promise<IAcademicSession> {
  const response = await axiosInstance.get<ApiResponse<IAcademicSession[]>>(
    '/academic-sessions',
    { params: { isCurrent: true, limit: '1' } }
  );

  const items = response.data.data;

  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('No active academic session found');
  }

  return items[0];
}
