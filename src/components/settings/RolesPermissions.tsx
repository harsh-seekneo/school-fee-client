// ============================================================
// 🔐 ROLES & PERMISSIONS TAB
// ============================================================

import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";
import ToggleSwitch from "./ToggleSwitch";
import {
  getPermissions,
  updatePermissions,
} from "../../features/settings/settings.api";
import type {
  RoleAccess,
  RolePermission,
} from "../../features/settings/settings.types";
import { permissions as authPermissions } from "../../features/auth/permissions";
import { useCan } from "../../features/auth/useCan";

// --------------------------
// Module rows config
// --------------------------
interface ModuleRow {
  key: keyof RoleAccess;
  label: string;
}

const MODULE_ROWS: ModuleRow[] = [
  { key: "feeStructure", label: "Fee Structure" },
  { key: "studentManagement", label: "Student Management" },
  { key: "feeCollection", label: "Fee Collection" },
  { key: "reports", label: "Reports" },
];

// --------------------------
// Default permissions
// matching seed defaults
// --------------------------
const DEFAULT_PERMISSIONS: RolePermission[] = [
  {
    role: "ADMIN",
    access: {
      feeStructure: "full",
      studentManagement: "full",
      feeCollection: "full",
      reports: "full",
    },
  },
  {
    role: "ACCOUNTANT",
    access: {
      feeStructure: "none",
      studentManagement: "full",
      feeCollection: "full",
      reports: "view",
    },
  },
  {
    role: "STAFF",
    access: {
      feeStructure: "none",
      studentManagement: "view",
      feeCollection: "none",

      reports: "view",
    },
  },
];

// --------------------------
// Helper: access level → toggle on/off
// --------------------------
const isEnabled = (value: string): boolean => value !== "none";

// --------------------------
// Helper: toggle access value
// For feeStructure / studentManagement / feeCollection:
//   none ↔ full
// For reports:
//   none → view → full → none (cycle) — but toggle just does none ↔ view
// --------------------------
const toggleAccess = (
  moduleKey: keyof RoleAccess,
  currentValue: string,
  checked: boolean,
): string => {
  if (moduleKey === "reports") {
    // Keep existing 'view'/'full' level when toggling on;
    // if it was 'none' and we turn on → 'view' (matches Figma "View Only")
    if (!checked) return "none";
    return currentValue === "none" ? "view" : currentValue;
  }
  return checked ? "full" : "none";
};

