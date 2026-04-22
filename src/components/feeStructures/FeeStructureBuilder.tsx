import { useMemo } from 'react'
import { Check, Plus, X } from 'lucide-react'
import type { FeeComponentOption } from '../../features/feeStructure/feeComponent.types'
import type { FeeStructureDetails } from '../../features/feeStructure/feeStructure.types'
import type { FeeStructureOption } from '../../features/feeStructure/feeStructure.api'
import { feeStructureAssignModeOptions, feeStructureStatusOptions } from '../../features/feeStructure/feeStructure.constants'


type Props = {
  feeComponentOptions: FeeComponentOption[]
  academicSessionOptions: FeeStructureOption[]
  classOptions: FeeStructureOption[]
  studentOptions: FeeStructureOption[]
  currentSelectedIds: string[]
  onToggleComponent: (component: {
    feeComponentId: string
    componentName: string
    amount: number
    recurrenceType: 'ONE_TIME' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY'
    isOptional: boolean
  }) => void
  onRemoveComponent: (feeComponentId: string) => void
  totalFee: number
  assignMode: 'CLASS' | 'STUDENT'
  onAssignModeChange: (mode: 'CLASS' | 'STUDENT') => void
  academicSessionId: string
  onAcademicSessionChange: (value: string) => void
  classId: string
  onClassChange: (value: string) => void
  studentIds: string[]
  onStudentIdsChange: (value: string[]) => void
  status: FeeStructureDetails['status']
  onStatusChange: (value: FeeStructureDetails['status']) => void
  onSave: () => void
  isSaving?: boolean
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function FeeStructureBuilder({
  feeComponentOptions,
  academicSessionOptions,
  classOptions,
  studentOptions,
  currentSelectedIds,
  onToggleComponent,
  onRemoveComponent,
  totalFee,
  assignMode,
  onAssignModeChange,
  academicSessionId,
  onAcademicSessionChange,
  classId,
  onClassChange,
  studentIds,
  onStudentIdsChange,
  status,
  onStatusChange,
  onSave,
  isSaving = false,
}: Props) {
  const selectedCount = currentSelectedIds.length

  const selectedLabel = useMemo(() => {
    return selectedCount > 0
      ? `${selectedCount} components selected`
      : 'No components selected'
  }, [selectedCount])

  const toggleStudent = (studentId: string) => {
    const exists = studentIds.includes(studentId)

    if (exists) {
      onStudentIdsChange(studentIds.filter((id) => id !== studentId))
      return
    }

    onStudentIdsChange([...studentIds, studentId])
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-black/10 bg-white shadow-sm">
        <div className="border-b border-black/10 px-6 py-5">
          <h2 className="text-lg font-semibold text-slate-900">
            Assign To
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Choose whether this fee structure applies to a whole class or selected students.
          </p>
        </div>

        <div className="grid gap-3 p-6">
          {feeStructureAssignModeOptions.map((option) => {
            const active = assignMode === option.value

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onAssignModeChange(option.value)}
                className={[
                  'flex items-start gap-3 rounded-xl border px-4 py-4 text-left transition',
                  active
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-black/10 bg-white hover:bg-slate-50',
                ].join(' ')}
              >
                <span
                  className={[
                    'mt-1 h-2.5 w-2.5 rounded-full',
                    active ? 'bg-blue-600' : 'bg-slate-300',
                  ].join(' ')}
                />
                <div>
                  <p className="font-medium text-slate-900">
                    {option.label}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {option.value === 'CLASS'
                      ? 'Assign this fee structure to all students in a class.'
                      : 'Choose specific students to assign this structure.'}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-black/10 bg-white shadow-sm">
        <div className="border-b border-black/10 px-6 py-5">
          <h2 className="text-lg font-semibold text-slate-900">
            Basic Information
          </h2>
        </div>

        <div className="grid gap-5 p-6 md:grid-cols-2">
          <div className="grid gap-2">
            <label className="text-sm font-medium text-slate-700">
              Academic Session <span className="text-red-500">*</span>
            </label>
            <select
              value={academicSessionId}
              onChange={(e) => onAcademicSessionChange(e.target.value)}
              className="h-11 rounded-xl border border-black/10 bg-white px-4 text-sm outline-none"
            >
              <option value="">Select session</option>
              {academicSessionOptions.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-2">
            <label className="text-sm font-medium text-slate-700">
              Class <span className="text-red-500">*</span>
            </label>
            <select
              value={classId}
              onChange={(e) => onClassChange(e.target.value)}
              className="h-11 rounded-xl border border-black/10 bg-white px-4 text-sm outline-none"
            >
              <option value="">Select class</option>
              {classOptions.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-2">
            <label className="text-sm font-medium text-slate-700">
              Status
            </label>
            <select
              value={status}
              onChange={(e) =>
                onStatusChange(e.target.value as FeeStructureDetails['status'])
              }
              className="h-11 rounded-xl border border-black/10 bg-white px-4 text-sm outline-none"
            >
              {feeStructureStatusOptions
                .filter((item) => item.value !== 'ALL')
                .map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
            </select>
          </div>
        </div>

        {assignMode === 'STUDENT' ? (
          <div className="border-t border-black/10 px-6 py-5">
            <h3 className="text-sm font-semibold text-slate-900">
              Select Students
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Choose one or more students for this fee structure.
            </p>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {studentOptions.map((student) => {
                const checked = studentIds.includes(student.value)

                return (
                  <button
                    key={student.value}
                    type="button"
                    onClick={() => toggleStudent(student.value)}
                    className={[
                      'flex items-center justify-between rounded-xl border px-4 py-3 text-left transition',
                      checked
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-black/10 hover:bg-slate-50',
                    ].join(' ')}
                  >
                    <span className="text-sm font-medium text-slate-900">
                      {student.label}
                    </span>
                    <span
                      className={[
                        'inline-flex h-5 w-5 items-center justify-center rounded border',
                        checked
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-300 text-transparent',
                      ].join(' ')}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  </button>
                )
              })}
            </div>

            <p className="mt-4 text-sm text-slate-500">
              {studentIds.length} students selected
            </p>
          </div>
        ) : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="rounded-2xl border border-black/10 bg-white shadow-sm">
          <div className="border-b border-black/10 px-6 py-5">
            <h2 className="text-lg font-semibold text-slate-900">
              Available Components
            </h2>
          </div>

          <div className="grid gap-3 p-6">
            {feeComponentOptions.map((component) => {
              const isSelected = currentSelectedIds.includes(component.value)

              return (
                <button
                  key={component.value}
                  type="button"
                  onClick={() =>
                    onToggleComponent({
                      feeComponentId: component.value,
                      componentName: component.label,
                      amount: component.defaultAmount,
                      recurrenceType: component.recurrenceType,
                      isOptional: component.isOptional,
                    })
                  }
                  className={[
                    'flex items-center justify-between rounded-xl border px-4 py-4 text-left transition',
                    isSelected
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-black/10 bg-white hover:bg-slate-50',
                  ].join(' ')}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={[
                        'mt-1 inline-flex h-5 w-5 items-center justify-center rounded border',
                        isSelected
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-300 text-transparent',
                      ].join(' ')}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </span>

                    <div>
                      <p className="font-medium text-slate-900">
                        {component.label}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {component.description}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="font-semibold text-slate-900">
                      {formatCurrency(component.defaultAmount)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {component.recurrenceType}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        <aside className="rounded-2xl border border-black/10 bg-white shadow-sm">
          <div className="border-b border-black/10 px-6 py-5">
            <h2 className="text-lg font-semibold text-slate-900">
              Selected Components
            </h2>
          </div>

          <div className="space-y-4 p-6">
            <p className="text-sm text-slate-500">{selectedLabel}</p>

            <div className="space-y-3">
              {feeComponentOptions
                .filter((item) => currentSelectedIds.includes(item.value))
                .map((item) => (
                  <div
                    key={item.value}
                    className="flex items-center justify-between rounded-xl border border-black/10 px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {item.label}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatCurrency(item.defaultAmount)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveComponent(item.value)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 text-slate-500 transition hover:bg-slate-50"
                      aria-label="Remove component"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}

              {currentSelectedIds.length === 0 ? (
                <div className="rounded-xl border border-dashed border-black/10 px-4 py-10 text-center text-sm text-slate-500">
                  No components selected.
                </div>
              ) : null}
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">Total Fee</p>
                <p className="text-xl font-semibold text-blue-600">
                  {formatCurrency(totalFee)}
                </p>
              </div>

              <button
                type="button"
                onClick={onSave}
                disabled={isSaving || currentSelectedIds.length === 0}
                className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-xl bg-blue-600 px-4 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Plus className="mr-2 h-4 w-4" />
                {isSaving ? 'Saving...' : 'Save Fee Structure'}
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}