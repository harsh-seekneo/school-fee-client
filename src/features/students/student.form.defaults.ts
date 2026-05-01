import type { StudentFormValues } from './student.form.schema'

export const defaultStudentFormValues: StudentFormValues = {
  fullName: '',
  studentId: '',
  dateOfBirth: '',
  admissionDate: '',
  academicSessionId: '',
  classId: '',
  section: '',
  gender: '',
  lastYearBalance: '0',
  parentName: '',
  motherName: '',
  parentContact: '',
  motherContact: '',
  addressLine: '',
  city: '',
  state: '',
  postalCode: '',
  transportOpted: false,
  transportRouteCode: '',
  isActive: true,
}