// --------------------------
// Component
// --------------------------
const RolesPermissions: React.FC = () => {
  const canUpdatePermissions = useCan(authPermissions.permissions.update);
  const [permissions, setPermissions] =
    useState<RolePermission[]>(DEFAULT_PERMISSIONS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  // --------------------------
  // Toast helper
  // --------------------------
  const showToast = (
    message: string,
    type: "success" | "error" = "success",
  ) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    let cancelled = false; // cleanup flag — memory leak prevent karo

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getPermissions();
        if (!cancelled && data && data.length > 0) {
          setPermissions(data);
        }
      } catch {
        if (!cancelled) {
          setError("Failed to load permissions. Showing defaults.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      cancelled = true; // cleanup on unmount
    };
  }, []);

  // --------------------------
  // Toggle a single permission
  // --------------------------
  const handleToggle = (
    role: "ADMIN" | "ACCOUNTANT" | "STAFF",
    moduleKey: keyof RoleAccess,
    checked: boolean,
  ) => {

    setPermissions((prev) =>
      prev.map((p) => {
        if (p.role !== role) return p;
        const newValue = toggleAccess(moduleKey, p.access[moduleKey], checked);
        return {
          ...p,
          access: {
            ...p.access,
            [moduleKey]: newValue,
          },
        };
      }),
    );
  };

  // --------------------------
  // Save permissions
  // --------------------------
  const handleSave = async () => {
    setSaving(true);
    try {
      await updatePermissions(permissions);
      showToast("Permissions saved successfully");
    } catch {
      showToast("Failed to save permissions. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  // --------------------------
  // Get permission for a role+module
  // --------------------------
  const getAccess = (
    role: "ADMIN" | "ACCOUNTANT" | "STAFF",
    moduleKey: keyof RoleAccess,
  ): string => {
    const perm = permissions.find((p) => p.role === role);
    return perm?.access[moduleKey] ?? "none";
  };

  // --------------------------
  // Render
  // --------------------------
  return (
    <div className="relative">
      {/* Toast */}
      {toast && (
        <div
          className={[
            "fixed top-5 right-5 z-50 px-4 py-3 rounded-lg shadow-lg text-sm font-medium text-white transition-all",
            toast.type === "success" ? "bg-green-500" : "bg-red-500",
          ].join(" ")}
        >
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div className="mb-5">
        <h3 className="text-base font-semibold text-gray-900">
          Permission Matrix
        </h3>
        <p className="text-sm text-gray-500 mt-0.5">
          Configure access levels for different user roles
        </p>
      </div>

      {/* Error banner */}
      {error && (
        <div className="mb-4 px-4 py-3 bg-yellow-50 border border-yellow-200 text-yellow-700 text-sm rounded-lg">
          {error}
        </div>
      )}

      {/* Permission Matrix Table */}
      <div className="border border-gray-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="text-left px-5 py-3.5 font-medium text-gray-600 w-1/2">
                Module
              </th>
              <th className="text-center px-5 py-3.5 font-medium text-gray-600">
                Admin
              </th>
              <th className="text-center px-5 py-3.5 font-medium text-gray-600">
                Accounts Staff
              </th>
              <th className="text-center px-5 py-3.5 font-medium text-gray-600">
                Staff
              </th>
            </tr>
          </thead>
          <tbody>
            {MODULE_ROWS.map((row) => {
              const adminAccess = getAccess("ADMIN", row.key);
              const accountsAccess = getAccess("ACCOUNTANT", row.key);
              const staffAccess = getAccess("STAFF", row.key);


              const adminEnabled = isEnabled(adminAccess);
              const accountsEnabled = isEnabled(accountsAccess);
              const staffEnabled = isEnabled(staffAccess);

              // "View Only" label — shown when reports is 'view' for accounts
              const showViewOnly =
                row.key === "reports" &&
                accountsAccess === "view" &&
                accountsEnabled;

              return (
                <tr
                  key={row.key}
                  className={[
                    "border-b border-gray-100 last:border-0",
                    loading ? "opacity-50 pointer-events-none" : "",
                  ].join(" ")}
                >
                  {/* Module name */}
                  <td className="px-5 py-4 font-medium text-gray-800">
                    {row.label}
                  </td>

                  {/* Admin toggle */}
                  <td className="px-5 py-4 text-center">
                    <div className="flex justify-center">
                      <ToggleSwitch
                        checked={adminEnabled}
                        onChange={(checked) =>
                          handleToggle("ADMIN", row.key, checked)
                        }
                        disabled={loading || !canUpdatePermissions}
                      />
                    </div>
                  </td>

                  {/* Accounts Staff toggle */}
                  <td className="px-5 py-4 text-center">
                    <div className="flex justify-center items-center gap-2">
                      <ToggleSwitch
                        checked={accountsEnabled}
                        onChange={(checked) =>
                          handleToggle("ACCOUNTANT", row.key, checked)
                        }
                        disabled={loading || !canUpdatePermissions}
                      />
                      {/* View Only label — matches Figma */}
                      {showViewOnly && (
                        <span className="text-xs font-medium text-orange-500">
                          View Only
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-5 py-4 text-center">
                    <div className="flex justify-center items-center gap-2">
                      <ToggleSwitch
                        checked={staffEnabled}
                        onChange={(checked) =>
                          handleToggle("STAFF", row.key, checked)
                        }
                        disabled={loading || !canUpdatePermissions}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
        <p className="text-sm text-gray-400">Changes are saved automatically</p>
        <button
          onClick={handleSave}
          disabled={saving || loading || !canUpdatePermissions}
          className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
        >
          <Save size={15} />
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
};

export default RolesPermissions;
