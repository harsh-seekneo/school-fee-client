import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import DashboardLayout from '../components/layout/DashboardLayout'
import StudentForm from '../components/student/StudentForm'
import { useStudentForm } from '../features/students/useStudentForm'
import { useStudentDetails } from '../features/students/useStudentDetails'
import type { StudentFormValues } from '../features/students/student.form.schema'
import type { StudentDetailsResponseData } from '../features/students/student.details.types'

function mapStudentDetailsToFormValues(data: StudentDetailsResponseData): Partial<StudentFormValues> {
console.log(data?.student);


  return {
    fullName: data?.student?.fullName || '',
    studentId: data?.student?.studentId || '',
    admissionNumber: data?.student?.admissionNumber || '',
    rollNumber: data?.student?.rollNumber || '',
    dateOfBirth: data?.student?.dateOfBirth
      ? String(data.student.dateOfBirth).slice(0, 10)
      : '',
    admissionDate: data?.student?.admissionDate
      ? String(data.student.admissionDate).slice(0, 10)
      : '',
    academicSessionId: data?.student?.academicSessionId || '',
    classId: data?.student?.classId || '',
    section: data?.student?.section || '',
    gender: data?.student?.gender || '',
    lastYearBalance: String(data?.student?.lastYearBalance ?? 0),
    batchYear: data?.student?.batchYear ,
    parentName: data?.student?.parentName || '',
    motherName: data?.student?.motherName || '',
    parentContact: data?.student?.parentContact || '',
    motherContact: data?.student?.motherContact || '',
    addressLine: data?.student?.addressLine || '',
    city: data?.student?.city || '',
    state: data?.student?.state || '',
    postalCode: data?.student?.postalCode || '',
    transportOpted: Boolean(data?.student?.transportOpted),
    transportRouteCode: data?.student?.transportRouteCode || '',
    isActive: Boolean(data?.student?.isActive ?? true),
  }
}

export default function EditStudentPage() {
  const navigate = useNavigate()
  const { studentId = '' } = useParams()

  const { data, loading, error } = useStudentDetails(studentId)

  const initialValues = useMemo(() => {
    if (!data) return undefined
    return mapStudentDetailsToFormValues(data)
  }, [data])

  const form = useStudentForm({
    mode: 'edit',
    studentId,
    initialValues,
    onSuccess: () => navigate(`/students/${studentId}`),
  })

  if (loading) {
    return (
      <DashboardLayout
        title="Edit Student"
        subtitle="Update the student details."
      >
        <div className="rounded-[16px] border border-[#e5e7eb] bg-white p-6 text-[14px] text-[#6b7280]">
          Loading student details...
        </div>
      </DashboardLayout>
    )
  }

  if (error || !data) {
    return (
      <DashboardLayout
        title="Edit Student"
        subtitle="Update the student details."
      >
        <div className="rounded-[16px] border border-[#fecaca] bg-[#fef2f2] p-6">
          <p className="text-[14px] font-medium text-[#b91c1c]">
            {error || 'Student details not found.'}
          </p>

          <div className="mt-4 flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/students')}
              className="rounded-[10px] border border-[#d1d5db] bg-white px-4 py-2 text-[13px] font-medium text-[#374151]"
            >
              Back to Students
            </button>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout
      title="Edit Student"
      subtitle="Update the student details. Student ID cannot be changed once created."
    >
      <div className="px-4 py-6">
        <div className="mx-auto">
          <StudentForm
            {...form}
            onCancel={() => navigate(`/students/${studentId}`)}
          />
        </div>
      </div>
    </DashboardLayout>
  )
}