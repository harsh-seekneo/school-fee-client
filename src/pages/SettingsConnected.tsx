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

import { Users, ShieldCheck, Settings as SettingsIcon } from "lucide-react";

export default function SettingsConnected() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<
    "users" | "roles" | "system"
  >("users");

  // ✅ MODAL STATE
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const [healthStatus, userList] = await Promise.all([
          getHealth(),
          listUsers(),
        ]);

        setHealth(healthStatus);
        setUsers(userList);
      } catch (err: unknown) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load backend settings data."
        );
      } finally {
        setIsLoading(false);
      }
    };

    void loadData();
  }, []);

  return (
    <DashboardLayout
      title="Settings"
      subtitle="Manage users and system configuration"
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
            <div className="flex justify-between items-center px-5 py-4 border-b">
              <h2 className="font-semibold text-gray-800">Users</h2>

              {/* ✅ OPEN MODAL */}
              <button
                onClick={() => setShowModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm"
              >
                + Add User
              </button>
            </div>

            <div className="p-5">
              {error && (
                <div className="mb-4 text-sm text-red-600">
                  {error}
                </div>
              )}

              <input
                placeholder="Search users..."
                className="w-full mb-4 px-3 py-2 border rounded-lg text-sm"
              />

              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="text-gray-500 text-xs border-b">
                    <tr>
                      <th className="py-3 text-left">Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Last Login</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {isLoading ? (
                      <TableMessage message="Loading users..." colSpan={6} />
                    ) : users.length > 0 ? (
                      users.map((user) => (
                        <tr
  key={user.id}
  className="border-b hover:bg-gray-50"
>
  <td className="py-3">{user.name}</td>
  <td>{user.email}</td>
  <td>{user.role}</td>

  <td>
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

  <td>{user.lastLogin || "—"}</td>
  {/* ✅ FIXED ACTION COLUMN */}
  <td className="text-right pr-4">

    <div className="flex justify-end gap-3">
      <button className="text-gray-500 hover:text-blue-600">
        ✎
      </button>
      <button className="text-gray-500 hover:text-red-600">
        🗑️
      </button>
    </div>
  </td>
</tr>                   ))
                    ) : (
                      <TableMessage message="No users found." colSpan={6} />
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* ================= ROLES ================= */}
        {activeTab === "roles" && <RolesPermissions />}

        {/* ================= SYSTEM ================= */}
        {activeTab === "system" && <SystemSettings />}

        {/* ================= MODAL ================= */}
        {showModal && (
          <AddUserModal onClose={() => setShowModal(false)} />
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
      className={`flex items-center gap-2 pb-3 text-sm transition ${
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