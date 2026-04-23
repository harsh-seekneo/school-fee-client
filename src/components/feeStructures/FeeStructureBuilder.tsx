import { useMemo, useState } from 'react'
import { Eye, Save } from 'lucide-react'
import type { FeeComponentOption } from '../../features/feeStructure/feeComponent.types'
import type { FeeStructureOption } from '../../features/feeStructure/feeStructure.api'
import type { ClassOption } from '../../features/feeStructure/useClassOptions'
import type { AcademicSessionOption } from '../../features/feeStructure/useAcademicSessionOptions'
import type { StudentOption } from '../../features/feeStructure/useStudentOptions'

type Props = {
  feeComponentOptions: FeeComponentOption[]
  academicSessionOptions: AcademicSessionOption[]
  classOptions: ClassOption[]
  studentOptions: StudentOption[]
  form: any
  onToggleComponent: (sectionIndex: number, component: any) => void
  onRemoveComponent: (sectionIndex: number, componentId: string) => void
  onAddSection: (name: string) => void
  onRemoveSection: (index: number) => void
  onUpdateSectionName: (index: number, name: string) => void
  totalFee: number
  onSave: () => void
  isSaving?: boolean
  isStudentsLoading: boolean
  onBack?: () => void
}

type ApplicabilityType = 'ENTIRE_CLASS' | 'SELECTED_STUDENTS'

