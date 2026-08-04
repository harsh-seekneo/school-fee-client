import axiosInstance from '../../services/axiosInstance'
import type {
  FeeStructureBuilderPayload,
  FeeStructureDetails,
  FeeStructureListQuery,
  FeeStructureListResponse,
} from './feeStructure.types'

type ApiResponse<T> = {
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


export type FeeStructureOption = {
  label: string
  value: string
}

export type FeeStructureOptionsResponse = {
  academicSessions: FeeStructureOption[]
  classes: FeeStructureOption[]
  students: FeeStructureOption[]
}

function buildFeeStructureListParams(query: FeeStructureListQuery) {
  return {
    search: query.search || undefined,
    academicSessionId:
      query.academicSessionId === 'ALL' ? undefined : query.academicSessionId,
    status: query.status === 'ALL' ? undefined : query.status,
    page: query.page,
    limit: query.limit,
    sortBy: query.sortBy,
    sortOrder: query.sortOrder,
  }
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

export async function getFeeStructures(
  query: FeeStructureListQuery
): Promise<FeeStructureListResponse> {
  const response = await axiosInstance.get(
    '/fee-structures',
    {
      params: buildFeeStructureListParams(query),
    }
  )


  

  return {
    items: response.data.data,
    meta: normalizePaginationMeta(response.data.meta),
  }
}

export async function getFeeStructureById(
  feeStructureId: string
): Promise<FeeStructureDetails> {
  const response = await axiosInstance.get<ApiResponse<FeeStructureDetails>>(
    `/fee-structures/${feeStructureId}`
  )

  return response.data.data
}

export async function createFeeStructure(payload: FeeStructureBuilderPayload) {
  const response = await axiosInstance.post<ApiResponse<FeeStructureDetails>>(
    '/fee-structures',
    payload
  )

  return response.data.data
}

export async function updateFeeStructure(
  feeStructureId: string,
  payload: FeeStructureBuilderPayload
) {
  const response = await axiosInstance.patch<ApiResponse<FeeStructureDetails>>(
    `/fee-structures/${feeStructureId}`,
    payload
  )

  return response.data.data
}

export async function deleteFeeStructure(feeStructureId: string, deletionRemark: string) {
  await axiosInstance.delete(`/fee-structures/${feeStructureId}`, {
    data: { deletionRemark },
  })
  return { success: true }
}

export async function getFeeStructureOptions(): Promise<FeeStructureOptionsResponse> {
  const response = await axiosInstance.get<ApiResponse<FeeStructureOptionsResponse>>(
    '/fee-structures'
  )

  return response.data.data
}
