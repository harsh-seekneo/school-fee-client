
import axiosInstance from '../../services/axiosInstance'
import type {
  CreateFeeComponentPayload,
  FeeComponentDetails,
  FeeComponentListResponse,
  FeeComponentOption,
  FeeComponentStudentListResponse,
  FeeComponentTableQuery,
  UpdateFeeComponentPayload,
} from './feeComponent.types'

type ApiListResponse<T> = {
  success: boolean
  message: string
  data: T
}

type FeeComponentListApiData = {
  items: FeeComponentListResponse['items']
  meta: FeeComponentListResponse['meta']
}

type FeeComponentOptionsApiData = {
  items: FeeComponentOption[]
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

function buildFeeComponentStudentsQueryParams(
  query: FeeComponentStudentsQuery
) {
  return {
    search: query.search || undefined,
    classId: query.classId || undefined,
    feeStatus:
      query.feeStatus && query.feeStatus !== 'ALL' ? query.feeStatus : undefined,
    page: query.page ?? 1,
    limit: query.limit ?? 10,
  }
}

export async function getFeeComponents(
  query: FeeComponentTableQuery
): Promise<FeeComponentListResponse> {
  const response = await axiosInstance.get<ApiListResponse<FeeComponentListApiData>>(
    '/api/v1/fee-components',
    {
      params: buildFeeComponentListQueryParams(query),
    }
  )

  return {
    items: response.data.data.items,
    meta: response.data.data.meta,
  }
}

export async function getFeeComponentById(
  componentId: string
): Promise<FeeComponentDetails> {
  const response = await axiosInstance.get<ApiListResponse<FeeComponentDetails>>(
    `/api/v1/fee-components/${componentId}`
  )

  return response.data.data
}

export async function createFeeComponent(
  payload: CreateFeeComponentPayload
): Promise<FeeComponentDetails> {
  const response = await axiosInstance.post<ApiListResponse<FeeComponentDetails>>(
    '/api/v1/fee-components',
    payload
  )

  return response.data.data
}

export async function updateFeeComponent(
  componentId: string,
  payload: UpdateFeeComponentPayload
): Promise<FeeComponentDetails> {
  const response = await axiosInstance.patch<ApiListResponse<FeeComponentDetails>>(
    `/api/v1/fee-components/${componentId}`,
    payload
  )

  return response.data.data
}

export async function deleteFeeComponent(
  componentId: string
): Promise<{ success: true }> {
  await axiosInstance.delete(`/api/v1/fee-components/${componentId}`)

  return { success: true }
}

export async function getFeeComponentOptions(): Promise<FeeComponentOption[]> {
  const response = await axiosInstance.get<ApiListResponse<FeeComponentOptionsApiData>>(
    '/api/v1/fee-components/options'
  )

  return response.data.data.items
}

export async function getFeeComponentStudents(
  componentId: string,
  query: FeeComponentStudentsQuery
): Promise<FeeComponentStudentListResponse> {
  const response = await axiosInstance.get<
    ApiListResponse<FeeComponentStudentListResponse>
  >(`/api/v1/fee-components/${componentId}/students`, {
    params: buildFeeComponentStudentsQueryParams(query),
  })

  return response.data.data
}