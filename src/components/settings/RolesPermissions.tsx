import { useEffect, useState } from "react";
import { getPermissions, updatePermissions } from "../../api/settings";
import PermissionToggle from "./PermissionToggle";

type AccessKey =
  | "feeStructure"
  | "studentManagement"
  | "feeCollection"
  | "reports";

type Permission = {
  role: string;
  access: Record<AccessKey, string>;
};

const modules: { key: AccessKey; label: string }[] = [
  { key: "feeStructure", label: "Fee Structure" },
  { key: "studentManagement", label: "Student Management" },
  { key: "feeCollection", label: "Fee Collection" },
  { key: "reports", label: "Reports" },
];

function RolesPermissions() {
  const [data, setData] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(false);

  // ==========================
  // 🔐 FETCH PERMISSIONS
  // ==========================
  useEffect(() => {
    fetchPermissions();
  }, []);

  const fetchPermissions = async () => {
    try {
      const res = await getPermissions();

      console.log("PERMISSIONS RESPONSE:", res);

      // ✅ normalize response
      const permissions =
        res?.data?.data ||
        res?.data ||
        res ||
        [];

      // ✅ ensure proper structure
const formatted = permissions.map((p: any) => ({
  role: p.role?.toUpperCase(),
  access: {
    feeStructure: (p.access?.feeStructure || "none").toLowerCase(),
    studentManagement: (p.access?.studentManagement || "none").toLowerCase(),
    feeCollection: (p.access?.feeCollection || "none").toLowerCase(),
    reports: (p.access?.reports || "none").toLowerCase(),
  },
}));

      setData(formatted);
    } catch (error) {
      console.error("ERROR FETCHING PERMISSIONS:", error);
    }
  };

  // ==========================
  // 🔁 TOGGLE LOGIC (FIXED)
  // ==========================
  const togglePermission = (role: string, key: AccessKey) => {
    setData((prev) =>
      prev.map((r) => {
        if (r.role !== role) return r;

        const current = r.access[key];
        let newValue = "none";

        if (key === "reports") {
          if (current === "none") newValue = "view";
          else if (current === "view") newValue = "full";
          else newValue = "none";
        } else {
          newValue = current === "full" ? "none" : "full";
        }

        return {
          ...r,
          access: {
            ...r.access,
            [key]: newValue,
          },
        };
      })
    );
  };

  // ==========================
  // 💾 SAVE
  // ==========================
  const handleSave = async () => {
    try {
      setLoading(true);

      console.log("SAVING DATA:", data);

      await updatePermissions(data);

      alert("Permissions updated successfully");
    } catch (err) {
      console.error("ERROR SAVING PERMISSIONS:", err);
      alert("Failed to update permissions");
    } finally {
      setLoading(false);
    }
  };

  // ==========================
  // 🧠 RENDER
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

          {["ADMIN", "ACCOUNTS"].map((role) => {
            const roleData = data.find((r) => r.role === role);

            const value = roleData?.access?.[mod.key] || "none";

            return (
              <div key={role} className="flex justify-center">
                <PermissionToggle
                  value={value}
                  onToggle={() => togglePermission(role, mod.key)}
                  onViewToggle={
                    mod.key === "reports"
                      ? () => togglePermission(role, mod.key)
                      : undefined
                  }
                />
              </div>
            );
          })}
        </div>
      ))}

      {/* SAVE BUTTON */}
      <button
        onClick={handleSave}
        disabled={loading}
        className="mt-5 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
      >
        {loading ? "Saving..." : "Save Changes"}
      </button>
    </div>
  );
}

export default RolesPermissions;