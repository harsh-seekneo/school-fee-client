// src/components/academicSessions/AcademicYearSetupModal.tsx
import React, { useState, useEffect, useCallback } from "react";
import {
  X,
  Plus,
  Pencil,
  CheckCircle2,
  Circle,
  Loader2,
  CalendarDays,
  AlertCircle,
} from "lucide-react";
import {
  academicSessionApi,
  type AcademicSession,
} from "../../features/academicSessions/academicSessionApi";

// ─── Types ─────────────────────────────────────────────────────────────────

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSessionsChanged?: () => void; // call this so parent re-fetches sessions
}

type ViewMode = "list" | "add" | "edit";

interface FormState {
  name: string;
  isCurrent: boolean;
}

const EMPTY_FORM: FormState = {
  name: "",
  isCurrent: false,
};

// ─── Sub-component: Session Item ────────────────────────────────────────────

const SessionItem = ({
  session,
  onEdit,
  onSetCurrent,
  isSettingCurrent,
}: {
  session: AcademicSession;
  onEdit: (s: AcademicSession) => void;
  onSetCurrent: (s: AcademicSession) => void;
  isSettingCurrent: string | null;
}) => {
  const loading = isSettingCurrent === session._id;

  return (
    <div className="flex items-center gap-3 px-4 py-3 rounded-xl border border-gray-100 hover:border-gray-200 bg-white hover:bg-gray-50/50 transition-all group">
      {/* Current indicator */}
      <button
        onClick={() => !session.isCurrent && onSetCurrent(session)}
        disabled={session.isCurrent || loading}
        className={`flex-shrink-0 transition-colors ${
          session.isCurrent
            ? "text-blue-600 cursor-default"
            : "text-gray-300 hover:text-blue-400 cursor-pointer"
        }`}
        title={session.isCurrent ? "Active session" : "Set as active"}
        aria-label={session.isCurrent ? "Active session" : "Set as active"}
      >
        {loading ? (
          <Loader2 size={18} className="animate-spin text-blue-400" />
        ) : session.isCurrent ? (
          <CheckCircle2 size={18} />
        ) : (
          <Circle size={18} />
        )}
      </button>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-900 truncate">
            {session.name}
          </span>
          {session.isCurrent && (
            <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full flex-shrink-0">
              Active
            </span>
          )}
        </div>
      </div>

      {/* Edit button */}
      <button
        onClick={() => onEdit(session)}
        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all"
        aria-label="Edit session"
      >
        <Pencil size={14} />
      </button>
    </div>
  );
};

// ─── Sub-component: Form ────────────────────────────────────────────────────

