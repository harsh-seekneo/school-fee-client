import { useMemo, useState } from 'react'
import {
  Banknote,
  CircleDollarSign,
  Download,
  RotateCcw,
  Search,
  WalletCards,
} from 'lucide-react'
import DashboardLayout from '../components/layout/DashboardLayout'

type FeeStatus = 'Pending' | 'Partial' | 'Paid'
type TransportStatus = 'Yes' | 'No'

type PendingFeeStudent = {
  id: string
  name: string
  studentId: string
  className: string
  section: string
  contact: string
  feeStatus: FeeStatus
  transport: TransportStatus
  pendingAmount: number
}

const pendingFeeStudents: PendingFeeStudent[] = [
  {
    id: '1',
    name: 'Diya Patel',
    studentId: 'STU002',
    className: '8',
    section: 'D',
    contact: '+91 98765 43211',
    feeStatus: 'Pending',
    transport: 'No',
    pendingAmount: 15000,
  },
  {
    id: '2',
    name: 'Ananya Singh',
    studentId: 'STU004',
    className: '8',
    section: 'C',
    contact: '+91 98765 43213',
    feeStatus: 'Pending',
    transport: 'Yes',
    pendingAmount: 15000,
  },
  {
    id: '3',
    name: 'Reyansh Joshi',
    studentId: 'STU007',
    className: '10',
    section: 'B',
    contact: '+91 98765 43216',
    feeStatus: 'Pending',
    transport: 'Yes',
    pendingAmount: 15000,
  },
  {
    id: '4',
    name: 'Aditya Mehta',
    studentId: 'STU009',
    className: '9',
    section: 'C',
    contact: '+91 98765 43218',
    feeStatus: 'Pending',
    transport: 'No',
    pendingAmount: 15000,
  },
  {
    id: '5',
    name: 'Kabir Nair',
    studentId: 'STU011',
    className: '10',
    section: 'A',
    contact: '+91 98765 43220',
    feeStatus: 'Pending',
    transport: 'Yes',
    pendingAmount: 15000,
  },
  {
    id: '6',
    name: 'Navya Iyer',
    studentId: 'STU014',
    className: '7',
    section: 'C',
    contact: '+91 98765 43223',
    feeStatus: 'Pending',
    transport: 'No',
    pendingAmount: 15000,
  },
  {
    id: '7',
    name: 'Kiara Bansal',
    studentId: 'STU016',
    className: '8',
    section: 'A',
    contact: '+91 98765 43225',
    feeStatus: 'Pending',
    transport: 'Yes',
    pendingAmount: 15000,
  },
  {
    id: '8',
    name: 'Dhruv Malhotra',
    studentId: 'STU019',
    className: '9',
    section: 'C',
    contact: '+91 98765 43228',
    feeStatus: 'Pending',
    transport: 'No',
    pendingAmount: 15000,
  },
]

const formatCurrency = (amount: number) =>
  `₹${amount.toLocaleString('en-IN')}`

