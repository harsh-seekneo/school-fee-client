import { z } from 'zod'

const genderValues = ['MALE', 'FEMALE', 'OTHER'] as const

export const studentFormSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Student name is required'),
    studentId: z.string().trim().min(2, 'Student ID is required'),
    admissionNumber: z.string().trim().min(2, 'Admission number is required'),
    rollNumber: z.string().trim().min(1, 'Roll number is required'),
    dateOfBirth: z.string().trim().min(1, 'Date of birth is required'),
    admissionDate: z.string().trim().min(1, 'Admission date is required'),
    academicSessionId: z.string().trim().min(1, 'Academic session is required'),
    classId: z.string().trim().min(1, 'Class is required'),
    section: z.string().trim().min(1, 'Section is required'),
    gender: z
      .string()
      .trim()
      .min(1, 'Gender is required')
      .refine((value) => genderValues.includes(value as (typeof genderValues)[number]), {
        message: 'Gender is required',
      }),
    lastYearBalance: z.string().trim(),
    batchYear: z.string().trim().min(4, 'Batch year is required'),
    parentName: z.string().trim().min(2, 'Parent/Guardian name is required'),
    motherName: z.string().trim().min(2, 'Mother name is required'),
    parentContact: z.string().trim().min(10, 'Parent contact is required'),
    motherContact: z.string().trim().min(10, 'Mother contact is required'),
    addressLine: z.string().trim().min(5, 'Address is required'),
    city: z.string().trim().min(2, 'City is required'),
    state: z.string().trim().min(2, 'State is required'),
    postalCode: z.string().trim().min(6, 'Postal code is required'),
    transportOpted: z.boolean(),
    transportRouteCode: z.string().trim(),
    isActive: z.boolean(),
  })
  .refine(
    (data) => {
      if (!data.transportOpted) return true
      return data.transportRouteCode.trim().length > 0
    },
    {
      message: 'Transport route code is required when transport is opted',
      path: ['transportRouteCode'],
    }
  )

export type StudentFormValues = z.input<typeof studentFormSchema>
export type StudentFormSubmitValues = z.output<typeof studentFormSchema>

