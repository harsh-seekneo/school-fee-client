
import axiosInstance from '../../services/axiosInstance'
import type { ApiResponse } from '../settings/settings.types'
import type {
  CreateFeeComponentPayload,
  FeeComponentDetails,
  FeeComponentListResponse,
  FeeComponentStudentListResponse,
  FeeComponentTableQuery,
  UpdateFeeComponentPayload,
} from './feeComponent.types'

type ApiListResponse<T> = {
  success: boolean
  message: string
  data: T
}

type PaginationMetaResponse = {
  page?: number
  limit?: number
  total?: number
  totalItems?: number
  totalPages?: number
}

type FeeComponentStudentsQuery = {
  search?: string
  classId?: string
  feeStatus?: 'PAID' | 'PENDING' | 'PARTIAL' | 'OVERDUE' | 'ALL'
  page?: number
  limit?: number
}

function buildFeeComponentListQueryParams(query: FeeComponentTableQuery) {
  return {
    search: query.search || undefined,
    category: query.category === 'ALL' ? undefined : query.category,
    status: query.status === 'ALL' ? undefined : query.status,
    page: query.page,
    limit: query.limit,
    sortBy: query.sortBy,
    sortOrder: query.sortOrder,
  }
}

export function buildFeeComponentStudentsQueryParams(query: FeeComponentStudentsQuery) {
  const params: Record<string, string | number> = {};

  if (query.search)    params.search    = query.search;
  if (query.classId)   params.classId   = query.classId;
  if (query.feeStatus) params.feeStatus = query.feeStatus;
  if (query.page)      params.page      = query.page;
  if (query.limit)     params.limit     = query.limit;

  return params;
}

function normalizePaginationMeta(meta?: PaginationMetaResponse) {
  const page = Number(meta?.page) || 1
  const limit = Number(meta?.limit) || 10
  const totalItems = Number(meta?.totalItems ?? meta?.total ?? 0)
  const totalPages = Number(meta?.totalPages) || Math.max(1, Math.ceil(totalItems / limit))

  return {
    page,
    limit,
    totalItems,
    totalPages,
  }
}

export async function getFeeComponentStudents(
  componentId: string,
  query: FeeComponentStudentsQuery
): Promise<FeeComponentStudentListResponse> {
  const response = await axiosInstance.get<ApiResponse<FeeComponentStudentListResponse>>(
    `/fee-components/${componentId}/students`,
    { params: buildFeeComponentStudentsQueryParams(query) }
  );

  return response.data.data;
}

export async function getFeeComponents(
  query: FeeComponentTableQuery
): Promise<FeeComponentListResponse> {
  const response = await axiosInstance.get(
    '/fee-components',
    {
      params: buildFeeComponentListQueryParams(query),
    }
  )


  return {
    items: response.data.data,
    meta: normalizePaginationMeta(response.data.meta),
  }
}

export async function getFeeComponentById(
  componentId: string
): Promise<FeeComponentDetails> {
  const response = await axiosInstance.get<ApiListResponse<FeeComponentDetails>>(
    `/fee-components/${componentId}`
  )

  return response.data.data
}

export async function createFeeComponent(
  payload: CreateFeeComponentPayload
): Promise<FeeComponentDetails> {
  const response = await axiosInstance.post<ApiListResponse<FeeComponentDetails>>(
    '/fee-components',
    payload
  )

  return response.data.data
}

export async function updateFeeComponent(
  componentId: string,
  payload: UpdateFeeComponentPayload
): Promise<FeeComponentDetails> {
  const response = await axiosInstance.patch<ApiListResponse<FeeComponentDetails>>(
    `/fee-components/${componentId}`,
    payload
  )

  return response.data.data
}

export async function deleteFeeComponent(
  componentId: string,
  deletionRemark: string
): Promise<{ success: true }> {
  await axiosInstance.delete(`/fee-components/${componentId}`, {
    data: { deletionRemark },
  })

  return { success: true }
}

export async function getFeeComponentOptions(params?: { page?: number; limit?: number }) {
  const query = new URLSearchParams()
  if (params?.page)  query.set('page',  String(params.page))
  if (params?.limit) query.set('limit', String(params.limit))

  const res = await axiosInstance.get(`/fee-components?${query.toString()}`)
  return res.data // { items: [...], meta: { totalItems, totalPages, page, limit } }
}

