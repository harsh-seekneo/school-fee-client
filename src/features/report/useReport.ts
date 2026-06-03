// ─────────────────────────────────────────────────────────────────────────────
// useReport.ts
// ─────────────────────────────────────────────────────────────────────────────

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  fetchClassWiseCollection,
  fetchDashboardSummary,
  fetchDefaulters,
  fetchTrashReport,
} from './reportApi'
import type {
  ClassWiseCollectionItem,
  ClassWiseRow,
  DashboardSummaryResponse,
  DefaulterItem,
  ReportFilterParams,
  TrashReportItem,
} from './report.types'
import axiosInstance from '../../services/axiosInstance'

// ── Helpers ───────────────────────────────────────────────────────────────────

function buildClassDisplayName(className: string, section: string): string {
  const name = className?.replace(/^Class\s*/i, '').trim() ?? ''
  const sec = section?.trim() ?? ''
  if (!name && !sec) return 'Unknown'
  if (!sec) return name
  return `${name}-${sec}`
}

function enrichClassWiseRows(items: ClassWiseCollectionItem[]): ClassWiseRow[] {
  return items.map((item) => {
    const totalExpected = item.totalExpected ?? null
    const totalCollected = item.totalCollectedAmount
    const totalPending = item.totalPending ?? null
    const collectionPercent =
      totalExpected !== null && totalExpected > 0
        ? Math.round((totalCollected / totalExpected) * 100 * 10) / 10
        : null

    return {
      classId: item.classId,
      displayName: buildClassDisplayName(item.className, item.section),
      totalStudents: item.totalStudents ?? null,
      totalExpected,
      totalCollected,
      totalPending,
      collectionPercent,
    }
  })
}

// ── usePendingFeesReport ──────────────────────────────────────────────────────

export interface PendingFeesState {
  loading: boolean
  error: string | null
  items: DefaulterItem[]
  totalPendingAmount: number
  studentsPendingCount: number
  studentsFullyPaid: number
}

export function usePendingFeesReport(params: ReportFilterParams) {
  const [state, setState] = useState<PendingFeesState>({
    loading: true,
    error: null,
    items: [],
    totalPendingAmount: 0,
    studentsPendingCount: 0,
    studentsFullyPaid: 0,
  })

  const paramsRef = useRef(params)
  paramsRef.current = params

  const load = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }))
    try {
      const data = await fetchDefaulters(paramsRef.current)
console.log('Defaulters data:', data);
      
      const totalPendingAmount = data.defaulters?.reduce((s, d) => s + d.amountDue, 0)
      const studentsFullyPaid =data.counts[0]?.fullyPaid;
      setState({
        loading: false,
        error: null,
        items: data?.defaulters ?? [],
        totalPendingAmount,
        studentsPendingCount: data.counts[0].defaulters,
        studentsFullyPaid,
      })
    } catch (err) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: err instanceof Error ? err.message : 'Failed to load data',
      }))
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load, params.classId, params.status, params.studentName])

  return { ...state, reload: load }
}

// ── useTotalCollectionReport ──────────────────────────────────────────────────

export interface TotalCollectionState {
  loading: boolean
  error: string | null
  summary: DashboardSummaryResponse | null
}

export function useTotalCollectionReport(params: ReportFilterParams) {
  const [state, setState] = useState<TotalCollectionState>({
    loading: true,
    error: null,
    summary: null,
  })

  const paramsRef = useRef(params)
  paramsRef.current = params

  const load = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }))
    try {
      const data = await fetchDashboardSummary(paramsRef.current)
      setState({ loading: false, error: null, summary: data })
    } catch (err) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: err instanceof Error ? err.message : 'Failed to load data',
      }))
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load, params.period, params.fromDate, params.toDate, params.classId])

  return { ...state, reload: load }
}

export interface TransactionData {
  receiptNumber: string
  paymentMode: string
  paymentDate: string | Date

  amountAllocated: number
  amountReceived: number
  remainingAmount: number
  discountAmount?: number
  receiptSummary?: {
    totalFee: number
    lastYearBalance: number
    totalDiscount: number
    netFee: number
    remainingBeforePayment: number
    amountReceived: number
    discountApplied: number
    amountSettled: number
    remainingAfterPayment: number
  }

  transactionId?: string
  referenceNumber?: string

  studentId?: {
    fullName: string
    parentName?: string
    className?: string
    section?: string
  }

  allocations?: {
    allocatedAmount: number
    allocationHead?: 'COMPONENT' | 'LAST_YEAR_BALANCE'

    assignmentComponentId:
      | string
      | null
      | {
          componentName?: string

          feeComponentId?:
            | string
            | {
                name?: string
              }
        }
  }[]
}

export async function fetchTransactionData(id:string): Promise<TransactionData> {
  try{
    const data=await axiosInstance.get(`/reports/fetchTransactionData/${id}`).then(res=>res.data.data);

    return data;

  }catch(err){
    console.error('Failed to fetch total collection report:', err);
    throw err;
  } 
}

// ── useClassWiseReport ────────────────────────────────────────────────────────

export interface ClassWiseState {
  loading: boolean
  error: string | null
  rows: ClassWiseRow[]
  totalClasses: number
  totalCollected: number
}

export function useClassWiseReport(params: ReportFilterParams) {
  const [state, setState] = useState<ClassWiseState>({
    loading: true,
    error: null,
    rows: [],
    totalClasses: 0,
    totalCollected: 0,
  })

  const paramsRef = useRef(params)
  paramsRef.current = params

  const load = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }))
    try {
      const data = await fetchClassWiseCollection(paramsRef.current)
      const rows = enrichClassWiseRows(data)
      const totalCollected = rows.reduce((s, r) => s + r.totalCollected, 0)
      setState({
        loading: false,
        error: null,
        rows,
        totalClasses: rows.length,
        totalCollected,
      })
    } catch (err) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: err instanceof Error ? err.message : 'Failed to load data',
      }))
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  return { ...state, reload: load }
}

export interface TrashReportState {
  loading: boolean
  error: string | null
  items: TrashReportItem[]
  totalDeleted: number
}

export function useTrashReport(params: ReportFilterParams & { entityType?: string }) {
  const [state, setState] = useState<TrashReportState>({
    loading: true,
    error: null,
    items: [],
    totalDeleted: 0,
  })

  const paramsRef = useRef(params)
  paramsRef.current = params

  const load = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }))
    try {
      const data = await fetchTrashReport(paramsRef.current)
      setState({
        loading: false,
        error: null,
        items: data,
        totalDeleted: data.length,
      })
    } catch (err) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: err instanceof Error ? err.message : 'Failed to load data',
      }))
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load, params.entityType, params.fromDate, params.toDate])

  return { ...state, reload: load }
}
