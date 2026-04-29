import { useEffect, useState } from "react";
import PermissionToggle, {
  type Permission,
} from "./PermissionToggle";

import { getUsers, updateUser } from "../../api/settings";

type User = {
  _id: string;
  name: string;
  email: string;
  permission: Permission;
};

function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [loadingIndex, setLoadingIndex] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  // =========================
  // 🔁 Fetch Users
  // =========================
  const fetchUsers = async () => {
    try {
      const res = await getUsers();
      setUsers(res.data.data || []);
    } catch (err) {
      console.error("❌ Failed to fetch users", err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // =========================
  // 🔁 Handle Permission Change (AUTO SAVE)
  // =========================
const handlePermissionChange = async (
  index: number,
  value: Permission
) => {
  const updatedUsers = [...users];

  // ✅ IMPORTANT: deep-safe update
  updatedUsers[index] = {
    ...updatedUsers[index],
    permission: value,
  };

  setUsers(updatedUsers);

  try {
    setLoadingIndex(index);

    await updateUser(updatedUsers[index]._id, {
      permission: value,
    });
  } catch (err) {
    console.error("❌ Failed to update permission", err);
    fetchUsers(); // rollback
  } finally {
    setLoadingIndex(null);
  }
};

  // =========================
  // 💾 Manual Save Button (optional sync refresh)
  // =========================
  const handleSave = async () => {
    try {
      setSaving(true);
      await fetchUsers(); // just re-sync from server
      console.log("✅ Data synced");
    } catch (err) {
      console.error("❌ Save failed", err);
    } finally {
      setSaving(false);
    }
  };

  // =========================
  // 🧾 UI
  // =========================
  return (
  <div className="p-6 relative">
    <h2 className="text-lg font-semibold mb-4">
      User Management
    </h2>

    {/* TABLE WRAPPER */}
    <div className="border rounded-lg overflow-hidden pb-16">
      <div className="overflow-x-auto">
        <table className="w-full">

          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 text-left">Name</th>
              <th className="p-3 text-left">Email</th>
              <th className="p-3 text-center">Permission</th>
            </tr>
          </thead>

          <tbody>
            {users.map((user, index) => (
              <tr key={user._id} className="border-t">
                <td className="p-3">{user.name}</td>
                <td className="p-3">{user.email}</td>

                <td className="p-3 text-center">
                  <PermissionToggle
                    value={user.permission || "none"}
                    disabled={loadingIndex === index}
                    onChange={(val) =>
                      handlePermissionChange(index, val)
                    }
                  />
                </td>
              </tr>
            ))}
          </tbody>

        </table>
      </div>
    </div>

    {/* 🔥 ABSOLUTE FOOTER (THIS IS THE FIX) */}
    <div className="fixed bottom-0 left-0 w-full bg-white border-t px-6 py-3 flex justify-between items-center">

      <span className="text-sm text-gray-500">
        Changes are saved automatically
      </span>

      <button
        onClick={handleSave}
        disabled={saving}
        className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-md text-sm disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save Changes"}
      </button>

    </div>

    {/* EMPTY STATE */}
    {users.length === 0 && (
      <div className="text-center p-4 text-gray-500">
        No users found
      </div>
    )}
  </div>
);
}

export default UserManagement;