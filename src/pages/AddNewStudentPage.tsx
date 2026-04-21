import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import StudentForm from '../components/student/StudentForm'
import { useStudentForm } from '../features/students/useStudentForm'
import DashboardLayout from '../components/layout/DashboardLayout'

export default function AddNewStudentPage() {
  const navigate = useNavigate()

  const form = useStudentForm({
  mode: 'create',
  onSuccess: () => navigate('/students'),
})

  return (
     <DashboardLayout title="Add New Student" subtitle="Fill in the student details to add them to the system.">
    <div className="">
      <div className="mx-auto  px-4 py-6">

        <div className="mx-auto">
          <StudentForm
            {...form}
            onCancel={() => navigate('/students')}
          />
        </div>
      </div>
    </div>
    </DashboardLayout>
  )
}