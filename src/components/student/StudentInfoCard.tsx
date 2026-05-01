import { User } from 'lucide-react'
import type { StudentDetails } from '../../features/students/student.details.types';
import { formateDate } from '../../utils/formateDate';

export default function StudentInfoCard({ student }: { student: StudentDetails }) {
  return (
    <div className="rounded-[16px] border border-[#e5e7eb] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)] h-full">
      <div className="flex items-center gap-2 border-b border-[#eef0f4] px-5 py-4">
        <User className="h-4 w-4 text-[#6b7280]" />
        <h2 className="text-[14px] font-semibold text-[#111827]">Student Information</h2>
      </div>

      <div className="grid gap-x-10 gap-y-6 px-5 py-5 md:grid-cols-2">
        <InfoItem label="Full Name" value={student.fullName} />
        <InfoItem label="Student ID" value={student.studentId} />
        <InfoItem label="Date of Birth" value={formateDate(student.dateOfBirth)} />
        <InfoItem label="Admission Date" value={formateDate(student.admissionDate)} />
        <InfoItem label="Class" value={student.className} />
        <InfoItem label="Section" value={`Section ${student.section}`} />
        <InfoItem label="Transport" value={student.transportRouteCode || 'Not Opted'} />
      </div>
    </div>
  )
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] font-medium text-[#9ca3af]">{label}</p>
      <p className="mt-1 text-[13px] font-medium text-[#111827]">{value || '—'}</p>
    </div>
  )
}