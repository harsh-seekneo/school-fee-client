import { Loader2, Pencil, Trash2 } from "lucide-react";
import type {
  FeeStructureListItem,
  FeeStructureListQuery,
} from "../../features/feeStructure/feeStructure.types";

type Props = {
  items: FeeStructureListItem[];
  query: FeeStructureListQuery;
  totalItems: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onSort: (sortBy: FeeStructureListQuery["sortBy"]) => void;
  // onView: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void | Promise<void>;
  onCreate: () => void;
  isLoading?: boolean;
  isDeleting?: boolean;
  deletingId?: string | null;
  canCreate?: boolean;
  canUpdate?: boolean;
  canDelete?: boolean;
};

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function FeeStructuresTable({
  items,
  query,
  totalItems,
  totalPages,
  onPageChange,
  onSort,
  // onView,
  onEdit,
  onDelete,
  onCreate,
  isLoading = false,
  isDeleting = false,
  deletingId = null,
  canCreate = false,
  canUpdate = false,
  canDelete = false,
}: Props) {
  const canPrevious = query.page > 1;
  const canNext = query.page < totalPages;

  return (
    <section className="relative overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm">
      {isDeleting && (
        <div className="border-b border-blue-100 bg-blue-50 px-4 py-3">
          <div className="mb-2 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-medium text-blue-700">
              <Loader2 className="h-4 w-4 animate-spin" />
              Deleting fee structure...
            </div>
            <span className="text-xs text-blue-600">
              Updating student fee assignments
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-blue-100">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-blue-600" />
          </div>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-black/10">
          <thead className="bg-slate-50/70">
            <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => onSort("name")}
                  className="inline-flex items-center gap-1"
                >
                  Class
                </button>
              </th>
              <th className="px-4 py-3">Components Included</th>
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => onSort("totalAmount")}
                  className="inline-flex items-center gap-1"
                >
                  Total Amount
                </button>
              </th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-black/10 ">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, index) => (
                <tr key={index}>
                  <td className="px-4 py-4" colSpan={4}>
                    <div className="h-6 w-full animate-pulse rounded-lg bg-slate-200/70 " />
                  </td>
                </tr>
              ))
            ) : items.length > 0 ? (
              items.map((item) => {
                const allComponents = item.components || []; // ✅ direct use
                const displayComponents = allComponents.slice(0, 3);
                const remainingCount = Math.max(0, allComponents.length - 3);
                const isCurrentlyDeleting = isDeleting && deletingId === item._id;

                return (
                  <tr
                    key={item._id}
                    className={[
                      "hover:bg-slate-50/70",
                      isCurrentlyDeleting ? "bg-blue-50/60" : "",
                    ].join(" ")}
                  >
                    <td className="px-4 py-4">
                      <div className="space-y-1">
                        <p className="font-medium text-slate-900 ">
                          {item?.classId?.name || "N/A"}
                        </p>
                        <p className="text-sm text-slate-500 ">
                          {item?.academicSessionId?.name}
                        </p>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        {displayComponents.map((component) => (
                          <span
                            key={component._id || component.feeComponentId}
                            className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 ring-1 ring-blue-200"
                          >
                            {component.componentName}
                          </span>
                        ))}

                        {remainingCount > 0 ? (
                          <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200">
                            +{remainingCount} more
                          </span>
                        ) : null}
                      </div>
                    </td>

                    <td className="px-4 py-4 text-lg font-semibold text-slate-900 ">
                      {formatCurrency(item.totalAmount)}
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex justify-end gap-2">
                        {/* <button
                          type="button"
                          onClick={() => onView(item._id)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-black/10 text-slate-600 transition hover:bg-slate-50"
                          aria-label="View fee structure"
                        >
                          <Eye className="h-4 w-4" />
                        </button> */}

                        {canUpdate && (
                          <button
                            type="button"
                            onClick={() => onEdit(item._id)}
                            disabled={isDeleting}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-black/10 text-blue-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                            aria-label="Edit fee structure"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                        )}

                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => onDelete(item._id)}
                            disabled={isDeleting}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-black/10 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                            aria-label="Delete fee structure"
                          >
                            {isCurrentlyDeleting ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td className="px-4 py-12 text-center" colSpan={4}>
                  <div className="mx-auto max-w-sm space-y-3">
                    <p className="text-lg font-semibold text-slate-900 ">
                      No fee structures found
                    </p>
                    <p className="text-sm text-slate-500 ">
                      Create your first fee structure for a class.
                    </p>
                    {canCreate && (
                      <button
                        type="button"
                        onClick={onCreate}
                        className="inline-flex h-10 items-center justify-center rounded-xl bg-blue-600 px-4 text-sm font-medium text-white transition hover:bg-blue-700"
                      >
                        Create Fee Structure
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 border-t border-black/10 p-4 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between ">
        <p>
          Showing <span className="font-medium">{items.length}</span> of{" "}
          <span className="font-medium">{totalItems}</span> results
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!canPrevious || isDeleting}
            onClick={() => onPageChange(query.page - 1)}
            className="h-9 rounded-lg border border-black/10 px-3 text-sm disabled:cursor-not-allowed disabled:opacity-50 "
          >
            Previous
          </button>

          <span className="inline-flex h-9 min-w-9 items-center justify-center rounded-lg bg-blue-600 px-3 text-sm font-medium text-white">
            {query.page}
          </span>

          <button
            type="button"
            disabled={!canNext || isDeleting}
            onClick={() => onPageChange(query.page + 1)}
            className="h-9 rounded-lg border border-black/10 px-3 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
