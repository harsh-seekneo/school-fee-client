import React, { useState, useCallback, useRef, useEffect } from "react";
import {
  ChevronRight,
  ChevronDown,
  Search,
  Plus,
  Calendar,
  Pencil,
  Trash2,
  ChevronLeft,
  MoreHorizontal,
} from "lucide-react";

import { useClasses } from "../features/classes/useClasses";
import { AddClassModal } from "../components/classes/AddClassModal";
import { AddSectionModal } from "../components/classes/AddSectionModal";
import {
  classApi,
  type ClassItem,
  type Section,
} from "../features/classes/classApi";
import { ConfirmDeleteModal } from "../components/classes/ConfirmDeleteModal";
import DashboardLayout from "../components/layout/DashboardLayout";
import { AcademicYearSetupModal } from "../components/academicSessions/AcademicYearSetupModal";
import { useAcademicSessions } from "../features/academicSessions/useAcademicSessions";

// ─── Types ────────────────────────────────────────────────────────────────────


// ─── Hook: useAcademicSessions ────────────────────────────────────────────────

// function useAcademicSessions() {
//   const [sessions, setSessions] = useState<AcademicSession[]>([]);
//   const [activeSessionId, setActiveSessionId] = useState<string | undefined>(
//     undefined,
//   );
//   const [isLoading, setIsLoading] = useState(false);

//   useEffect(() => {
//     const fetch = async () => {
//       setIsLoading(true);
//       try {
//         const res = await axiosInstance.get("/academic-sessions", {
//           params: { limit: 100 },
//         });
//         const data: AcademicSession[] = res.data.data || [];
//         setSessions(data);

//         console.log("Fetched sessions:", data); // Debug log

//         // auto-select the active session
//         const active = data.find((s) => s.isCurrent === true);
//         if (active) setActiveSessionId(active._id);
//         else if (data.length > 0) setActiveSessionId(data[0]._id);
//       } catch {
//         // silently fail — sessions are optional for display
//       } finally {
//         setIsLoading(false);
//       }
//     };
//     fetch();
//   }, []);

//   return { sessions, activeSessionId, setActiveSessionId, isLoading };
// }

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const SkeletonRow = () => (
  <tr className="border-b border-gray-100">
    <td className="px-4 py-3">
      <div className="flex items-center gap-3">
        <div className="w-5 h-5 rounded bg-gray-100 animate-pulse" />
        <div className="h-3.5 w-28 rounded bg-gray-100 animate-pulse" />
      </div>
    </td>
    <td className="px-4 py-3">
      <div className="h-3.5 w-20 rounded bg-gray-100 animate-pulse" />
    </td>
    <td className="px-4 py-3">
      <div className="h-5 w-14 rounded-full bg-gray-100 animate-pulse" />
    </td>
    <td className="px-4 py-3" />
  </tr>
);

// ─── Section Row ──────────────────────────────────────────────────────────────