type StudentRow = {
  id: string
  name: string
  studentId: string
  class: string
  totalFees: number
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

// ─── Selected Students Sub-component ────────────────────────────────────────

type StudentSelectorProps = {
  classOptions: ClassOption[]
  studentOptions: FeeStructureOption[]
  selectedStudentIds: string[]
  onToggleStudent: (studentId: string) => void
}

function StudentSelector({
  classOptions,
  studentOptions,
  selectedStudentIds,
  onToggleStudent,
}: StudentSelectorProps) {
  const [search, setSearch] = useState('')
  const [selectedClass, setSelectedClass] = useState('10')
  const [transport, setTransport] = useState('T1')
  const [gender, setGender] = useState('Boys')
  const [batch, setBatch] = useState('25/26')
  const [page, setPage] = useState(1)

  const PAGE_SIZE = 10

  // Mock student rows derived from studentOptions (adapt to your actual data shape)
  const allStudents: StudentRow[] = useMemo(
    () =>
      studentOptions.map((s) => ({
        id: s.value,
        name: s.label,
        studentId: s.value,
        class: '10-A',
        totalFees: 15000,
      })),
    [studentOptions]
  )

  const filtered = useMemo(() => {
    return allStudents.filter((s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.studentId.toLowerCase().includes(search.toLowerCase())
    )
  }, [allStudents, search])

  const totalResults = filtered.length
  const totalPages = Math.ceil(totalResults / PAGE_SIZE)
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const allOnPageSelected =
    paginated.length > 0 && paginated.every((s) => selectedStudentIds.includes(s.id))

  const handleToggleAll = () => {
    paginated.forEach((s) => onToggleStudent(s.id))
  }

  

  return (
    <div className="space-y-4">
      {/* Search + Class filter row */}
      <div className="flex gap-4">
        <div className="flex-1">
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Search Student
          </label>
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <circle cx="11" cy="11" r="8" strokeWidth="2" />
              <path d="M21 21l-4.35-4.35" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              placeholder="Student Name or ID..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-4 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>
        <div className="w-48">
          <label className="mb-1.5 block text-sm font-medium text-slate-700">Class</label>
          <div className="relative">
            <select
              value={selectedClass}
              onChange={(e) => { setSelectedClass(e.target.value); setPage(1) }}
              className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-8 text-sm outline-none focus:border-blue-500"
            >
              <option value="">All Classes</option>
              {classOptions.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
            <svg className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        </div>
      </div>

      {/* Table + Filters row */}
      <div className="flex gap-4">
        {/* Filters panel */}
        <div className="w-52 shrink-0 rounded-xl border border-slate-200 bg-white p-4">
          <p className="mb-4 text-center text-sm font-semibold text-slate-700">Filters</p>

          <div className="space-y-4">
            {/* Transport */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">Transport</label>
              <div className="relative">
                <select
                  value={transport}
                  onChange={(e) => setTransport(e.target.value)}
                  className="h-9 w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-7 text-sm outline-none"
                >
                  <option>T1</option>
                  <option>T2</option>
                  <option>T3</option>
                </select>
                <svg className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
            </div>

            {/* Gender */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">Gender</label>
              <div className="relative">
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="h-9 w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-7 text-sm outline-none"
                >
                  <option>Boys</option>
                  <option>Girls</option>
                  <option>All</option>
                </select>
                <svg className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
            </div>

            {/* Batch */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">Batch</label>
              <div className="relative">
                <select
                  value={batch}
                  onChange={(e) => setBatch(e.target.value)}
                  className="h-9 w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-7 text-sm outline-none"
                >
                  <option>25/26</option>
                  <option>24/25</option>
                  <option>23/24</option>
                </select>
                <svg className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
            </div>
          </div>
        </div>

        {/* Student table */}
        <div className="flex-1 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-white">
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={allOnPageSelected}
                    onChange={handleToggleAll}
                    className="h-4 w-4 rounded border-slate-300 accent-blue-600"
                  />
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Student Name
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Class
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Total Fees
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginated.map((student) => {
                const isChecked = selectedStudentIds.includes(student.id)
                return (
                  <tr key={student.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3.5">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => onToggleStudent(student.id)}
                        className="h-4 w-4 rounded border-slate-300 accent-blue-600"
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-slate-800">{student.name}</p>
                      <p className="text-xs text-slate-400">{student.studentId}</p>
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">{student.class}</td>
                    <td className="px-4 py-3.5 font-medium text-slate-800">
                      {formatCurrency(student.totalFees)}
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </button>
                    </td>
                  </tr>
                )
              })}

              {paginated.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-slate-400">
                    No students found
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Pagination */}
          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3">
            <p className="text-xs text-slate-500">
              Showing {totalResults === 0 ? 0 : (page - 1) * PAGE_SIZE + 1} to{' '}
              {Math.min(page * PAGE_SIZE, totalResults)} of {totalResults} results
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 disabled:opacity-40 hover:bg-slate-50"
              >
                Previous
              </button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={[
                    'h-7 w-7 rounded-lg text-xs font-medium transition',
                    page === p
                      ? 'bg-blue-600 text-white'
                      : 'border border-slate-200 text-slate-600 hover:bg-slate-50',
                  ].join(' ')}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 disabled:opacity-40 hover:bg-slate-50"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function FeeStructureBuilder({
  feeComponentOptions,
  classOptions,
  studentOptions,
  form,
  onToggleComponent,
  onRemoveComponent,
  totalFee,
  onSave,
  isSaving = false,
}: Props) {
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([])

  const applicabilityType = form.watch('applicabilityType') as ApplicabilityType
  const sections = form.watch('sections') as Array<{
    name: string
    components: Array<{
      feeComponentId: string
      componentName: string
      amount: number
      isOptional: boolean
    }>
  }>

  const handleToggleStudent = (studentId: string) => {
    setSelectedStudentIds((prev) =>
      prev.includes(studentId) ? prev.filter((id) => id !== studentId) : [...prev, studentId]
    )
  }

  
  // For the component list — use first section only (index 0) as per Figma single-section design
  const SECTION_INDEX = 0
  const currentSectionComponents = sections[SECTION_INDEX]?.components ?? []

  const isComponentSelected = (componentId: string) =>
    currentSectionComponents.some((c) => c.feeComponentId === componentId);

  console.log(classOptions)

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-8">
      <div className="mx-auto max-w-5xl">
    

        {/* Assign To */}
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-800">Assign To</h2>

          <div className="space-y-3">
            {/* Entire Class Option */}
            <label
              className={[
                'flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition',
                applicabilityType === 'ENTIRE_CLASS'
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-slate-200 bg-white hover:bg-slate-50',
              ].join(' ')}
            >
              <input
                type="radio"
                value="ENTIRE_CLASS"
                {...form.register('applicabilityType')}
                className="mt-0.5 accent-blue-600"
              />
              <div>
                <p className="font-medium text-slate-800">Entire Class</p>
                <p className="text-sm text-slate-500">
                  Assign this fee structure to all students in Class 5
                </p>
              </div>
            </label>

            {/* Selected Students Option */}
            <label
              className={[
                'flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition',
                applicabilityType === 'SELECTED_STUDENTS'
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-slate-200 bg-white hover:bg-slate-50',
              ].join(' ')}
            >
              <input
                type="radio"
                value="SELECTED_STUDENTS"
                {...form.register('applicabilityType')}
                className="mt-0.5 accent-blue-600"
              />
              <div>
                <p className="font-medium text-slate-800">Selected Students</p>
                <p className="text-sm text-slate-500">
                  Choose specific students to assign this fee structure
                </p>
              </div>
            </label>
          </div>
        </div>

        {/* ── SELECTED STUDENTS FLOW ── */}
        {applicabilityType === 'SELECTED_STUDENTS' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <StudentSelector
              classOptions={classOptions}
              studentOptions={studentOptions}
              selectedStudentIds={selectedStudentIds}
              onToggleStudent={handleToggleStudent}
            />
          </div>
        )}

        {/* ── ENTIRE CLASS FLOW ── */}
        {applicabilityType === 'ENTIRE_CLASS' && (
          <>
            {/* Basic Information */}
            <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-base font-semibold text-slate-800">Basic Information</h2>
              <div className="grid gap-2">
                <label className="text-sm font-medium text-slate-700">
                  Class <span className="text-red-500">*</span>
                </label>
                <div className="relative w-full max-w-sm">
                  <select
                    {...form.register('classId')}
                    className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white px-4 pr-9 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="">Select Class</option>
                    {classOptions.map((item) => (
                      <option key={item._id} value={item._id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                  <svg className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </div>
              </div>
            </div>

            {/* Components + Selected Panel */}
            <div className="flex gap-6">
              {/* Available Components */}
              <div className="flex-1 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-base font-semibold text-slate-800">
                  Available Components
                </h2>
                <div className="space-y-3">
                  {feeComponentOptions.length > 0 ? (
                    feeComponentOptions.map((component) => {
                      const selected = isComponentSelected(component._id)
                      console.log(component);
                      
                      return (
                        <label
                          key={component._id}
                          className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 transition hover:bg-slate-50"
                        >
                          <input
                            type="checkbox"
                            checked={selected}
                            onChange={() =>
                              onToggleComponent(SECTION_INDEX, {
                                feeComponentId: component?._id,
                                componentName: component?.name,
                                amount: component.defaultAmount,
                                isOptional: component.isOptional,
                              })
                            }
                            className="h-4 w-4 rounded border-slate-300 accent-blue-600"
                          />
                          <div className="flex flex-1 items-center justify-between">
                            <div>
                              <p className="text-sm font-medium text-slate-800">
                                {component.name}
                              </p>
                              {component.description && (
                                <p className="text-xs text-slate-400">{component.category}</p>
                              )}
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-semibold text-slate-800">
                                {formatCurrency(component.defaultAmount)}
                              </p>
                              <p className="text-xs text-slate-400">
                                {component.frequency ?? 'Yearly'}
                              </p>
                            </div>
                          </div>
                        </label>
                      )
                    })
                  ) : (
                    <p className="text-sm text-slate-400">No components available</p>
                  )}
                </div>
              </div>

              {/* Selected Components panel */}
              <div className="w-72 shrink-0">
                <div className="sticky top-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="mb-4 text-base font-semibold text-slate-800">
                    Selected Components
                  </h2>

                  {currentSectionComponents.length === 0 ? (
                    <p className="py-6 text-center text-sm text-slate-400">
                      No components selected
                    </p>
                  ) : (
                    <div className="mb-4 space-y-2">
                      {currentSectionComponents.map((item) => (
                        <div
                          key={item.feeComponentId}
                          className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2"
                        >
                          <div>
                            <p className="text-sm font-medium text-slate-700">
                              {item.componentName}
                            </p>
                            <p className="text-xs text-slate-400">
                              {formatCurrency(item.amount)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onRemoveComponent(SECTION_INDEX, item.feeComponentId)
                            }
                            className="ml-2 text-slate-400 transition hover:text-red-500"
                            aria-label="Remove"
                          >
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path d="M6 18L18 6M6 6l12 12" strokeWidth="2" strokeLinecap="round" />
                            </svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="border-t border-slate-100 pt-4">
                    <div className="mb-4 flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-700">Total Fee</p>
                      <p className="text-base font-bold text-blue-600">
                        {formatCurrency(totalFee)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={onSave}
                      disabled={isSaving || currentSectionComponents.length === 0}
                      className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Save className="h-4 w-4" />
                      {isSaving ? 'Saving...' : 'Save Fee Structure'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}