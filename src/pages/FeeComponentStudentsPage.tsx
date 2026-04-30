import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Search } from "lucide-react";
import { useFeeComponentDetail } from "../features/feeStructure/useFeeComponents";
import { getFeeComponentStudents } from "../features/feeStructure/feeComponent.api";
import type {
  FeeComponentStudentListItem,
  FeeComponentStudentListResponse,
} from "../features/feeStructure/feeComponent.types";
import DashboardLayout from "../components/layout/DashboardLayout";
import { fetchStudentClassOptions } from "../features/students/student.api";
import type { StudentClassOption } from "../features/students/student.types";

type FeeStatusFilter = "ALL" | "PAID" | "PENDING" | "PARTIAL" | "OVERDUE";

export default function FeeComponentStudentsPage() {
  const navigate = useNavigate();
  const { componentId } = useParams<{ componentId: string }>();

  const { data: componentData, loading: componentLoading } = useFeeComponentDetail(componentId)

  const [classOptions, setClassOptions] = useState<StudentClassOption[]>([]);
  const [search, setSearch] = useState("");
  const [classId, setClassId] = useState("ALL");
  const [feeStatus, setFeeStatus] = useState<FeeStatusFilter>("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [data, setData] = useState<FeeComponentStudentListResponse | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const totalPages = data?.meta.totalPages ?? 1;
  const totalItems = data?.meta.totalItems ?? 0;

  useEffect(() => {
    fetchStudentClassOptions()
      .then((options) => setClassOptions(options))
      .catch(() => setClassOptions([]));
  }, []);

  useEffect(() => {
    if (!componentId) return;

    let active = true;
    setLoading(true);
    setError(null);

    getFeeComponentStudents(componentId, {
      search,
      classId: classId === "ALL" ? undefined : classId,
      feeStatus,
      page,
      limit: pageSize,
    })
      .then((res) => {
        if (!active) return;
        setData(res);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load students",
        );
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [componentId, search, classId, feeStatus, page, pageSize]);

  const students = useMemo(() => data?.items ?? [], [data]);

  const resetFilters = () => {
    setSearch("");
    setClassId("ALL");
    setFeeStatus("ALL");
    setPage(1);
    setPageSize(10);
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

 if (!componentId) {
  return (
    <DashboardLayout title="Fee Component Students" subtitle="...">
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 shadow-sm">
        Invalid fee component.
      </div>
    </DashboardLayout>
  )
}

if (componentLoading) {
  return (
    <DashboardLayout title="Fee Component Students" subtitle="...">
      <div className="h-10 w-64 animate-pulse rounded-lg bg-slate-200/70" />
    </DashboardLayout>
  )
}

if (!componentData) {
  return (
    <DashboardLayout title="Fee Component Students" subtitle="...">
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 shadow-sm">
        Fee component not found.
      </div>
    </DashboardLayout>
  )
}

  return (
    <DashboardLayout
      title="Fee Component Students"
      subtitle="View students associated with this fee component"
    >
      <div className="space-y-6">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <button
            type="button"
            onClick={() => navigate("/fee-components")}
            className="font-medium text-slate-700 transition hover:text-blue-600"
          >
            ← Back to Fee Components
          </button>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white shadow-sm">
          <div className="border-b border-black/10 px-6 py-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div>
                <h1 className="text-2xl font-semibold text-slate-900">
                  {componentData.name}
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  {componentData.description}
                </p>
              </div>

              <div className="text-right">
                <p className="text-sm text-slate-500">Default Amount</p>
                <p className="text-2xl font-semibold text-slate-900">
                  {formatCurrency(componentData.defaultAmount)}
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-3 border-b border-black/10 px-6 py-4 md:grid-cols-4">
            <div className="relative md:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by name, ID, or contact..."
                className="h-11 w-full rounded-xl border border-black/10 bg-white pl-10 pr-4 text-sm outline-none transition focus:border-blue-500"
              />
            </div>

            <select
              value={classId}
              onChange={(e) => {
                setClassId(e.target.value);
                setPage(1);
              }}
              className="h-11 rounded-xl border border-black/10 bg-white px-3 text-sm outline-none"
            >
              <option value="ALL">All Classes</option>
              {classOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <select
              value={feeStatus}
              onChange={(e) => {
                setFeeStatus(e.target.value as FeeStatusFilter);
                setPage(1);
              }}
              className="h-11 rounded-xl border border-black/10 bg-white px-3 text-sm outline-none"
            >
              <option value="ALL">All Fee Status</option>
              <option value="PAID">Paid</option>
              <option value="PENDING">Pending</option>
              <option value="PARTIAL">Partial</option>
              <option value="OVERDUE">Overdue</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-black/10">
              <thead className="bg-slate-50/70">
                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-6 py-3">Student ID</th>
                  <th className="px-6 py-3">Name</th>
                  <th className="px-6 py-3">Class</th>
                  <th className="px-6 py-3">Section</th>
                  <th className="px-6 py-3">Contact</th>
                  <th className="px-6 py-3">Total Fees</th>
                  <th className="px-6 py-3">Fee Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-black/10">
                {loading ? (
                  Array.from({ length: pageSize }).map((_, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4" colSpan={8}>
                        <div className="h-6 w-full animate-pulse rounded-lg bg-slate-200/70" />
                      </td>
                    </tr>
                  ))
                ) : error ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-6 py-12 text-center text-sm text-red-600"
                    >
                      {error}
                    </td>
                  </tr>
                ) : students.length > 0 ? (
                  students.map((student: FeeComponentStudentListItem) => (
                    <tr
                      key={student.studentMongoId}
                      className="hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-4 text-sm font-medium text-slate-900">
                        {student.studentId}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700">
                        {student.fullName}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700">
                        {student.className}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700">
                        {student.section}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700">
                        {student.contactNumber}
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-slate-900">
                        {formatCurrency(student.totalFees)}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={[
                            "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
                            student.feeStatus === "PAID"
                              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                              : student.feeStatus === "PENDING"
                                ? "bg-rose-50 text-rose-700 ring-1 ring-rose-200"
                                : student.feeStatus === "PARTIAL"
                                  ? "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                                  : "bg-red-50 text-red-700 ring-1 ring-red-200",
                          ].join(" ")}
                        >
                          {student.feeStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/students/${student.studentMongoId}`)
                          }
                          className="rounded-lg border border-black/10 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center">
                      <div className="space-y-2">
                        <p className="text-lg font-semibold text-slate-900">
                          No students found
                        </p>
                        <p className="text-sm text-slate-500">
                          Try changing the filters or add students to this fee
                          component.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 border-t border-black/10 px-6 py-4 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
            <p>
              Showing <span className="font-medium">{students.length}</span> of{" "}
              <span className="font-medium">{totalItems}</span> results
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                className="h-9 rounded-lg border border-black/10 px-3 text-sm disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>

              <span className="inline-flex h-9 min-w-9 items-center justify-center rounded-lg bg-blue-600 px-3 text-sm font-medium text-white">
                {page}
              </span>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((prev) => prev + 1)}
                className="h-9 rounded-lg border border-black/10 px-3 text-sm disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>

              <button
                type="button"
                onClick={resetFilters}
                className="h-9 rounded-lg border border-black/10 px-3 text-sm"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