const SectionRow = ({
  section,
  classItem,
  onEditSection,
  onDeleteSection,
}: {
  section: Section;
  classItem: ClassItem;
  onEditSection: (cls: ClassItem, sec: Section) => void;
  onDeleteSection: (cls: ClassItem, sec: Section) => void;
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <tr className="border-b border-gray-100 bg-gray-50/50 hover:bg-gray-50 transition-colors">
      <td className="px-4 py-2.5">
        <div className="flex items-center gap-2 pl-10">
          <ChevronRight size={13} className="text-gray-400 flex-shrink-0" />
          <span className="text-sm text-gray-700">{section.name}</span>
        </div>
      </td>
      <td className="px-4 py-2.5" />
      <td className="px-4 py-2.5">
        <span
          className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full ${
            section.isActive
              ? "bg-green-50 text-green-700"
              : "bg-gray-100 text-gray-500"
          }`}
        >
          {section.isActive ? "Active" : "Inactive"}
        </span>
      </td>
      <td className="px-4 py-2.5">
        <div className="flex justify-end relative">
          <button
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Section options"
          >
            <MoreHorizontal size={16} />
          </button>
          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setMenuOpen(false)}
              />
              <div className="absolute right-0 top-8 z-20 bg-white border border-gray-100 rounded-xl shadow-lg py-1 w-44">
                <button
                  className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 transition-colors"
                  onClick={() => {
                    setMenuOpen(false);
                    onEditSection(classItem, section);
                  }}
                >
                  <Pencil size={14} className="text-gray-400" /> Edit Division
                </button>
                <button
                  className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                  onClick={() => {
                    setMenuOpen(false);
                    onDeleteSection(classItem, section);
                  }}
                >
                  <Trash2 size={14} /> Delete Division
                </button>
              </div>
            </>
          )}
        </div>
      </td>
    </tr>
  );
};

// ─── Class Row ────────────────────────────────────────────────────────────────

const ClassRow = ({
  classItem,
  onEditClass,
  onAddSection,
  onEditSection,
  onDeleteSection,
}: {
  classItem: ClassItem;
  onEditClass: (cls: ClassItem) => void;
  onAddSection: (cls: ClassItem) => void;
  onEditSection: (cls: ClassItem, sec: Section) => void;
  onDeleteSection: (cls: ClassItem, sec: Section) => void;
}) => {
  const [expanded, setExpanded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const hasSections = classItem.sections.length > 0;

  return (
    <>
      <tr className="border-b border-gray-100 hover:bg-gray-50/60 transition-colors">
        <td className="px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => hasSections && setExpanded((v) => !v)}
              disabled={!hasSections}
              className={`w-5 h-5 flex items-center justify-center rounded transition-colors ${
                hasSections
                  ? "text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                  : "text-gray-200 cursor-default"
              }`}
              aria-label={expanded ? "Collapse" : "Expand"}
            >
              {hasSections ? (
                expanded ? (
                  <ChevronDown size={14} />
                ) : (
                  <ChevronRight size={14} />
                )
              ) : (
                <ChevronRight size={14} />
              )}
            </button>
            <span className="text-sm font-medium text-gray-900">
              {classItem.name}
            </span>
            {hasSections && (
              <span className="text-xs text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">
                {classItem.sections.length} div
              </span>
            )}
          </div>
        </td>
        <td className="px-4 py-3">
          <span className="text-sm text-gray-500">
            {classItem.academicSessionId?.name || "—"}
          </span>
        </td>
        <td className="px-4 py-3">
          <span
            className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full ${
              classItem.isActive
                ? "bg-green-50 text-green-700"
                : "bg-gray-100 text-gray-500"
            }`}
          >
            {classItem.isActive ? "Active" : "Inactive"}
          </span>
        </td>
        <td className="px-4 py-3">
          <div className="flex justify-end relative">
            <button
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Class options"
            >
              <MoreHorizontal size={16} />
            </button>
            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setMenuOpen(false)}
                />
                <div className="absolute right-0 top-8 z-20 bg-white border border-gray-100 rounded-xl shadow-lg py-1 w-44">
                  <button
                    className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 transition-colors"
                    onClick={() => {
                      setMenuOpen(false);
                      onEditClass(classItem);
                    }}
                  >
                    <Pencil size={14} className="text-gray-400" /> Edit Class
                  </button>
                  <button
                    className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 transition-colors"
                    onClick={() => {
                      setMenuOpen(false);
                      onAddSection(classItem);
                    }}
                  >
                    <Plus size={14} className="text-gray-400" /> Add Division
                  </button>
                </div>
              </>
            )}
          </div>
        </td>
      </tr>

      {expanded &&
        hasSections &&
        classItem.sections.map((sec) => (
          <SectionRow
            key={sec._id}
            section={sec}
            classItem={classItem}
            onEditSection={onEditSection}
            onDeleteSection={onDeleteSection}
          />
        ))}
    </>
  );
};

const ExtraButtons = ({
  addNewClass,
  openAcademicYearSetup, // ← add
}: {
  addNewClass: () => void;
  addDivision: () => void;
  openAcademicYearSetup: () => void; // ← add
}) => (
  <div className="flex items-center gap-2 flex-wrap">
    <button
      className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
      onClick={openAcademicYearSetup} // ← was no-op before
    >
      <Calendar size={15} className="text-gray-400" />
      Academic Year Setup
    </button>
    <button
      className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
      onClick={addNewClass}
    >
      <Plus size={15} /> Add New Class
    </button>
  </div>
);

