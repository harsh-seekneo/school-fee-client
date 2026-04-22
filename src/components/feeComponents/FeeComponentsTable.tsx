import { ArrowDownAZ, ArrowUpAZ, Pencil, Plus, Search, Trash2, Eye } from 'lucide-react'
import type { FeeComponentDetails, FeeComponentStatus, FeeComponentTableQuery } from '../../features/feeStructure/feeComponent.types'
import { feeComponentCategoryFilterOptions, feeComponentStatusOptions } from '../../features/feeStructure/feeComponent.constants'



type Props = {
  items: FeeComponentDetails[]
  query: FeeComponentTableQuery
  totalItems: number
  totalPages: number
  onSearch: (value: string) => void
  onCategoryChange: (value: FeeComponentTableQuery['category']) => void
  onStatusChange: (value: FeeComponentStatus | 'ALL') => void
  onPageChange: (page: number) => void
  onLimitChange: (limit: number) => void
  onSort: (sortBy: FeeComponentTableQuery['sortBy']) => void
  onReset: () => void
  onView: (componentId: string) => void
  onEdit: (componentId: string) => void
  onDelete: (componentId: string) => void
  onCreate: () => void
  isLoading?: boolean
  isDeleting?: boolean
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

function StatusBadge({ status }: { status: FeeComponentStatus }) {
  const isActive = status === 'ACTIVE'

  return (
    <span
      className={[
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium',
        isActive
          ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
          : 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
      ].join(' ')}
    >
      {isActive ? 'Active' : 'Inactive'}
    </span>
  )
}

export function FeeComponentsTable({
  items,
  query,
  totalItems,
  totalPages,
  onSearch,
  onCategoryChange,
  onStatusChange,
  onPageChange,
  onLimitChange,
  onSort,
  onReset,
  onView,
  onEdit,
  onDelete,
  onCreate,
  isLoading = false,
  isDeleting = false,
}: Props) {
  const canPrevious = query.page > 1
  const canNext = query.page < totalPages

  return (
    <section className="rounded-2xl border border-black/10 bg-white shadow-sm">
      <div className="flex flex-col gap-4 border-b border-black/10 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-3">
          <div className="relative w-full max-w-xl">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query.search}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Search by component name or code..."
              className="h-11 w-full rounded-xl border border-black/10 bg-white pl-10 pr-4 text-sm outline-none transition focus:border-blue-500"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onCreate}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-medium text-white transition hover:bg-blue-700 active:bg-blue-800"
        >
          <Plus className="h-4 w-4" />
          Add Component
        </button>
      </div>

      <div className="grid gap-3 border-b border-black/10 p-4 md:grid-cols-4">
        <select
          value={query.category}
          onChange={(e) =>
            onCategoryChange(e.target.value as FeeComponentTableQuery['category'])
          }
          className="h-11 rounded-xl border border-black/10 bg-white px-3 text-sm outline-none"
        >
          {feeComponentCategoryFilterOptions.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>

        <select
          value={query.status}
          onChange={(e) => onStatusChange(e.target.value as FeeComponentStatus | 'ALL')}
          className="h-11 rounded-xl border border-black/10 bg-white px-3 text-sm outline-none"
        >
          {feeComponentStatusOptions.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>

        <select
          value={String(query.limit)}
          onChange={(e) => onLimitChange(Number(e.target.value))}
          className="h-11 rounded-xl border border-black/10 bg-white px-3 text-sm outline-none"
        >
          {[10, 20, 50].map((limit) => (
            <option key={limit} value={limit}>
              {limit} per page
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={onReset}
          className="h-11 rounded-xl border border-black/10 px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Reset
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-black/10">
          <thead className="bg-slate-50/70">
            <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => onSort('name')}
                  className="inline-flex items-center gap-1"
                >
                  Component Name
                  {query.sortBy === 'name' ? (
                    query.sortOrder === 'asc' ? (
                      <ArrowUpAZ className="h-3.5 w-3.5" />
                    ) : (
                      <ArrowDownAZ className="h-3.5 w-3.5" />
                    )
                  ) : null}
                </button>
              </th>

              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => onSort('defaultAmount')}
                  className="inline-flex items-center gap-1"
                >
                  Default Amount
                  {query.sortBy === 'defaultAmount' ? (
                    query.sortOrder === 'asc' ? (
                      <ArrowUpAZ className="h-3.5 w-3.5" />
                    ) : (
                      <ArrowDownAZ className="h-3.5 w-3.5" />
                    )
                  ) : null}
                </button>
              </th>

              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-black/10">
            {isLoading ? (
              Array.from({ length: 8 }).map((_, index) => (
                <tr key={index}>
                  <td className="px-4 py-4" colSpan={4}>
                    <div className="h-6 w-full animate-pulse rounded-lg bg-slate-200/70" />
                  </td>
                </tr>
              ))
            ) : items.length > 0 ? (
              items.map((item) => (
                <tr key={item._id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-4">
                    <div className="space-y-1">
                      <p className="font-medium text-slate-900">{item.name}</p>
                      <p className="text-sm text-slate-500">
                        {item.description || item.code}
                      </p>
                    </div>
                  </td>

                  <td className="px-4 py-4 font-semibold text-slate-900">
                    {formatCurrency(item.defaultAmount)}
                  </td>

                  <td className="px-4 py-4">
                    <StatusBadge status={item.status} />
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onView(item._id)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-black/10 text-slate-600 transition hover:bg-slate-50"
                        aria-label="View component"
                      >
                        <Eye className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onEdit(item._id)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-black/10 text-blue-600 transition hover:bg-blue-50"
                        aria-label="Edit component"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(item._id)}
                        disabled={isDeleting}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-black/10 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                        aria-label="Delete component"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="px-4 py-12 text-center" colSpan={4}>
                  <div className="mx-auto max-w-sm space-y-3">
                    <p className="text-lg font-semibold text-slate-900">
                      No fee components found
                    </p>
                    <p className="text-sm text-slate-500">
                      Create your first fee component to start building fee structures.
                    </p>
                    <button
                      type="button"
                      onClick={onCreate}
                      className="inline-flex h-10 items-center justify-center rounded-xl bg-blue-600 px-4 text-sm font-medium text-white transition hover:bg-blue-700"
                    >
                      Add Component
                    </button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 border-t border-black/10 p-4 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
        <p>
          Showing <span className="font-medium">{items.length}</span> of{' '}
          <span className="font-medium">{totalItems}</span> results
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!canPrevious}
            onClick={() => onPageChange(query.page - 1)}
            className="h-9 rounded-lg border border-black/10 px-3 text-sm transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>

          <span className="inline-flex h-9 min-w-9 items-center justify-center rounded-lg bg-blue-600 px-3 text-sm font-medium text-white">
            {query.page}
          </span>

          <button
            type="button"
            disabled={!canNext}
            onClick={() => onPageChange(query.page + 1)}
            className="h-9 rounded-lg border border-black/10 px-3 text-sm transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </section>
  )
}