import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, SlidersHorizontal } from 'lucide-react';



import DiscountTable from '../components/discounts/DiscountTable';

import type { IDiscount } from '../features/discount/models';
import { useDeleteDiscount, useDiscountFilters, useDiscountList } from '../features/discount/useDiscounts';
import type { DiscountType } from '../features/discount/enums';
import DashboardLayout from '../components/layout/DashboardLayout';
import { useCurrentSession } from '../features/discount/useStudentsAndClasses';
import { permissions } from '../features/auth/permissions';
import { useCan } from '../features/auth/useCan';
import { useClassOptions } from '../features/feeStructure/useClassOptions';
import { requestDeletionRemark } from '../utils/deletionRemark';


// ─── Pagination Controls ──────────────────────────────────────────
interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
}

function Pagination({ page, totalPages, total, limit, onPageChange }: PaginationProps) {
  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    
    <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
      <p className="text-sm text-gray-400">
        Showing {from}–{to} of {total} discounts
      </p>

      <div className="flex items-center gap-2">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Previous
        </button>

        {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className={`w-8 h-8 text-sm rounded-lg transition-colors ${
              p === page
                ? 'bg-blue-600 text-white font-semibold'
                : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {p}
          </button>
        ))}

        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Next
        </button>
      </div>
    </div>
  );
}

const ExtraButtons = () => {
    const navigate = useNavigate();
    const canApply = useCan(permissions.discounts.apply);

    if (!canApply) return null;

    return (
        <button
          onClick={() => navigate('/discounts/apply')}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
        >
          <Plus size={16} />
          Apply Discount
        </button>
    );
}

// ─── Main Page ────────────────────────────────────────────────────
export default function DiscountsPage() {
  const navigate = useNavigate();
  const canUpdate = useCan(permissions.discounts.update);
  const canDelete = useCan(permissions.discounts.delete);

  const { session } = useCurrentSession();
  const sessionId = session?._id ?? '';

  const [deletingId, setDeletingId] = useState<string | null>(null);

  const {
    filters,
    buildQuery,
    setSearch,
    setClassId,
    setDiscountType,
    setPage,
  } = useDiscountFilters(sessionId);
const { data:classOptions }= useClassOptions();
  const query = buildQuery();

  const { data, isLoading, isError,refetch } = useDiscountList(query);
  const deleteMutation = useDeleteDiscount(() => {
  refetch(); // ✅ delete hone ke baad list refresh
});

  // ─── Handlers ──────────────────────────────────────────────────
  function handleView(discount: IDiscount) {
    navigate(`/discounts/${discount._id}`);
  }

  function handleEdit(discount: IDiscount) {
    navigate(`/discounts/${discount._id}/edit`);
  }

  async function handleDelete(discount: IDiscount) {
    const confirmed = window.confirm(
      `Are you sure you want to remove "${discount.name}"?`
    );

    if (!confirmed) return;

    const deletionRemark = requestDeletionRemark(discount.name);
    if (!deletionRemark) return;

    setDeletingId(discount._id);

    try {
      await deleteMutation.mutateAsync(discount._id, deletionRemark);
    } finally {
      setDeletingId(null);
    }
  }

  // ─── Render ────────────────────────────────────────────────────
  return (
    <DashboardLayout title="Discounts & Remarks" subtitle="Manage fee discounts and scholarships" ExtraButtons={<ExtraButtons />}>
    <div className="p-6 space-y-6">

      {/* ── Filters Card ── */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <div className="flex items-center gap-2 mb-4">
          <SlidersHorizontal size={16} className="text-gray-400" />
          <h2 className="text-sm font-semibold text-gray-700">Filters</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500 font-medium">Search</label>
            <input
              type="text"
              placeholder="Student name or discount name"
              value={filters.search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Class filter — text input for now, swap with Select component */}
          <div className="flex flex-col gap-1">
  <label className="text-xs text-gray-500 font-medium">Class</label>
  <select
    value={filters.classId}
    onChange={(e) => {
      setClassId(e.target.value);
      setPage(1); // reset to page 1 on filter change
    }}
    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
  >
    <option value="">All Classes</option>
    {classOptions?.map((option) => (
      <option key={option._id} value={option._id}>
        {option.name}
      </option>
    ))}
  </select>
</div>


          {/* Discount Type */}
          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500 font-medium">Discount Type</label>
            <select
              value={filters.discountType}
              onChange={(e) =>
                setDiscountType(e.target.value as DiscountType | '')
              }
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Types</option>
              <option value="PERCENTAGE">Percentage</option>
              <option value="FLAT">Fixed Amount</option>
            </select>
          </div>
        </div>
      </div>

      {/* ── Table Card ── */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">

        {/* Loading state */}
        {isLoading && (
          <div className="p-8 space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex gap-4 animate-pulse">
                <div className="h-4 bg-gray-100 rounded w-1/4" />
                <div className="h-4 bg-gray-100 rounded w-1/6" />
                <div className="h-4 bg-gray-100 rounded w-1/6" />
                <div className="h-4 bg-gray-100 rounded w-1/6" />
                <div className="h-4 bg-gray-100 rounded w-1/6" />
              </div>
            ))}
          </div>
        )}

        {/* Error state */}
        {isError && !isLoading && (
          <div className="flex flex-col items-center justify-center py-16 text-red-400">
            <p className="font-medium">Failed to load discounts</p>
            <p className="text-sm mt-1 text-gray-400">Please try refreshing the page</p>
          </div>
        )}

        {/* Table */}
        {!isLoading && !isError && data && (
          <>
            <DiscountTable
              discounts={data.items}
              onView={handleView}
              onEdit={handleEdit}
              onDelete={handleDelete}
              isDeleting={deleteMutation.isPending}
              deletingId={deletingId}
              canUpdate={canUpdate}
              canDelete={canDelete}
            />

            <Pagination
              page={filters.page}
              totalPages={data.meta.totalPages}
              total={data.meta.total}
              limit={filters.limit}
              onPageChange={setPage}
            />
          </>
        )}
      </div>
    </div>
    </DashboardLayout>
  );
}
