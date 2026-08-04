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
  onLimitChange: (limit: number) => void;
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

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

export function FeeStructuresTable({
  items,
  query,
  totalItems,
  totalPages,
  onPageChange,
  onLimitChange,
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
  const safeTotalPages = Math.max(totalPages || 1, 1);
  const currentPage = Math.min(Math.max(query.page, 1), safeTotalPages);
  const windowSize = 5;

  let startPage = Math.max(1, currentPage - Math.floor(windowSize / 2));
  let endPage = startPage + windowSize - 1;

  if (endPage > safeTotalPages) {
    endPage = safeTotalPages;
    startPage = Math.max(1, endPage - windowSize + 1);
  }

  const pageNumbers = Array.from(
    { length: endPage - startPage + 1 },
    (_, index) => startPage + index,
  );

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
        <div className="flex items-center gap-3">
          <p>
            Showing{" "}
            <span className="font-medium">
              {(currentPage - 1) * query.limit + (items.length ? 1 : 0)}
            </span>{" "}
            to{" "}
            <span className="font-medium">
              {(currentPage - 1) * query.limit + items.length}
            </span>{" "}
            of <span className="font-medium">{totalItems}</span> results
          </p>

          <div className="flex items-center gap-1.5">
            <label className="text-[12px] text-slate-600" htmlFor="fee-structures-page-size">
              Rows:
            </label>
            <select
              id="fee-structures-page-size"
              value={query.limit}
              onChange={(event) => onLimitChange(Number(event.target.value))}
              disabled={isDeleting}
              className="h-8 rounded-lg border border-black/10 bg-white px-2 text-[12px] text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {PAGE_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={currentPage <= 1 || isDeleting}
            onClick={() => onPageChange(1)}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-black/10 bg-white px-3 text-[12px] font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            title="First page"
          >
            «
          </button>

          <button
            type="button"
            disabled={currentPage <= 1 || isDeleting}
            onClick={() => onPageChange(currentPage - 1)}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-black/10 bg-white px-4 text-[12px] font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>

          {startPage > 1 && (
            <span className="inline-flex h-9 w-9 items-center justify-center text-[12px] text-slate-400">
              …
            </span>
          )}

          {pageNumbers.map((pageNumber) => (
            <button
              key={pageNumber}
              type="button"
              disabled={isDeleting}
              onClick={() => onPageChange(pageNumber)}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg text-[12px] font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                pageNumber === currentPage
                  ? "bg-blue-600 text-white"
                  : "border border-black/10 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {pageNumber}
            </button>
          ))}

          {endPage < safeTotalPages && (
            <span className="inline-flex h-9 w-9 items-center justify-center text-[12px] text-slate-400">
              …
            </span>
          )}

          <button
            type="button"
            disabled={currentPage >= safeTotalPages || isDeleting}
            onClick={() => onPageChange(currentPage + 1)}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-black/10 bg-white px-4 text-[12px] font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>

          <button
            type="button"
            disabled={currentPage >= safeTotalPages || isDeleting}
            onClick={() => onPageChange(safeTotalPages)}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-black/10 bg-white px-3 text-[12px] font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            title="Last page"
          >
            »
          </button>
        </div>
      </div>
    </section>
  );
}
