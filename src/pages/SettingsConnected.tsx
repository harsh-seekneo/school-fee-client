import { type ReactNode, useEffect, useState } from "react";
import DashboardLayout from "../components/layout/DashboardLayout";
import SystemSettings from "../components/settings/SystemSettings";
import RolesPermissions from "../components/settings/RolesPermissions";
import AddUserModal from "../components/settings/AddUserModal";

import {
  getHealth,
  listUsers,
  type HealthStatus,
  type UserRecord,
} from "../services/schoolApi";

import {
  Users,
  ShieldCheck,
  Settings as SettingsIcon,
  Pencil,
  Trash2,
} from "lucide-react";

import EditUserModal from "../components/settings/EditUserModal";

import {
  updateUser,
  deleteUser,
} from "../api/settings";

export default function SettingsConnected() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  
  const [activeTab, setActiveTab] = useState<
    "users" | "roles" | "system"
  >("users");


  const [showModal, setShowModal] = useState(false);

  const [editingUser, setEditingUser] =
  useState<UserRecord | null>(null);
  function SettingsConnected() {

  const onEdit = (id: string) => {
  const selected = users.find((u) => u.id === id);
  if (!selected) return;

  setEditingUser(selected);
};
}

  // ================= FETCH USERS =================
  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const data = await listUsers();
      setUsers(data);
    } catch (err) {
      console.error("❌ Failed to fetch users", err);
    } finally {
      setIsLoading(false);
    }
  };

  // ================= INITIAL LOAD =================
  useEffect(() => {
    const loadData = async () => {
      try {
        setError(null);

        const [healthStatus] = await Promise.all([
          getHealth(),
          fetchUsers(),
        ]);

        setHealth(healthStatus);
      } catch (err: unknown) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load backend settings data."
        );
      }
    };

    void loadData();
  }, []);

  // ================= ACTIONS =================
const onEdit = (id: string) => {

  const user = users.find(
    (u) => u.id === id
  );

  if (user) {
    setEditingUser(user);
  }
};

