import { IndianRupee, Pencil } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { StudentDetails } from '../../features/students/student.details.types'

function getStatusClasses(status: StudentDetails['feeStatus']) {
  if (status === 'PAID') return 'bg-[#eaf7ee] text-[#15803d] border-[#cde9d5]'
  if (status === 'PARTIAL') return 'bg-[#fff7e8] text-[#b45309] border-[#f6dfae]'
  if (status === 'OVERDUE') return 'bg-[#fff1f2] text-[#be123c] border-[#fecdd3]'
  return 'bg-[#fff7ed] text-[#c2410c] border-[#fed7aa]'
}

export default function StudentProfileHeader({ student }: { student: StudentDetails }) {
  return (
    <div className="rounded-[16px] border border-[#e5e7eb] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#7c3aed] to-[#3b82f6] text-[15px] font-semibold text-white">
            {student.fullName.slice(0, 2).toUpperCase()}
          </div>

          <div>
            <h1 className="text-[24px] font-semibold text-[#111827]">{student.fullName}</h1>
            <p className="mt-1 text-[13px] text-[#6b7280]">Student ID: {student.studentId}</p>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#dbe3f0] bg-[#f8fbff] px-3 py-1 text-[11px] font-medium text-[#4b5563]">
                {student.className}
              </span>
              <span className="rounded-full border border-[#dbe3f0] bg-[#f8fbff] px-3 py-1 text-[11px] font-medium text-[#4b5563]">
                Section {student.section}
              </span>
              <span className={`rounded-full border px-3 py-1 text-[11px] font-medium ${getStatusClasses(student.feeStatus)}`}>
                Fees {student.feeStatus.charAt(0) + student.feeStatus.slice(1).toLowerCase()}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to={`/students/${student._id}/edit`}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-[10px] border border-[#d1d5db] bg-white px-4 text-[13px] font-medium text-[#374151]"
          >
            <Pencil className="h-4 w-4" />
            Edit Student
          </Link>

          <Link
            to="/discounts/apply"
            state={{ studentId: student._id }}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-[10px] border border-[#d1d5db] bg-white px-4 text-[13px] font-medium text-[#374151]"
          >
            <IndianRupee className="h-4 w-4" />
            Add Discount
          </Link>
        </div>
      </div>
    </div>
  )
}