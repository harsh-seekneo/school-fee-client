import { useEffect, useMemo, useState } from "react";
import { Eye, Save } from "lucide-react";
import type {
  UseFormRegister,
  UseFormWatch,
  UseFormGetValues,
  UseFormSetValue,
} from "react-hook-form";
import { useStudentOptions } from "../../features/feeStructure/useStudentOptions";
import type { FeeComponentOption } from "../../features/feeStructure/feeComponent.types";
import type { ClassOption } from "../../features/feeStructure/useClassOptions";
import type {
  FeeStructureBuilderFormValues,
  FeeStructureFormComponentSelection,
  SavedStudentSelectionPayload,
  StudentSelectionPayload,
} from "../../features/feeStructure/feeStructure.types";
import { useNavigate } from "react-router-dom";
import { useAdmissionYears } from "../../features/feeStructure/useAdmissionYears";

type FormApi = {
  register: UseFormRegister<FeeStructureBuilderFormValues>;
  watch: UseFormWatch<FeeStructureBuilderFormValues>;
  getValues: UseFormGetValues<FeeStructureBuilderFormValues>;
  setValue: UseFormSetValue<FeeStructureBuilderFormValues>;
};



type Props = {
  feeComponentOptions: FeeComponentOption[];
  classOptions: ClassOption[];
  form: FormApi;
  onToggleComponent: (
    sectionIndex: number,
    component: FeeStructureFormComponentSelection,
  ) => void;
  onRemoveComponent: (sectionIndex: number, componentId: string) => void;
  totalFee: number;
  onSave: (selection: StudentSelectionPayload) => void;
  isSaving?: boolean;
  onBack?: () => void;
  compPage: number;
  compTotalPages: number;
  compTotal: number;
  compPageSize: number;
  compLoading: boolean;
  onCompPageChange: (page: number) => void;
  initialSelectedStudentIds?: string[];
  initialStudentSelection?: SavedStudentSelectionPayload | null;
};

type ApplicabilityType = "CLASS" | "STUDENT";

type SectionComponent = {
  feeComponentId: string;
  componentName: string;
  amount: number;
  isOptional: boolean;
};

type Section = {
  name: string;
  components: SectionComponent[];
};

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

type StudentSelectorProps = {
  classOptions: ClassOption[];
  selectedStudentIds: string[];
  setSelectedStudentIds: React.Dispatch<React.SetStateAction<string[]>>;
  selectionMode: "IDS" | "FILTER";
  setSelectionMode: React.Dispatch<React.SetStateAction<"IDS" | "FILTER">>;
  excludedStudentIds: string[];
  setExcludedStudentIds: React.Dispatch<React.SetStateAction<string[]>>;
  onSelectionCountChange: (count: number) => void;
  onFilterPayloadChange: (filters: {
    search: string;
    classId: string;
    transport: string;
    gender: string;
    batch: string;
    admissionYear: string;
  }) => void;
  initialFilters?: {
    search?: string;
    classId?: string;
    transport?: string;
    gender?: string;
    batch?: string;
    admissionYear?: string;
  };
};

const TRANSPORT_OPTIONS = [
  { label: "T1", value: "T1" },
  { label: "T2", value: "T2" },
  { label: "T3", value: "T3" },
  { label: "T4", value: "T4" },
  { label: "T5", value: "T5" },
];

const GENDER_OPTIONS = [
  { label: "Boys", value: "MALE" },
  { label: "Girls", value: "FEMALE" },
];

const getStudentId = (student: string | { _id: string }) =>
  typeof student === "string" ? student : student._id;

