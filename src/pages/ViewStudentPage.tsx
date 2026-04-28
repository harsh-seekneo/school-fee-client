import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import StudentProfileHeader from '../components/student/StudentProfileHeader'
import StudentInfoCard from '../components/student/StudentInfoCard'
import FeeSummaryCard from '../components/student/FeeSummaryCard'
import PaymentHistoryCard from '../components/student/PaymentHistoryCard'
import DiscountsCard from '../components/student/DiscountsCard'
import StudentComponentsCard from '../components/student/StudentComponentsCard'
import { useStudentDetails } from '../features/students/useStudentDetails'
import DashboardLayout from '../components/layout/DashboardLayout'

export default function ViewStudentPage() {
  const { studentId = '' } = useParams()
  const { data, loading, error, reload } = useStudentDetails(studentId)

  if (loading) {
    return (
      <DashboardLayout title=''>
      <div className="min-h-screen bg-[#f8fafc] px-4 py-6">
        <div className="mx-auto max-w-7xl">Loading student details...</div>
      </div>
      </DashboardLayout>
    )
  }

  if (error || !data) {
    return (
      <DashboardLayout title=''>
      <div className="min-h-screen bg-[#f8fafc] px-4 py-6">
        <div className="mx-auto max-w-7xl rounded-[16px] border border-[#e5e7eb] bg-white p-6">
          <p className="text-[14px] text-[#b91c1c]">{error || 'Student details not found.'}</p>
          <button
            type="button"
            onClick={() => void reload()}
            className="mt-4 rounded-[10px] bg-[#2563eb] px-4 py-2 text-[13px] font-medium text-white"
          >
            Retry
          </button>
        </div>
      </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout title=''>
    <div className="min-h-screen">
      <div className="mx-auto max-w-7xl px-4 py-6">
        <Link
          to="/students"
          className="mb-4 inline-flex items-center gap-2 text-[13px] font-medium text-[#4b5563]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Students
        </Link>

        <StudentProfileHeader student={data.student} />

        <div className="mt-5 grid gap-5 xl:grid-cols-[1.8fr_0.9fr]">
          <div className="space-y-5">
            <StudentInfoCard student={data.student} />
          </div>

          <div>
            <FeeSummaryCard summary={data.feeSummary} />
          </div>
        </div>

        <div className="mt-5 grid gap-5 xl:grid-cols-[1.8fr_0.9fr]">
          <div className="space-y-5">
            <div className="rounded-[16px] border border-[#e5e7eb] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
              <div className="flex items-center gap-2 border-b border-[#eef0f4] px-5 py-4">
                <h2 className="text-[14px] font-semibold text-[#111827]">Parent/Guardian Details</h2>
              </div>

              <div className="grid gap-x-10 gap-y-6 px-5 py-5 md:grid-cols-2">
                <InfoItem label="Parent/Guardian Name" value={data.student.parentName} />
                <InfoItem label="Primary Contact" value={data.student.parentContact} />
                <InfoItem label="Mother's Name" value={data.student.motherName} />
                <InfoItem label="Alternate Contact" value={data.student.motherContact} />
                <div className="md:col-span-2">
                  <InfoItem
                    label="Address"
                    value={`${data.student.addressLine}, ${data.student.city}, ${data.student.state} - ${data.student.postalCode}`}
                  />
                </div>
              </div>
            </div>
          </div>

          <div />
        </div>

        <div className="mt-5 space-y-5">
          <PaymentHistoryCard items={data.paymentHistory} />
          <DiscountsCard items={data.discounts} />
          <StudentComponentsCard items={data.components} />
        </div>
      </div>
    </div>
    </DashboardLayout>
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