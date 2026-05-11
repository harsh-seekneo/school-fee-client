import { useEffect, useState } from "react";
import { getPermissions, updatePermissions } from "../../api/settings";
import PermissionToggle from "./PermissionToggle";

// ==========================
// TYPES
// ==========================
type AccessKey =
  | "feeStructure"
  | "studentManagement"
  | "feeCollection"
  | "reports";

type PermissionValue = "full" | "view" | "none";

type RoleType = "admin" | "accounts";

type PermissionState = Record<RoleType, Record<AccessKey, PermissionValue>>;

type PermissionResponse = {
  role: string;
  access: Record<AccessKey, PermissionValue>;
};

// ==========================
// MODULES
// ==========================
const modules: { key: AccessKey; label: string }[] = [
  { key: "feeStructure", label: "Fee Structure" },
  { key: "studentManagement", label: "Student Management" },
  { key: "feeCollection", label: "Fee Collection" },
  { key: "reports", label: "Reports" },
];

// ==========================
// COMPONENT
// ==========================
function RolesPermissions() {
  const [data, setData] = useState<PermissionState>({
    admin: {
      feeStructure: "full",
      studentManagement: "full",
      feeCollection: "full",
      reports: "full",
    },
    accounts: {
      feeStructure: "full",
      studentManagement: "full",
      feeCollection: "full",
      reports: "full",
    },
  });

  const [loading, setLoading] = useState(false);

  // ==========================
  // FETCH PERMISSIONS
  // ==========================
  useEffect(() => {
    fetchPermissions();
  }, []);

  const fetchPermissions = async () => {
    try {
      const res = await getPermissions();

      console.log("API RESPONSE:", res.data);

      const permissions: PermissionResponse[] = res.data?.data || [];

      const permissionState: PermissionState = {
        admin: {
          feeStructure: "full",
          studentManagement: "full",
          feeCollection: "full",
          reports: "full",
        },
        accounts: {
          feeStructure: "full",
          studentManagement: "full",
          feeCollection: "full",
          reports: "full",
        },
      };

      permissions.forEach((perm) => {
        const role = perm.role?.toLowerCase() as RoleType;

        if (role === "admin" || role === "accounts") {
          permissionState[role] = {
            ...permissionState[role],
            ...perm.access,
          };
        }
      });

      setData(permissionState);
    } catch (error) {
      console.error("ERROR FETCHING PERMISSIONS:", error);
    }
  };

  // ==========================
  // SAVE TO BACKEND
  // ==========================
  const handleSave = async () => {
    try {
      setLoading(true);

      const payload = Object.entries(data).map(([role, access]) => ({
        role: role.toUpperCase(),
        access,
      }));

      console.log("SENDING TO SERVER:", payload);

      await updatePermissions(payload);

      alert("Permissions updated successfully");
    } catch (err) {
      console.error("SAVE ERROR:", err);
      alert("Failed to update permissions");
    } finally {
      setLoading(false);
    }
  };

  // ==========================
  // RENDER
  // ==========================
  return (
    <div className="bg-white p-6 rounded-xl shadow-md">
      <h2 className="text-lg font-semibold mb-4">
        Roles & Permissions
      </h2>

      {/* HEADER */}
      <div className="grid grid-cols-3 font-medium mb-2 text-gray-600">
        <div>Module</div>
        <div className="text-center">Admin</div>
        <div className="text-center">Accounts Staff</div>
      </div>

      {/* ROWS */}
      {modules.map((mod) => (
        <div
          key={mod.key}
          className="grid grid-cols-3 py-3 border-t items-center"
        >
          <div>{mod.label}</div>

          {(["admin", "accounts"] as RoleType[]).map((role) => {
            const value = data[role][mod.key];

            return (
              <div key={role} className="flex justify-center">
                <PermissionToggle
                  value={value}
                  onChange={(newVal) => {
                    setData((prev) => ({
                      ...prev,
                      [role]: {
                        ...prev[role],
                        [mod.key]: newVal,
                      },
                    }));
                  }}
                />
              </div>
            );
          })}
        </div>
      ))}

      {/* SAVE */}
      <div className="flex items-center justify-between mt-4">
        <span className="text-sm text-gray-500">
          Changes are saved only when you click Save
        </span>

        <button
          onClick={handleSave}
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-md text-sm"
        >
          {loading ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
}

export default RolesPermissions;