const onDelete = async (
  id: string
) => {

  try {

    await deleteUser(id);

    setUsers((prev) =>
      prev.filter(
        (user) => user.id !== id
      )
    );

  } catch (err) {

    console.error(
      "Delete failed",
      err
    );
  }
};
const handleUpdateUser = async (
  data: any
) => {

  if (!editingUser) return;

  try {

    const updated = await updateUser(
      editingUser.id,
      {
        name: data.name,
        email: data.email,
        role: data.role,
        status: data.status,
        permission: data.permission,
      }
    );

    setUsers((prev) =>
      prev.map((u) =>
        u.id === editingUser.id
          ? { ...u, ...updated }
          : u
      )
    );

    setEditingUser(null);

  } catch (err) {

    console.error(
      "Edit failed",
      err
    );
  }
};
const filteredUsers = users.filter((user) => {

  const searchText =
    search.toLowerCase();

  return (
    user.name
      ?.toLowerCase()
      .includes(searchText) ||

    user.email
      ?.toLowerCase()
      .includes(searchText) ||

    user.role
      ?.toLowerCase()
      .includes(searchText)
  );
});



  const handleSave = async () => {
    try {
      setSaving(true);
      await fetchUsers(); // refresh
    } catch (err) {
      console.error("❌ Save failed", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="Settings"
      subtitle="Manage system configuration and user"
    >
      <div className="space-y-6">
        {/* ================= TABS ================= */}
        <div className="flex gap-6 border-b">
          <TabButton
            active={activeTab === "users"}
            onClick={() => setActiveTab("users")}
            icon={<Users size={16} />}
            label="User Management"
          />

          <TabButton
            active={activeTab === "roles"}
            onClick={() => setActiveTab("roles")}
            icon={<ShieldCheck size={16} />}
            label="Roles & Permissions"
          />

          <TabButton
            active={activeTab === "system"}
            onClick={() => setActiveTab("system")}
            icon={<SettingsIcon size={16} />}
            label="System Settings"
          />
        </div>

        {/* ================= USERS ================= */}
        {activeTab === "users" && (
          <section className="bg-white border rounded-2xl shadow-sm">

            {/* HEADER */}
            <div className="flex justify-between items-center px-6 py-4 border-b">
              <h2 className="font-semibold text-gray-800">Users</h2>

              <button
                onClick={() => setShowModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm"
              >
                + Add User
              </button>
            </div>

            <div className="p-6">
              {error && (
                <div className="mb-4 text-sm text-red-600">
                  {error}
                </div>
              )}

              {/* SEARCH */}
<input
  placeholder="Search users..."
  value={search}
  onChange={(e) =>
    setSearch(e.target.value)
  }
  className="w-full mb-4 px-4 py-2 border rounded-lg text-sm"
/>

              {/* TABLE */}
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">

                  {/* HEADER */}
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-6 py-3 text-left text-gray-500">Name</th>
                      <th className="px-6 py-3 text-left text-gray-500">Email</th>
                      <th className="px-6 py-3 text-left text-gray-500">Role</th>
                      <th className="px-6 py-3 text-left text-gray-500">Status</th>
                      <th className="px-6 py-3 text-left text-gray-500">Last Login</th>
                      <th className="px-6 py-3 text-right text-gray-500">Actions</th>
                    </tr>
                  </thead>

                  {/* BODY */}
                  <tbody>
                    {isLoading ? (
                      <TableMessage message="Loading users..." colSpan={6} />
                    ) : filteredUsers.length > 0 ? (
                    filteredUsers.map((user) => (
                          <tr key={user.id} className="border-b hover:bg-gray-50">

                          <td className="px-6 py-4">{user.name}</td>
                          <td className="px-6 py-4">{user.email}</td>
<td className="px-6 py-4">
  <RoleBadge role={user.role || ""} />
</td>
                          <td className="px-6 py-4">
                            <span
                              className={`px-2 py-1 text-xs rounded ${
                                user.status.toLowerCase() === "active"
                                  ? "bg-green-100 text-green-600"
                                  : "bg-gray-100 text-gray-500"
                              }`}
                            >
                              {user.status}
                            </span>
                          </td>

                          <td className="px-6 py-4">
                            {user.lastLogin || "—"}
                          </td>

                          <td className="px-6 py-4 text-right">
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => onEdit(user.id)}
                                className="h-9 w-9 flex items-center justify-center rounded-lg border text-blue-600 hover:bg-blue-50"
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                onClick={() => onDelete(user.id)}
                                className="h-9 w-9 flex items-center justify-center rounded-lg border text-red-600 hover:bg-red-50"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>

                        </tr>
                      ))
                    ) : (
                      <TableMessage message="No users found." colSpan={6} />
                    )}
                  </tbody>
                </table>

                {/* FOOTER (ALIGNED PERFECTLY) */}
                <div className="flex items-center justify-between w-full px-6 py-4 border-t">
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
              </div>
            </div>
          </section>
        )}

        {/* ================= OTHER TABS ================= */}
        {activeTab === "roles" && <RolesPermissions />}
        {activeTab === "system" && <SystemSettings />}

          {/* ================= EDIT MODAL ================= */}
{editingUser && (
  <EditUserModal
    user={editingUser}
    onClose={() =>
      setEditingUser(null)
    }
    onSave={handleUpdateUser}
  />
)}
        {/* ================= MODAL ================= */}
        {showModal && (
          <AddUserModal
            onClose={() => setShowModal(false)}
            onSuccess={fetchUsers} // ✅ THIS FIXES YOUR ISSUE
          />
        )}
      </div>
    </DashboardLayout>
  );
}

/* ================= TAB BUTTON ================= */

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 pb-3 text-sm ${
        active
          ? "border-b-2 border-blue-600 text-blue-600"
          : "text-gray-500 hover:text-gray-700"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

/* ================= TABLE MESSAGE ================= */

function TableMessage({
  message,
  colSpan,
}: {
  message: string;
  colSpan: number;
}) {
  return (
    <tr>
      <td colSpan={colSpan} className="py-6 text-center text-gray-400">
        {message}
      </td>
    </tr>
  );
}
function RoleBadge({
  role,
}: {
  role: string;
}) {

  const normalized =
    role?.toLowerCase().trim();

  const roleStyles: Record<string, string> = {

    admin:
      "bg-purple-100 text-purple-700",

    accountant:
      "bg-blue-100 text-blue-700",

    staff:
      "bg-orange-100 text-orange-700",
  };

  const style =
    roleStyles[normalized] ||
    "bg-gray-100 text-gray-700";

  return (
    <span
      className={`
        inline-flex
        items-center
        rounded-xl
        px-4
        py-1.5
        text-sm
        font-medium
        ${style}
      `}
    >
      {role
  .toLowerCase()
  .replace(/\b\w/g, (c) =>
    c.toUpperCase()
  )}
    </span>
  );
}