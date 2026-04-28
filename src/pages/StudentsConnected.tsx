import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import { Link } from "react-router-dom";
import DashboardLayout from "../components/layout/DashboardLayout";
import { listStudents, type StudentRecord } from "../services/schoolApi";

type SortKey =
  | "studentId"
  | "fullName"
  | "className"
  | "section"
  | "parentContact"
  | "feeStatus";
type SortOrder = "asc" | "desc";

const ITEMS_PER_PAGE = 10;

function SortButton({
  label,
  sortValue,
  sortKey,
  sortOrder,
  onSort,
}: {
  label: string;
  sortValue: SortKey;
  sortKey: SortKey;
  sortOrder: SortOrder;
  onSort: (key: SortKey) => void;
}) {
  const icon =
    sortKey !== sortValue ? (
      <span className="text-[#c0c4cc]">↕</span>
    ) : sortOrder === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5 text-[#2f66e0]" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-[#2f66e0]" />
    );

  return (
    <button
      type="button"
      onClick={() => onSort(sortValue)}
      className="inline-flex items-center gap-1 font-medium"
    >
      <span>{label}</span>
      {icon}
    </button>
  );
}

export default function StudentsConnected() {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [transportFilter, setTransportFilter] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("studentId");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadStudents = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await listStudents();
        setStudents(data);
      } catch (loadError: unknown) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load students from the backend.",
        );
      } finally {
        setIsLoading(false);
      }
    };

    void loadStudents();
  }, []);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortOrder("asc");
    }
    setCurrentPage(1);
  };

  const handleReset = () => {
    setSearchTerm("");
    setClassFilter("");
    setStatusFilter("");
    setTransportFilter("");
    setSortKey("studentId");
    setSortOrder("asc");
    setCurrentPage(1);
  };

  const classOptions = useMemo(() => {
    return [
      ...new Set(students.map((student) => student.className).filter(Boolean)),
    ];
  }, [students]);

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const matchesSearch = `${student.fullName} ${student.studentId}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

      const matchesClass = classFilter
        ? student.className === classFilter
        : true;
      const matchesStatus = statusFilter
        ? student.feeStatus === statusFilter
        : true;
      const matchesTransport = transportFilter
        ? student.transport === transportFilter
        : true;

      return matchesSearch && matchesClass && matchesStatus && matchesTransport;
    });
  }, [students, searchTerm, classFilter, statusFilter, transportFilter]);

  const sortedStudents = useMemo(() => {
    const sorted = [...filteredStudents].sort((left, right) => {
      const valueA = String(left[sortKey] || "").toLowerCase();
      const valueB = String(right[sortKey] || "").toLowerCase();

      if (valueA < valueB) return sortOrder === "asc" ? -1 : 1;
      if (valueA > valueB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [filteredStudents, sortKey, sortOrder]);

  const totalPages = Math.ceil(sortedStudents.length / ITEMS_PER_PAGE);

  const paginatedStudents = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return sortedStudents.slice(start, start + ITEMS_PER_PAGE);
  }, [sortedStudents, currentPage]);

  const startItem =
    sortedStudents.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const endItem = Math.min(currentPage * ITEMS_PER_PAGE, sortedStudents.length);

  return (
    <DashboardLayout
      title="Students"
      subtitle="Manage your school's student records"
    >
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
          <button className="inline-flex h-9 items-center justify-center rounded-md border border-[#e5e7eb] bg-white px-4 text-[11px] font-medium text-[#374151] shadow-sm">
            Export Data
          </button>

          <Link
            to="/students/add"
            className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-[#2f66e0] px-4 text-[11px] font-medium text-white shadow-sm"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Student
          </Link>
        </div>

        <div className="rounded-xl border border-[#e8e8ee] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <div className="border-b border-[#f0f1f4] p-4">
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9ca3af]" />
                <input
                  type="text"
                  placeholder="Search by name or ID..."
                  value={searchTerm}
                  onChange={(event) => {
                    setSearchTerm(event.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-10 w-full rounded-md border border-[#e5e7eb] bg-white pl-9 pr-3 text-[12px] text-[#111827] outline-none placeholder:text-[#9ca3af] focus:border-[#2f66e0]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4 xl:w-auto">
                <select
                  value={classFilter}
                  onChange={(event) => {
                    setClassFilter(event.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-10 min-w-[110px] rounded-md border border-[#e5e7eb] bg-white px-3 text-[12px] text-[#374151] outline-none focus:border-[#2f66e0]"
                >
                  <option value="">Class</option>
                  {classOptions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>

                <select
                  value={statusFilter}
                  onChange={(event) => {
                    setStatusFilter(event.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-10 min-w-[110px] rounded-md border border-[#e5e7eb] bg-white px-3 text-[12px] text-[#374151] outline-none focus:border-[#2f66e0]"
                >
                  <option value="">Fee Status</option>
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                </select>

                <select
                  value={transportFilter}
                  onChange={(event) => {
                    setTransportFilter(event.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-10 min-w-[110px] rounded-md border border-[#e5e7eb] bg-white px-3 text-[12px] text-[#374151] outline-none focus:border-[#2f66e0]"
                >
                  <option value="">Transport</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-[#e5e7eb] bg-[#fafafa] px-3 text-[12px] text-[#6b7280]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>
            </div>
          </div>

          {error && (
            <div className="border-b border-[#f0f1f4] bg-[#fff7ed] px-4 py-3 text-[12px] text-[#c2410c]">
              {error}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="min-w-full text-left">
              <thead>
                <tr className="border-b border-[#eef0f4] bg-[#fcfcfd] text-[11px] text-[#6b7280]">
                  <th className="px-4 py-3 font-medium">
                    <SortButton
                      label="Student ID"
                      sortValue="studentId"
                      sortKey={sortKey}
                      sortOrder={sortOrder}
                      onSort={handleSort}
                    />
                  </th>
                  <th className="px-4 py-3 font-medium">
                    <SortButton
                      label="Name"
                      sortValue="fullName"
                      sortKey={sortKey}
                      sortOrder={sortOrder}
                      onSort={handleSort}
                    />
                  </th>
                  <th className="px-4 py-3 font-medium">
                    <SortButton
                      label="Class"
                      sortValue="className"
                      sortKey={sortKey}
                      sortOrder={sortOrder}
                      onSort={handleSort}
                    />
                  </th>
                  <th className="px-4 py-3 font-medium">
                    <SortButton
                      label="Section"
                      sortValue="section"
                      sortKey={sortKey}
                      sortOrder={sortOrder}
                      onSort={handleSort}
                    />
                  </th>
                  <th className="px-4 py-3 font-medium">
                    <SortButton
                      label="Contact Number"
                      sortValue="parentContact"
                      sortKey={sortKey}
                      sortOrder={sortOrder}
                      onSort={handleSort}
                    />
                  </th>
                  <th className="px-4 py-3 font-medium">
                    <SortButton
                      label="Fee Status"
                      sortValue="feeStatus"
                      sortKey={sortKey}
                      sortOrder={sortOrder}
                      onSort={handleSort}
                    />
                  </th>
                  <th className="px-4 py-3 text-center font-medium">Actions</th>
                </tr>
              </thead>

              <tbody>
                {isLoading ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-10 text-center text-[12px] text-[#9ca3af]"
                    >
                      Loading students...
                    </td>
                  </tr>
                ) : paginatedStudents.length > 0 ? (
                  paginatedStudents.map((student) => {
                    const routeId = student._id || student.studentId;

                    return (
                      <tr
                        key={routeId}
                        className="border-b border-[#f3f4f6] text-[12px] text-[#111827] last:border-b-0 hover:bg-[#fcfcfd]"
                      >
                        <td className="px-4 py-3.5">{student.studentId}</td>
                        <td className="px-4 py-3.5 font-medium">
                          {student.fullName}
                        </td>
                        <td className="px-4 py-3.5">{student.className}</td>
                        <td className="px-4 py-3.5">
                          {student.section || "-"}
                        </td>
                        <td className="px-4 py-3.5">
                          {student.parentContact || "-"}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-medium ${
                              student.feeStatus === "Paid"
                                ? "bg-[#ecfdf3] text-[#16a34a]"
                                : "bg-[#fff1f2] text-[#ef4444]"
                            }`}
                          >
                            {student.feeStatus}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center justify-center gap-3">
                            <Link
                              to={`/students/view/${routeId}`}
                              className="text-[#3b82f6] transition hover:text-[#2563eb]"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </Link>

                            <Link
                              to={`/students/edit/${routeId}`}
                              className="text-[#6b7280] transition hover:text-[#111827]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Link>

                            <button
                              type="button"
                              disabled
                              title="Delete endpoint is not available in the backend yet."
                              className="text-[#ef4444]/50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-10 text-center text-[12px] text-[#9ca3af]"
                    >
                      No students found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 border-t border-[#f0f1f4] px-4 py-3 text-[11px] text-[#6b7280] sm:flex-row sm:items-center sm:justify-between">
            <p>
              Showing {startItem} to {endItem} of {sortedStudents.length}{" "}
              results
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                className="rounded-md border border-[#e5e7eb] bg-white px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>

              {Array.from(
                { length: totalPages || 1 },
                (_, index) => index + 1,
              ).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  className={`rounded-md px-3 py-1.5 ${
                    currentPage === page
                      ? "bg-[#2f66e0] text-white"
                      : "border border-[#e5e7eb] bg-white text-[#374151]"
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                disabled={currentPage === totalPages || totalPages === 0}
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                className="rounded-md border border-[#e5e7eb] bg-white px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
