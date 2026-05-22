// ─────────────────────────────────────────────────────────────────────────────
// reportApi.ts
// ─────────────────────────────────────────────────────────────────────────────

import axiosInstance from '../../services/axiosInstance'
import type {
  ReportFilterParams,
  DashboardSummaryResponse,
  ClassWiseCollectionItem,
  DefaulerItemResponse,
  TrashReportItem,
} from './report.types'

function buildQueryParams(
  params: ReportFilterParams,
): Record<string, string> {
  const result: Record<string, string> = {}
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      result[key] = String(value)
    }
  }
  return result
}

export async function fetchDefaulters(
  params: ReportFilterParams = {},
): Promise<DefaulerItemResponse> {
  const res = await axiosInstance.get<{ success: true; data: DefaulerItemResponse }>(
    '/reports/defaulters',
    { params: buildQueryParams(params) },
  )
  return res.data.data
}

export async function fetchDashboardSummary(
  params: ReportFilterParams = {},
): Promise<DashboardSummaryResponse> {
  const res = await axiosInstance.get<{ success: true; data: DashboardSummaryResponse }>(
    '/reports/dashboard-summary',
    { params: buildQueryParams(params) },
  )
  return res.data.data
}

export async function fetchClassWiseCollection(
  params: ReportFilterParams = {},
): Promise<ClassWiseCollectionItem[]> {
  const res = await axiosInstance.get<{ success: true; data: ClassWiseCollectionItem[] }>(
    '/reports/class-wise-collection',
    { params: buildQueryParams(params) },
  )
  return res.data.data
}

export async function fetchTrashReport(
  params: ReportFilterParams & { entityType?: string } = {},
): Promise<TrashReportItem[]> {
  const res = await axiosInstance.get<{ success: true; data: TrashReportItem[] }>(
    '/trash',
    { params: buildQueryParams(params) },
  )
  return res.data.data
}

export async function restoreTrashRecord(trashRecordId: string): Promise<void> {
  await axiosInstance.post(`/trash/${trashRecordId}/restore`)
}