function StudentSelector({
  classOptions,
  selectedStudentIds,
  setSelectedStudentIds,
  selectionMode,
  setSelectionMode,
  excludedStudentIds,
  setExcludedStudentIds,
  onSelectionCountChange,
  onFilterPayloadChange,
  initialFilters,
}: StudentSelectorProps) {
  const navigator = useNavigate();
  const [search, setSearch] = useState("");
  const [classId, setClassId] = useState("");
  const [transport, setTransport] = useState("");
  const [gender, setGender] = useState("");
  const [batch, setBatch] = useState("");
  const [page, setPage] = useState(1);
  const [admissionYear, setAdmissionYear] = useState('')
  const pageSize = 10;

  const handleFilterChange = (setter: (v: string) => void) => (v: string) => {
    setter(v);
    setPage(1);
  };

  const { years: admissionYearOptions } = useAdmissionYears()

  useEffect(() => {
    if (!initialFilters) return;

    setSearch(initialFilters.search ?? "");
    setClassId(initialFilters.classId ?? "");
    setTransport(initialFilters.transport ?? "");
    setGender(initialFilters.gender ?? "");
    setBatch(initialFilters.batch ?? "");
    setAdmissionYear(initialFilters.admissionYear ?? "");
    setPage(1);
  }, [
    initialFilters?.search,
    initialFilters?.classId,
    initialFilters?.transport,
    initialFilters?.gender,
    initialFilters?.batch,
    initialFilters?.admissionYear,
  ]);

  const prioritizedIds = useMemo(() => {
    return selectedStudentIds.join(",");
  }, [selectedStudentIds]);

  const { data, isLoading } = useStudentOptions({
    enabled: true,
    search,
    classId,
    transport,
    gender,
    admissionYear,
    batch,
    page,
    limit: pageSize,
    prioritizedIds,
  });

  const students = data?.students ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;

  const currentFilters = useMemo(
    () => ({ search, classId, transport, gender, batch, admissionYear }),
    [search, classId, transport, gender, batch, admissionYear],
  );

  useEffect(() => {
    onFilterPayloadChange(currentFilters);
  }, [currentFilters, onFilterPayloadChange]);

  const isStudentChecked = (studentId: string) => {
    if (selectionMode === "FILTER") {
      return !excludedStudentIds.includes(studentId);
    }
    return selectedStudentIds.includes(studentId);
  };

  const allOnPageSelected =
    students.length > 0 && students.every((s) => isStudentChecked(s.value));

  const someOnPageSelected = students.some((s) => isStudentChecked(s.value));

  const activeFilterCount = [transport, gender, batch, classId, search, admissionYear]
    .filter((value) => value && value.trim() !== "")
    .length;

  const effectiveSelectedCount =
    selectionMode === "FILTER"
      ? Math.max(total - excludedStudentIds.length, 0)
      : selectedStudentIds.length;

  useEffect(() => {
    onSelectionCountChange(effectiveSelectedCount);
  }, [effectiveSelectedCount, onSelectionCountChange]);

  const clearAllSelection = () => {
    setSelectionMode("IDS");
    setSelectedStudentIds([]);
    setExcludedStudentIds([]);
  };

  const selectAllMatching = () => {
    setSelectionMode("FILTER");
    setSelectedStudentIds([]);
    setExcludedStudentIds([]);
  };

  const handleToggleAllOnPage = () => {
    if (selectionMode === "FILTER") {
      if (allOnPageSelected) {
        const idsToAdd = students
          .map((s) => s.value)
          .filter((id) => !excludedStudentIds.includes(id));
        setExcludedStudentIds((prev) => [...new Set([...prev, ...idsToAdd])]);
      } else {
        const pageIds = new Set(students.map((s) => s.value));
        setExcludedStudentIds((prev) => prev.filter((id) => !pageIds.has(id)));
      }
      return;
    }

    if (allOnPageSelected) {
      const pageIds = new Set(students.map((s) => s.value));
      setSelectedStudentIds((prev) => prev.filter((id) => !pageIds.has(id)));
    } else {
      const idsToAdd = students.map((s) => s.value);
      setSelectedStudentIds((prev) => [...new Set([...prev, ...idsToAdd])]);
    }
  };

  const handleToggleStudent = (studentId: string) => {
    if (selectionMode === "FILTER") {
      setExcludedStudentIds((prev) => {
        if (prev.includes(studentId)) {
          return prev.filter((id) => id !== studentId);
        }
        return [...prev, studentId];
      });
      return;
    }

    setSelectedStudentIds((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId],
    );
  };

  const showSelectAllBanner =
    selectionMode === "IDS" && allOnPageSelected && total > students.length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-800">
          Select Students
        </h2>
        {effectiveSelectedCount > 0 && (
          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
            {effectiveSelectedCount} selected
          </span>
        )}
      </div>

      {selectionMode === "FILTER" && effectiveSelectedCount > 0 && (
        <div className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50 px-4 py-3">
          <div>
            <p className="text-sm font-medium text-blue-800">
              All {effectiveSelectedCount} matching students are selected
            </p>
            <p className="text-xs text-blue-700">
              Selection is applied across all pages for the current filters.
            </p>
          </div>
          <button
            type="button"
            onClick={clearAllSelection}
            className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-medium text-blue-700 transition hover:bg-blue-100"
          >
            Clear selection
          </button>
        </div>
      )}

      {showSelectAllBanner && (
        <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <div>
            <p className="text-sm font-medium text-amber-800">
              All {students.length} students on this page are selected
            </p>
            <p className="text-xs text-amber-700">
              Select all {total} students matching the current filters.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={selectAllMatching}
              className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700"
            >
              Select all {total}
            </button>
            <button
              type="button"
              onClick={clearAllSelection}
              className="rounded-lg border border-amber-200 bg-white px-3 py-1.5 text-xs font-medium text-amber-700 transition hover:bg-amber-100"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <div className="flex-1">
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <circle cx="11" cy="11" r="8" strokeWidth="2" />
              <path
                d="M21 21l-4.35-4.35"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Student Name or ID..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
            />
          </div>
        </div>

        <div className="w-40">
          <div className="relative">
            <select
              value={classId}
              onChange={(e) => handleFilterChange(setClassId)(e.target.value)}
              className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-8 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
            >
              <option value="">All Classes</option>
              {classOptions.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
            <svg
              className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M6 9l6 6 6-6"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>

      <div className="flex gap-4">
        <div className="w-44 shrink-0">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-700">Filters</p>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setClassId("");
                    setTransport("");
                    setGender("");
                    setAdmissionYear('') 
                    setBatch("");
                    setPage(1);
                    clearAllSelection();
                  }}
                  className="text-xs text-blue-600 hover:underline"
                >
                  Clear all
                </button>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-500">
                  Transport
                </label>
                <div className="relative">
                  <select
                    value={transport}
                    onChange={(e) =>
                      handleFilterChange(setTransport)(e.target.value)
                    }
                    className="h-9 w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-7 text-sm text-slate-700 outline-none focus:border-blue-500"
                  >
                    <option value="">All</option>
                    {TRANSPORT_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <svg
                    className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M6 9l6 6 6-6"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-500">
                  Gender
                </label>
                <div className="relative">
                  <select
                    value={gender}
                    onChange={(e) =>
                      handleFilterChange(setGender)(e.target.value)
                    }
                    className="h-9 w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-7 text-sm text-slate-700 outline-none focus:border-blue-500"
                  >
                    <option value="">All</option>
                    {GENDER_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <svg
                    className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M6 9l6 6 6-6"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div>
  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-500">
    Admission Year
  </label>
  <div className="relative">
    <select
      value={admissionYear}
      onChange={(e) => handleFilterChange(setAdmissionYear)(e.target.value)}
      className="h-9 w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-7 text-sm text-slate-700 outline-none focus:border-blue-500"
    >
      <option value="">All Years</option>
      {admissionYearOptions.map((year) => (
        <option key={year} value={String(year)}>
          {year}
        </option>
      ))}
    </select>
    <svg
      className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path d="M6 9l6 6 6-6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </div>
</div>
          </div>
        </div>

        <div className="flex-1 overflow-hidden rounded-xl border border-slate-200 bg-white">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <div className="flex flex-col items-center gap-2">
                <svg
                  className="h-5 w-5 animate-spin text-blue-500"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                <span className="text-xs text-slate-400">Loading students...</span>
              </div>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={allOnPageSelected}
                      ref={(el) => {
                        if (el) el.indeterminate = !allOnPageSelected && someOnPageSelected;
                      }}
                      onChange={handleToggleAllOnPage}
                      className="h-4 w-4 rounded border-slate-300 accent-blue-600"
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Student Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Class
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Total Fees
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((student) => {
                  const isChecked = isStudentChecked(student.value);

                  return (
                    <tr
                      key={student.value}
                      className={[
                        "transition",
                        isChecked ? "bg-blue-50" : "hover:bg-slate-50",
                      ].join(" ")}
                    >
                      <td className="px-4 py-3.5">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleStudent(student.value)}
                          className="h-4 w-4 rounded border-slate-300 accent-blue-600"
                        />
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-800">{student.label}</p>
                        {student.code && (
                          <p className="text-xs text-slate-400">{student.code}</p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">
                        {student.className ?? "—"}
                      </td>
                      <td className="px-4 py-3.5 text-right font-medium text-slate-700">
                        {student.totalFees != null
                          ? formatCurrency(student.totalFees)
                          : "—"}
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => navigator(`/students/${student.value}`)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {students.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-14 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <svg
                          className="h-8 w-8 text-slate-300"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.5"
                            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                        </svg>
                        <p className="text-sm text-slate-400">No students found</p>
                        {activeFilterCount > 0 && (
                          <p className="text-xs text-slate-400">
                            Try clearing some filters
                          </p>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}

          {!isLoading && total > 0 && (
            <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3">
              <p className="text-xs text-slate-500">
                Showing <span className="font-medium text-slate-700">{(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)}</span> of <span className="font-medium text-slate-700">{total}</span> students
              </p>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                {(() => {
                  const delta = 2;
                  const range: number[] = [];
                  for (
                    let i = Math.max(1, page - delta);
                    i <= Math.min(totalPages, page + delta);
                    i++
                  ) {
                    range.push(i);
                  }

                  return range.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPage(p)}
                      className={[
                        "h-7 w-7 rounded-lg text-xs font-medium transition",
                        page === p
                          ? "bg-blue-600 text-white"
                          : "border border-slate-200 text-slate-600 hover:bg-slate-50",
                      ].join(" ")}
                    >
                      {p}
                    </button>
                  ));
                })()}

                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function FeeStructureBuilder({
  feeComponentOptions,
  classOptions,
  form,
  onToggleComponent,
  onRemoveComponent,
  totalFee,
  onSave,
  isSaving = false,
  onBack,
  compPage,
  compTotalPages,
  compTotal,
  compPageSize,
  compLoading,
  onCompPageChange,
  initialSelectedStudentIds = [],
  initialStudentSelection = null,
}: Props) {
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [selectionMode, setSelectionMode] = useState<"IDS" | "FILTER">("IDS");
  const [excludedStudentIds, setExcludedStudentIds] = useState<string[]>([]);
  const [selectedStudentCount, setSelectedStudentCount] = useState(0);
  const [studentFilters, setStudentFilters] = useState({
    search: "",
    classId: "",
    transport: "",
    gender: "",
    batch: "",
    admissionYear: '',
  });

  const applicabilityType = form.watch("applicabilityType") as ApplicabilityType;
  const sections = form.watch("sections") as Section[];
  const initialSelectionKey = useMemo(
    () => JSON.stringify(initialStudentSelection ?? null),
    [initialStudentSelection],
  );

  const SECTION_INDEX = 0;
  const currentComponents = sections[SECTION_INDEX]?.components ?? [];

  useEffect(() => {
    if (applicabilityType !== "STUDENT") return;
    if (initialStudentSelection?.mode === "FILTER") {
      const excludedIds = (initialStudentSelection.excludedStudentIds ?? []).map(getStudentId);

      setSelectionMode("FILTER");
      setExcludedStudentIds(excludedIds);
      setSelectedStudentIds([]);
      setSelectedStudentCount(
        initialStudentSelection.selectedCount ?? Math.max(initialSelectedStudentIds.length - excludedIds.length, 0),
      );
      setStudentFilters({
        search: initialStudentSelection.filters?.search ?? "",
        classId: initialStudentSelection.filters?.classId ?? "",
        transport: initialStudentSelection.filters?.transport ?? "",
        gender: initialStudentSelection.filters?.gender ?? "",
        batch: initialStudentSelection.filters?.batch ?? "",
        admissionYear: initialStudentSelection.filters?.admissionYear ?? "",
      });
      return;
    }

    setSelectionMode("IDS");
    setExcludedStudentIds([]);
    setSelectedStudentIds(initialSelectedStudentIds);
    setSelectedStudentCount(initialSelectedStudentIds.length);
  }, [applicabilityType, initialSelectedStudentIds.join(","), initialSelectionKey]);

  // useEffect(() => {
  //   if (selectionMode === "IDS") {
  //     form.setValue("studentIds", selectedStudentIds);
  //   } else {
  //     form.setValue("studentIds", []);
  //   }
  // }, [selectionMode, selectedStudentIds, form]);

  const displayTotalFee = useMemo(() => {
    if (currentComponents.length > 0) {
      return currentComponents.reduce((sum, comp) => {
        return sum + (Number(comp.amount) || 0);
      }, 0);
    }

    return totalFee || 0;
  }, [currentComponents, totalFee]);

  const isComponentSelected = (componentId: string) =>
    currentComponents.some((c) => c.feeComponentId === componentId);

  const canSave = (() => {
    if (currentComponents.length === 0) return false;
    if (applicabilityType === "CLASS") return true;
    if (applicabilityType === "STUDENT") return selectedStudentCount > 0;
    return false;
  })();

  const handleSave = () => {
    if (applicabilityType === "CLASS") {
      onSave({
        mode: "IDS",
        studentIds: [],
      });
      return;
    }

    if (selectionMode === "FILTER") {
      onSave({
        mode: "FILTER",
        filters: studentFilters,
        excludedStudentIds,
        selectedCount: selectedStudentCount,
      });
      return;
    }

    onSave({
      mode: "IDS",
      studentIds: selectedStudentIds,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-800">
            Assign To
          </h2>
          <div className="space-y-3">
            <label
              className={[
                "flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition",
                applicabilityType === "CLASS"
                  ? "border-blue-500 bg-blue-50"
                  : "border-slate-200 bg-white hover:bg-slate-50",
              ].join(" ")}
            >
              <input
                type="radio"
                value="CLASS"
                {...form.register("applicabilityType")}
                className="mt-0.5 accent-blue-600"
              />
              <div>
                <p className="font-medium text-slate-800">Entire Class</p>
                <p className="text-sm text-slate-500">
                  Assign this fee structure to all students in the class
                </p>
              </div>
            </label>

            <label
              className={[
                "flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition",
                applicabilityType === "STUDENT"
                  ? "border-blue-500 bg-blue-50"
                  : "border-slate-200 bg-white hover:bg-slate-50",
              ].join(" ")}
            >
              <input
                type="radio"
                value="STUDENT"
                {...form.register("applicabilityType")}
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

        {applicabilityType === "CLASS" && (
          <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-base font-semibold text-slate-800">
              Basic Information
            </h2>
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-700">
                Class <span className="text-red-500">*</span>
              </label>
              <div className="relative w-full max-w-sm">
                <select
                  {...form.register("classId")}
                  className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white px-4 pr-9 text-sm outline-none focus:border-blue-500"
                >
                  <option value="">Select Class</option>
                  {classOptions.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.name}
                    </option>
                  ))}
                </select>
                <svg
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M6 9l6 6 6-6"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
          </div>
        )}

        {applicabilityType === "STUDENT" && (
          <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <StudentSelector
              classOptions={classOptions}
              selectedStudentIds={selectedStudentIds}
              setSelectedStudentIds={setSelectedStudentIds}
              selectionMode={selectionMode}
              setSelectionMode={setSelectionMode}
              excludedStudentIds={excludedStudentIds}
              setExcludedStudentIds={setExcludedStudentIds}
              onSelectionCountChange={setSelectedStudentCount}
              onFilterPayloadChange={setStudentFilters}
              initialFilters={
                initialStudentSelection?.mode === "FILTER"
                  ? initialStudentSelection.filters
                  : undefined
              }
            />
          </div>
        )}

        <div className="flex gap-6">
          <div className="flex-1 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-base font-semibold text-slate-800">
              Available Components
            </h2>

            <div className="space-y-3">
              {compLoading ? (
                <div className="flex items-center justify-center py-10">
                  <svg
                    className="h-5 w-5 animate-spin text-blue-500"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                </div>
              ) : feeComponentOptions.length > 0 ? (
                feeComponentOptions.map((component) => {
                  const selected = isComponentSelected(component._id);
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
                            feeComponentId: component._id,
                            componentName: component.name,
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
                          {component.category && (
                            <p className="text-xs text-slate-400">
                              {component.category}
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-slate-800">
                            {formatCurrency(component.defaultAmount)}
                          </p>
                          <p className="text-xs text-slate-400">
                            {component.frequency ?? "Yearly"}
                          </p>
                        </div>
                      </div>
                    </label>
                  );
                })
              ) : (
                <p className="text-sm text-slate-400">No components available</p>
              )}
            </div>

            {!compLoading && compTotal > 0 && (
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <p className="text-xs text-slate-500">
                  Showing <span className="font-medium text-slate-700">{(compPage - 1) * compPageSize + 1}–{Math.min(compPage * compPageSize, compTotal)}</span> of <span className="font-medium text-slate-700">{compTotal}</span> components
                </p>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onCompPageChange(compPage - 1)}
                    disabled={compPage === 1}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  {(() => {
                    const delta = 2;
                    const range: number[] = [];
                    for (
                      let i = Math.max(1, compPage - delta);
                      i <= Math.min(compTotalPages, compPage + delta);
                      i++
                    ) {
                      range.push(i);
                    }
                    return range.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => onCompPageChange(p)}
                        className={[
                          "h-7 w-7 rounded-lg text-xs font-medium transition",
                          compPage === p
                            ? "bg-blue-600 text-white"
                            : "border border-slate-200 text-slate-600 hover:bg-slate-50",
                        ].join(" ")}
                      >
                        {p}
                      </button>
                    ));
                  })()}

                  <button
                    type="button"
                    onClick={() => onCompPageChange(compPage + 1)}
                    disabled={compPage >= compTotalPages}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="w-72 shrink-0">
            <div className="sticky top-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-base font-semibold text-slate-800">
                Selected Components
              </h2>

              {currentComponents.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-400">
                  No components selected
                </p>
              ) : (
                <div className="mb-4 space-y-2">
                  {currentComponents.map((item) => (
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
                      >
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            d="M6 18L18 6M6 6l12 12"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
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
                    {formatCurrency(displayTotalFee)}
                  </p>
                </div>

                {applicabilityType === "STUDENT" && selectedStudentCount === 0 && (
                  <p className="mb-3 text-xs text-amber-600">
                    Please select at least one student to save
                  </p>
                )}

                {applicabilityType === "STUDENT" && selectedStudentCount > 0 && (
                  <p className="mb-3 text-xs text-slate-500">
                    {selectedStudentCount} student{selectedStudentCount > 1 ? "s" : ""} selected
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving || !canSave}
                  className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {isSaving ? "Saving..." : "Save Fee Structure"}
                </button>

                {onBack && (
                  <button
                    type="button"
                    onClick={onBack}
                    className="mt-2 flex h-10 w-full items-center justify-center rounded-xl border border-slate-200 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                  >
                    Back
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