// ─── Main Page ────────────────────────────────────────────────────────────────

const ClassManagement: React.FC = () => {
  const [search, setSearch] = useState("");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [academicYearSetupOpen, setAcademicYearSetupOpen] = useState(false);

  // ── Academic Sessions (fetched internally) ───────────────────────────────
  const { sessions, activeSessionId, setActiveSessionId } =
    useAcademicSessions();

  console.log("Active Session ID:", activeSessionId); // Debug log

  // ── Modal state ──────────────────────────────────────────────────────────
  const [addClassOpen, setAddClassOpen] = useState(false);
  const [editClassTarget, setEditClassTarget] = useState<ClassItem | null>(
    null,
  );

  const [addSectionOpen, setAddSectionOpen] = useState(false);
  const [sectionTargetClass, setSectionTargetClass] =
    useState<ClassItem | null>(null);
  const [editSectionTarget, setEditSectionTarget] = useState<Section | null>(
    null,
  );

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{
    classId: string;
    sectionId: string;
    label: string;
  } | null>(null);

  // ── Classes data ─────────────────────────────────────────────────────────
  const { classes, meta, isLoading, error, refetch, setParams, params } =
    useClasses({
      page: 1,
      limit: 10,
      sortBy: "displayOrder",
      sortOrder: "asc",
      ...(activeSessionId ? { academicSessionId: activeSessionId } : {}),
    });

  // Re-fetch when active session changes
  useEffect(() => {
    if (activeSessionId) {
      setParams({ academicSessionId: activeSessionId, page: 1 });
    }
  }, [activeSessionId]);

  // ── Search debounce ──────────────────────────────────────────────────────
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearch(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setParams({ search: val || undefined, page: 1 });
    }, 400);
  };

  // ── Pagination ───────────────────────────────────────────────────────────
  const totalPages = meta?.totalPages || 1;
  const currentPage = params.page || 1;

  const goToPage = (p: number) => {
    if (p < 1 || p > totalPages) return;
    setParams({ page: p });
  };

  const getPages = (): (number | "...")[] => {
    if (totalPages <= 5)
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages: (number | "...")[] = [1];
    if (currentPage > 3) pages.push("...");
    for (
      let i = Math.max(2, currentPage - 1);
      i <= Math.min(totalPages - 1, currentPage + 1);
      i++
    ) {
      pages.push(i);
    }
    if (currentPage < totalPages - 2) pages.push("...");
    pages.push(totalPages);
    return pages;
  };

  // ── Handlers ─────────────────────────────────────────────────────────────
  const handleEditClass = useCallback((cls: ClassItem) => {
    setEditClassTarget(cls);
    setAddClassOpen(true);
  }, []);

  const handleAddSection = useCallback((cls: ClassItem) => {
    setSectionTargetClass(cls);
    setEditSectionTarget(null);
    setAddSectionOpen(true);
  }, []);

  const handleEditSection = useCallback((cls: ClassItem, sec: Section) => {
    setSectionTargetClass(cls);
    setEditSectionTarget(sec);
    setAddSectionOpen(true);
  }, []);

  const handleDeleteSection = useCallback((cls: ClassItem, sec: Section) => {
    setDeleteTarget({
      classId: cls._id,
      sectionId: sec._id,
      label: `${cls.name} — ${sec.name}`,
    });
    setDeleteOpen(true);
  }, []);

  const confirmDelete = useCallback(async (deletionRemark: string) => {
    if (!deleteTarget) return;
    await classApi.deleteSection(deleteTarget.classId, deleteTarget.sectionId, deletionRemark);
    refetch();
  }, [deleteTarget, refetch]);

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <DashboardLayout
      title="Class Management"
      subtitle="Manage classes, divisions, sections, and academic year master data"
      ExtraButtons={
       <ExtraButtons
  addNewClass={() => {
    setEditClassTarget(null);
    setAddClassOpen(true);
  }}
  addDivision={() => {
    setSectionTargetClass(null);
    setEditSectionTarget(null);
    setAddSectionOpen(true);
  }}
  openAcademicYearSetup={() => setAcademicYearSetupOpen(true)} // ← add this
/>
      }
    >
      <div className="p-6 space-y-6">

        {/* ── Table Card ── */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {/* Search + Session Filter */}
          <div className="px-4 py-3 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative max-w-xs w-full">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              />
              <input
                type="text"
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-400 bg-gray-50"
                placeholder="Search by class name..."
                value={search}
                onChange={handleSearch}
              />
            </div>

            {/* Session dropdown filter */}
            {sessions.length > 0 && (
              <select
                className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
                value={activeSessionId || ""}
                onChange={(e) => setActiveSessionId(e.target.value)}
              >
                {sessions.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/70">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Class Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Academic Session
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Status
                  </th>
                  <th className="px-4 py-3 w-12" />
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <SkeletonRow key={i} />
                  ))
                ) : error ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-16 text-center">
                      <p className="text-sm text-gray-500 mb-3">
                        Failed to load classes.
                      </p>
                      <button
                        onClick={refetch}
                        className="text-sm text-blue-600 hover:underline"
                      >
                        Try again
                      </button>
                    </td>
                  </tr>
                ) : classes.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-16 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                          <Calendar size={22} className="text-gray-400" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">
                            No classes found
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {search
                              ? `No results for "${search}"`
                              : "Add your first class to get started."}
                          </p>
                        </div>
                        {!search && (
                          <button
                            onClick={() => {
                              setEditClassTarget(null);
                              setAddClassOpen(true);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            <Plus size={14} /> Add New Class
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  classes.map((cls) => (
                    <ClassRow
                      key={cls._id}
                      classItem={cls}
                      onEditClass={handleEditClass}
                      onAddSection={handleAddSection}
                      onEditSection={handleEditSection}
                      onDeleteSection={handleDeleteSection}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {!isLoading && !error && meta && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
              <span className="text-sm text-gray-500">
                Showing {classes.length} of {meta.total} results
              </span>
              {totalPages > 1 && (
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft size={15} />
                  </button>

                  {getPages().map((p, i) =>
                    p === "..." ? (
                      <span
                        key={`e${i}`}
                        className="w-8 h-8 flex items-center justify-center text-gray-400 text-sm"
                      >
                        ...
                      </span>
                    ) : (
                      <button
                        key={p}
                        onClick={() => goToPage(p as number)}
                        className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                          currentPage === p
                            ? "bg-blue-600 text-white border border-blue-600"
                            : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                        }`}
                      >
                        {p}
                      </button>
                    ),
                  )}

                  <button
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight size={15} />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Modals ── */}
        <AddClassModal
          isOpen={addClassOpen}
          onClose={() => {
            setAddClassOpen(false);
            setEditClassTarget(null);
          }}
          onSuccess={refetch}
          editClass={editClassTarget}
          academicSessions={sessions}
          defaultSessionId={activeSessionId}
        />

        <AddSectionModal
          isOpen={addSectionOpen}
          onClose={() => {
            setAddSectionOpen(false);
            setSectionTargetClass(null);
            setEditSectionTarget(null);
          }}
          onSuccess={refetch}
          classId={sectionTargetClass?._id || ""}
          className={sectionTargetClass?.name || ""}
          editSection={editSectionTarget}
        />

        <ConfirmDeleteModal
          isOpen={deleteOpen}
          onClose={() => {
            setDeleteOpen(false);
            setDeleteTarget(null);
          }}
          onConfirm={confirmDelete}
          title="Delete Division"
          description={`Are you sure you want to delete "${deleteTarget?.label}"? This action cannot be undone.`}
        />
      </div>
      <AcademicYearSetupModal
  isOpen={academicYearSetupOpen}
  onClose={() => setAcademicYearSetupOpen(false)}
  onSessionsChanged={() => {
    // Re-fetch sessions in the parent so the dropdown updates
    // The useAcademicSessions hook is internal, so trigger via a key or lift state
    // Simplest: call setParams to re-trigger useClasses
    if (activeSessionId) setParams({ academicSessionId: activeSessionId, page: 1 });
  }}
/>
    </DashboardLayout>
  );
};

export default ClassManagement;
