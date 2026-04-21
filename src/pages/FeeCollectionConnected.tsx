import { type ReactNode, useEffect, useMemo, useState } from 'react'
import {
  Banknote,
  CircleDollarSign,
  Download,
  RotateCcw,
  Search,
  WalletCards,
} from 'lucide-react'
import DashboardLayout from '../components/layout/DashboardLayout'
import { formatCurrency, listStudents, type StudentRecord } from '../services/schoolApi'

export default function FeeCollectionConnected() {
  const [students, setStudents] = useState<StudentRecord[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [classFilter, setClassFilter] = useState('')
  const [transportFilter, setTransportFilter] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadStudents = async () => {
      try {
        setIsLoading(true)
        setError(null)
        const data = await listStudents()
        setStudents(data)
      } catch (loadError: unknown) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'Unable to load pending fee data.',
        )
      } finally {
        setIsLoading(false)
      }
    }

    void loadStudents()
  }, [])

  const pendingStudents = useMemo(() => {
    return students.filter((student) => student.feeStatus !== 'Paid')
  }, [students])

  const classOptions = useMemo(() => {
    return [...new Set(pendingStudents.map((student) => student.className).filter(Boolean))]
  }, [pendingStudents])

  const filteredStudents = useMemo(() => {
    return pendingStudents.filter((student) => {
      const matchesSearch =
        `${student.fullName} ${student.studentId}`
          .toLowerCase()
          .includes(searchTerm.toLowerCase())

      const matchesClass = classFilter ? student.className === classFilter : true
      const matchesTransport = transportFilter
        ? student.transport === transportFilter
        : true

      return matchesSearch && matchesClass && matchesTransport
    })
  }, [pendingStudents, searchTerm, classFilter, transportFilter])

  const totalPendingAmount = filteredStudents.reduce(
    (sum, student) => sum + (student.lastYearBalance || 0),
    0,
  )

  const handleReset = () => {
    setSearchTerm('')
    setClassFilter('')
    setTransportFilter('')
  }

  return (
    <DashboardLayout
      title="Fee Collection"
      subtitle="Pending fee view derived from live student records"
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <MetricCard
            title="Total Pending Students"
            value={String(filteredStudents.length)}
            icon={<CircleDollarSign className="h-3.5 w-3.5 text-[#f87171]" />}
          />
          <MetricCard
            title="Total Pending Amount"
            value={formatCurrency(totalPendingAmount)}
            icon={<Banknote className="h-3.5 w-3.5 text-[#ef4444]" />}
            valueClassName="text-[#ef4444]"
          />
          <MetricCard
            title="Collection Endpoints"
            value="Not Available"
            icon={<WalletCards className="h-3.5 w-3.5 text-[#22c55e]" />}
            helper="The backend currently exposes student records but not payment receipt APIs."
          />
        </div>

        <div className="rounded-xl border border-[#e8e8ee] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <div className="flex items-center justify-between px-4 py-4">
            <h2 className="text-[15px] font-semibold text-[#111827]">
              Pending Fee Students ({filteredStudents.length})
            </h2>

            <button
              type="button"
              className="inline-flex h-9 items-center gap-2 rounded-md border border-[#e5e7eb] bg-white px-3 text-[11px] font-medium text-[#6b7280]"
            >
              Export Data
              <Download className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="border-t border-[#f0f1f4] px-3 py-3">
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.6fr_repeat(3,auto)]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9ca3af]" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search by name or ID..."
                  className="h-10 w-full rounded-md border border-[#e5e7eb] bg-white pl-9 pr-3 text-[12px] text-[#111827] outline-none placeholder:text-[#9ca3af] focus:border-[#2f66e0]"
                />
              </div>

              <select
                value={classFilter}
                onChange={(event) => setClassFilter(event.target.value)}
                className="h-10 min-w-[95px] rounded-md border border-[#e5e7eb] bg-white px-3 text-[12px] text-[#374151] outline-none focus:border-[#2f66e0]"
              >
                <option value="">Class</option>
                {classOptions.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <select
                value={transportFilter}
                onChange={(event) => setTransportFilter(event.target.value)}
                className="h-10 min-w-[100px] rounded-md border border-[#e5e7eb] bg-white px-3 text-[12px] text-[#374151] outline-none focus:border-[#2f66e0]"
              >
                <option value="">Transport</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-[#e5e7eb] bg-white px-3 text-[12px] text-[#6b7280]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>

          {error && (
            <div className="border-t border-[#f0f1f4] bg-[#fff7ed] px-4 py-3 text-[12px] text-[#c2410c]">
              {error}
            </div>
          )}

          <div className="border-t border-[#f0f1f4]">
            {isLoading ? (
              <div className="px-4 py-12 text-center text-[12px] text-[#9ca3af]">
                Loading pending students...
              </div>
            ) : filteredStudents.length > 0 ? (
              filteredStudents.map((student) => (
                <div
                  key={student.id || student.studentId}
                  className="flex flex-col gap-4 border-b border-[#f3f4f6] px-4 py-4 last:border-b-0 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[14px] font-semibold text-[#111827]">
                        {student.fullName}
                      </h3>
                      <span className="inline-flex rounded-full bg-[#fff1f2] px-2 py-0.5 text-[10px] font-medium text-[#ef4444]">
                        {student.feeStatus}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-[#9ca3af]">
                      <span>{student.studentId}</span>
                      <span>-</span>
                      <span>
                        Class {student.className}-{student.section || '-'}
                      </span>
                      <span>-</span>
                      <span>{student.parentContact || '-'}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 lg:min-w-[260px] lg:justify-end">
                    <div className="text-right">
                      <p className="text-[10px] font-medium text-[#9ca3af]">
                        Pending Amount
                      </p>
                      <p className="mt-1 text-[28px] font-semibold leading-none tracking-[-0.03em] text-[#ef4444]">
                        {formatCurrency(student.lastYearBalance || 0)}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled
                      title="Payment collection endpoint is not available in the backend yet."
                      className="inline-flex h-10 shrink-0 items-center justify-center rounded-md bg-[#dbeafe] px-4 text-[12px] font-medium text-[#2563eb]"
                    >
                      Collect Payment
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="px-4 py-12 text-center text-[12px] text-[#9ca3af]">
                No pending students found.
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

function MetricCard({
  title,
  value,
  icon,
  helper,
  valueClassName = 'text-[#111827]',
}: {
  title: string
  value: string
  icon: ReactNode
  helper?: string
  valueClassName?: string
}) {
  return (
    <div className="rounded-xl border border-[#e8e8ee] bg-white px-4 py-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div className="mb-3 flex items-start justify-between">
        <p className="text-[10px] font-medium text-[#9ca3af]">{title}</p>
        {icon}
      </div>
      <p className={`text-[30px] font-semibold leading-none tracking-[-0.03em] ${valueClassName}`}>
        {value}
      </p>
      {helper && <p className="mt-2 text-[11px] text-[#6b7280]">{helper}</p>}
    </div>
  )
}