const SessionForm = ({
  form,
  onChange,
  onSubmit,
  onCancel,
  isSubmitting,
  error,
  mode,
}: {
  form: FormState;
  onChange: (f: FormState) => void;
  onSubmit: () => void;
  onCancel: () => void;
  isSubmitting: boolean;
  error: string | null;
  mode: "add" | "edit";
}) => {
  const set = (key: keyof FormState, value: string | boolean) =>
    onChange({ ...form, [key]: value });

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1.5">
          Session Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 placeholder:text-gray-400"
          placeholder="e.g. 2025-26"
          value={form.name}
          onChange={(e) => set("name", e.target.value)}
          autoFocus
        />
      </div>

      {mode === "add" && (
        <label className="flex items-center gap-2.5 cursor-pointer select-none">
          <div
            className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${
              form.isCurrent
                ? "bg-blue-600 border-blue-600"
                : "bg-white border-gray-300 hover:border-gray-400"
            }`}
            onClick={() => set("isCurrent", !form.isCurrent)}
          >
            {form.isCurrent && (
              <svg className="w-2.5 h-2.5 text-white" viewBox="0 0 10 8" fill="none">
                <path
                  d="M1 4l2.5 2.5L9 1"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </div>
          <span className="text-sm text-gray-700">Set as active session</span>
        </label>
      )}

      {error && (
        <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">
          <AlertCircle size={14} className="flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex items-center gap-2 pt-1">
        <button
          onClick={onSubmit}
          disabled={isSubmitting || !form.name.trim()}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isSubmitting && <Loader2 size={14} className="animate-spin" />}
          {mode === "add" ? "Create Session" : "Save Changes"}
        </button>
        <button
          onClick={onCancel}
          className="px-4 py-2.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

// ─── Main Modal ─────────────────────────────────────────────────────────────

export const AcademicYearSetupModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onSessionsChanged,
}) => {
  const [sessions, setSessions] = useState<AcademicSession[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [editTarget, setEditTarget] = useState<AcademicSession | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [settingCurrentId, setSettingCurrentId] = useState<string | null>(null);

  // ── Fetch sessions ────────────────────────────────────────────────────────
  const fetchSessions = useCallback(async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const data = await academicSessionApi.list();
      // Sort: current first, then by name desc
      setSessions(
        [...data].sort((a, b) => {
          if (a.isCurrent && !b.isCurrent) return -1;
          if (!a.isCurrent && b.isCurrent) return 1;
          return b.name.localeCompare(a.name);
        })
      );
    } catch {
      setFetchError("Failed to load academic sessions.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      fetchSessions();
      setViewMode("list");
      setEditTarget(null);
      setForm(EMPTY_FORM);
      setFormError(null);
    }
  }, [isOpen, fetchSessions]);

  // ── Handle ESC key ────────────────────────────────────────────────────────
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (viewMode !== "list") {
          setViewMode("list");
        } else {
          onClose();
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, viewMode, onClose]);

  // ── Open add form ─────────────────────────────────────────────────────────
  const openAddForm = () => {
    setEditTarget(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setViewMode("add");
  };

  // ── Open edit form ────────────────────────────────────────────────────────
  const openEditForm = (session: AcademicSession) => {
  setEditTarget(session);
  setForm({
    name: session.name,
    isCurrent: session.isCurrent,
  });
  setFormError(null);
  setViewMode("edit");
};

  // ── Submit form ───────────────────────────────────────────────────────────
  const handleSubmit = async () => {
  if (!form.name.trim()) {
    setFormError("Session name is required.");
    return;
  }

  setIsSubmitting(true);
  setFormError(null);

  try {
    const payload = {
      name: form.name.trim(),
      ...(viewMode === "add" ? { isCurrent: form.isCurrent } : {}),
    };

    if (viewMode === "add") {
      await academicSessionApi.create(payload);
    } else if (editTarget) {
      await academicSessionApi.update(editTarget._id, payload);
    }

    await fetchSessions();
    onSessionsChanged?.();
    setViewMode("list");
  } catch (err: any) {
    const msg =
      err?.response?.data?.message || "Something went wrong. Please try again.";
    setFormError(msg);
  } finally {
    setIsSubmitting(false);
  }
};

  // ── Set current session ───────────────────────────────────────────────────
  const handleSetCurrent = async (session: AcademicSession) => {
    setSettingCurrentId(session._id);
    try {
      await academicSessionApi.setAsCurrent(session._id);
      await fetchSessions();
      onSessionsChanged?.();
    } catch {
      // silently fail — could show toast here
    } finally {
      setSettingCurrentId(null);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
        onClick={() => (viewMode !== "list" ? setViewMode("list") : onClose())}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="w-full max-w-md bg-white rounded-2xl shadow-2xl pointer-events-auto overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                <CalendarDays size={16} className="text-blue-600" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-gray-900">
                  {viewMode === "list"
                    ? "Academic Year Setup"
                    : viewMode === "add"
                    ? "New Academic Session"
                    : "Edit Academic Session"}
                </h2>
                <p className="text-xs text-gray-400">
                  {viewMode === "list"
                    ? `${sessions.length} session${sessions.length !== 1 ? "s" : ""} configured`
                    : "Fill in the details below"}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>

          {/* Body */}
          <div className="px-5 py-4">
            {viewMode === "list" ? (
              <div className="space-y-3">
                {/* Loading */}
                {isLoading && (
                  <div className="flex items-center justify-center py-10">
                    <Loader2 size={22} className="animate-spin text-blue-400" />
                  </div>
                )}

                {/* Error */}
                {!isLoading && fetchError && (
                  <div className="text-center py-8">
                    <p className="text-sm text-gray-500 mb-2">{fetchError}</p>
                    <button
                      onClick={fetchSessions}
                      className="text-sm text-blue-600 hover:underline"
                    >
                      Retry
                    </button>
                  </div>
                )}

                {/* Empty */}
                {!isLoading && !fetchError && sessions.length === 0 && (
                  <div className="text-center py-8">
                    <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
                      <CalendarDays size={20} className="text-gray-400" />
                    </div>
                    <p className="text-sm font-medium text-gray-700 mb-1">
                      No academic sessions
                    </p>
                    <p className="text-xs text-gray-400">
                      Create your first session to get started.
                    </p>
                  </div>
                )}

                {/* Session list */}
                {!isLoading &&
                  !fetchError &&
                  sessions.map((s) => (
                    <SessionItem
                      key={s._id}
                      session={s}
                      onEdit={openEditForm}
                      onSetCurrent={handleSetCurrent}
                      isSettingCurrent={settingCurrentId}
                    />
                  ))}
              </div>
            ) : (
              <SessionForm
                form={form}
                onChange={setForm}
                onSubmit={handleSubmit}
                onCancel={() => setViewMode("list")}
                isSubmitting={isSubmitting}
                error={formError}
                mode={viewMode as "add" | "edit"}
              />
            )}
          </div>

          {/* Footer — only on list view */}
          {viewMode === "list" && !isLoading && !fetchError && (
            <div className="px-5 pb-4">
              <button
                onClick={openAddForm}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-blue-600 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors border border-blue-100"
              >
                <Plus size={15} />
                Add New Session
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};