export default function FeeCollectionPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [pendingFilter, setPendingFilter] = useState('100% Pending')
  const [classFilter, setClassFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [transportFilter, setTransportFilter] = useState('')

  const filteredStudents = useMemo(() => {
    return pendingFeeStudents.filter((student) => {
      const matchesSearch =
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.studentId.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesClass = classFilter
        ? student.className === classFilter
        : true

      const matchesStatus = statusFilter
        ? student.feeStatus === statusFilter
        : true

      const matchesTransport = transportFilter
        ? student.transport === transportFilter
        : true

      const matchesPending =
        pendingFilter === '100% Pending'
          ? student.feeStatus === 'Pending'
          : true

      return (
        matchesSearch &&
        matchesClass &&
        matchesStatus &&
        matchesTransport &&
        matchesPending
      )
    })
  }, [
    searchTerm,
    pendingFilter,
    classFilter,
    statusFilter,
    transportFilter,
  ])

  const totalPendingStudents = filteredStudents.length
  const totalPendingAmount = filteredStudents.reduce(
    (sum, student) => sum + student.pendingAmount,
    0,
  )
  const collectionsToday = 0

  const handleReset = () => {
    setSearchTerm('')
    setPendingFilter('100% Pending')
    setClassFilter('')
    setStatusFilter('')
    setTransportFilter('')
  }

  const handleCollectPayment = (student: PendingFeeStudent) => {
    console.log('Collect payment for:', student)
  }

  const handleExport = () => {
    console.log('Export pending fee data:', filteredStudents)
  }

  return (
    <DashboardLayout
      title="Fee Collection"
      subtitle="Quick access to collect pending fees from students"
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-[#e8e8ee] bg-white px-4 py-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
            <div className="mb-3 flex items-start justify-between">
              <p className="text-[10px] font-medium text-[#9ca3af]">
                Total Pending Students
              </p>
              <CircleDollarSign className="h-3.5 w-3.5 text-[#f87171]" />
            </div>
            <p className="text-[34px] font-semibold leading-none tracking-[-0.03em] text-[#111827]">
              {totalPendingStudents}
            </p>
          </div>

          <div className="rounded-xl border border-[#e8e8ee] bg-white px-4 py-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
            <div className="mb-3 flex items-start justify-between">
              <p className="text-[10px] font-medium text-[#9ca3af]">
                Total Pending Amount
              </p>
              <Banknote className="h-3.5 w-3.5 text-[#ef4444]" />
            </div>
            <p className="text-[34px] font-semibold leading-none tracking-[-0.03em] text-[#ef4444]">
              {formatCurrency(totalPendingAmount)}
            </p>
          </div>

          <div className="rounded-xl border border-[#e8e8ee] bg-white px-4 py-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
            <div className="mb-3 flex items-start justify-between">
              <p className="text-[10px] font-medium text-[#9ca3af]">
                Collections Today
              </p>
              <WalletCards className="h-3.5 w-3.5 text-[#22c55e]" />
            </div>
            <p className="text-[34px] font-semibold leading-none tracking-[-0.03em] text-[#16a34a]">
              {formatCurrency(collectionsToday)}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-[#e8e8ee] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <div className="flex items-center justify-between px-4 py-4">
            <h2 className="text-[15px] font-semibold text-[#111827]">
              Pending Fee Students ({filteredStudents.length})
            </h2>

            <button
              type="button"
              onClick={handleExport}
              className="inline-flex h-9 items-center gap-2 rounded-md border border-[#e5e7eb] bg-white px-3 text-[11px] font-medium text-[#6b7280]"
            >
              Export Data
              <Download className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="border-t border-[#f0f1f4] px-3 py-3">
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.6fr_repeat(4,auto)]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9ca3af]" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by name or ID..."
                  className="h-10 w-full rounded-md border border-[#e5e7eb] bg-white pl-9 pr-3 text-[12px] text-[#111827] outline-none placeholder:text-[#9ca3af] focus:border-[#2f66e0]"
                />
              </div>

              <select
                value={pendingFilter}
                onChange={(e) => setPendingFilter(e.target.value)}
                className="h-10 min-w-[130px] rounded-md border border-[#e5e7eb] bg-white px-3 text-[12px] text-[#374151] outline-none focus:border-[#2f66e0]"
              >
                <option value="100% Pending">100% Pending</option>
                <option value="All">All</option>
              </select>

              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="h-10 min-w-[95px] rounded-md border border-[#e5e7eb] bg-white px-3 text-[12px] text-[#374151] outline-none focus:border-[#2f66e0]"
              >
                <option value="">Class</option>
                <option value="7">7</option>
                <option value="8">8</option>
                <option value="9">9</option>
                <option value="10">10</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-10 min-w-[110px] rounded-md border border-[#e5e7eb] bg-white px-3 text-[12px] text-[#374151] outline-none focus:border-[#2f66e0]"
              >
                <option value="">Fee Status</option>
                <option value="Pending">Pending</option>
                <option value="Partial">Partial</option>
                <option value="Paid">Paid</option>
              </select>

              <select
                value={transportFilter}
                onChange={(e) => setTransportFilter(e.target.value)}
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

          <div className="border-t border-[#f0f1f4]">
            {filteredStudents.length > 0 ? (
              filteredStudents.map((student) => (
                <div
                  key={student.id}
                  className="flex flex-col gap-4 border-b border-[#f3f4f6] px-4 py-4 last:border-b-0 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[14px] font-semibold text-[#111827]">
                        {student.name}
                      </h3>
                      <span className="inline-flex rounded-full bg-[#fff1f2] px-2 py-0.5 text-[10px] font-medium text-[#ef4444]">
                        {student.feeStatus}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-[#9ca3af]">
                      <span>{student.studentId}</span>
                      <span>•</span>
                      <span>
                        Class {student.className}-{student.section}
                      </span>
                      <span>•</span>
                      <span>{student.contact}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 lg:min-w-[260px] lg:justify-end">
                    <div className="text-right">
                      <p className="text-[10px] font-medium text-[#9ca3af]">
                        Pending Amount
                      </p>
                      <p className="mt-1 text-[28px] font-semibold leading-none tracking-[-0.03em] text-[#ef4444]">
                        {formatCurrency(student.pendingAmount)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCollectPayment(student)}
                      className="inline-flex h-10 shrink-0 items-center justify-center rounded-md bg-[#2563eb] px-4 text-[12px] font-medium text-white shadow-sm transition hover:bg-[#1d4ed8]"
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