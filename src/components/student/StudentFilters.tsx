import { Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { StudentsListFilters, StudentClassOption } from '../../features/students/student.types'

type StudentFiltersProps = {
  filters: StudentsListFilters
  classOptions: StudentClassOption[]
  onFilterChange: (patch: Partial<StudentsListFilters>) => void
  onReset: () => void
}

export default function StudentFilters({
  filters,
  classOptions,
  onFilterChange,
  onReset,
}: StudentFiltersProps) {
  const [searchValue, setSearchValue] = useState(filters.search)

  useEffect(() => {
    setSearchValue(filters.search)
  }, [filters.search])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== filters.search) {
        onFilterChange({
          searchValue: searchValue,
          search: searchValue,
          page: 1,
        })
      }
    }, 400)

    return () => clearTimeout(timer)
  }, [searchValue, filters.search, onFilterChange])

  return (
    <div className="rounded-[14px] border border-[#e6e8ee] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="grid gap-3 xl:grid-cols-[1.8fr_0.7fr_0.7fr_0.7fr_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9ca3af]" />
          <input
            type="text"
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            placeholder="Search by name or ID..."
            className="h-11 w-full rounded-[10px] border border-[#d7dce5] bg-white pl-10 pr-3 text-[13px] text-[#111827] outline-none transition focus:border-[#2f66e0] focus:ring-4 focus:ring-[#2f66e0]/10"
          />
        </div>

        <select
          value={filters.classId}
          onChange={(event) =>
            onFilterChange({
              classId: event.target.value,
              page: 1,
            })
          }
          className="h-11 rounded-[10px] border border-[#d7dce5] bg-white px-3 text-[13px] text-[#111827] outline-none transition focus:border-[#2f66e0] focus:ring-4 focus:ring-[#2f66e0]/10"
        >
          <option value="">Class</option>
          {classOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <select
          value={filters.feeStatus}
          onChange={(event) =>
            onFilterChange({
              feeStatus: event.target.value,
              page: 1,
            })
          }
          className="h-11 rounded-[10px] border border-[#d7dce5] bg-white px-3 text-[13px] text-[#111827] outline-none transition focus:border-[#2f66e0] focus:ring-4 focus:ring-[#2f66e0]/10"
        >
          <option value="">Fee Status</option>
          <option value="PAID">Paid</option>
          <option value="PENDING">Pending</option>
          <option value="PARTIAL">Partial</option>
          <option value="OVERDUE">Overdue</option>
        </select>

        <select
          value={filters.transportOpted}
          onChange={(event) =>
            onFilterChange({
              transportOpted: event.target.value,
              page: 1,
            })
          }
          className="h-11 rounded-[10px] border border-[#d7dce5] bg-white px-3 text-[13px] text-[#111827] outline-none transition focus:border-[#2f66e0] focus:ring-4 focus:ring-[#2f66e0]/10"
        >
          <option value="">Transport</option>
          <option value="true">Yes</option>
          <option value="false">No</option>
        </select>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] border border-[#e5e7eb] bg-white px-4 text-[13px] font-medium text-[#4b5563] transition hover:bg-[#f9fafb]"
        >
          <X className="h-4 w-4" />
          Reset
        </button>
      </div>
    </div>
  )
}