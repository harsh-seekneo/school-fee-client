import { useEffect, useState } from "react";
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
} from "../../api/settings";

import {
  Pencil,
  Trash2,
  User,
  ShieldCheck,
  Settings,
} from "lucide-react";

function UserManagement() {
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);

  const emptyForm = {
    fullName: "",
    email: "",
    role: "",
    password: "",
    isActive: true,
  };

  const [form, setForm] = useState(emptyForm);

  /* ================= LOAD USERS ================= */
  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    const data = await getUsers();
    setUsers(data);
  };

  /* ================= FILTER ================= */
  const filteredUsers = users.filter((u) => {
    const name = (u.fullName || u.name || "").toLowerCase();
    const email = (u.email || "").toLowerCase();
    return (
      name.includes(search.toLowerCase()) ||
      email.includes(search.toLowerCase())
    );
  });

  /* ================= ACTIONS ================= */
  const onEdit = (id: string) => {
    const user = users.find((u: any) => (u._id || u.id) === id);
    if (!user) return;

    setForm({
      fullName: user.fullName || user.name || "",
      email: user.email || "",
      role: user.role || "",
      password: "",
      isActive: user.isActive ?? true,
    });

    setEditingUserId(id);
    setShowModal(true);
  };

  const onDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this user?")) return;

    try {
      await deleteUser(id);
      await loadUsers();
    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  };

  /* ================= CREATE / UPDATE ================= */
  const handleAddUser = async () => {
    if (!form.fullName || !form.email || !form.role) {
      alert("Please fill all required fields");
      return;
    }

    try {
      const payload = {
        fullName: form.fullName,
        email: form.email,
        password: form.password,
        roleId: form.role,
        isActive: form.isActive,
      };

      if (editingUserId) {
        await updateUser(editingUserId, payload);
      } else {
        await createUser(payload);
      }

      await loadUsers();
      setShowModal(false);
      setForm(emptyForm);
      setEditingUserId(null);
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    }
  };

  /* ================= UI ================= */
  return (
    <div className="p-6">

      {/* HEADER */}
      <h1 className="text-2xl font-semibold">Settings</h1>
      <p className="text-gray-500 text-sm mb-6">
        Manage system configuration and user access
      </p>

      {/* Tabs */}
      <div className="flex gap-6 border-b mb-6">
        <span className="text-blue-600 border-b-2 border-blue-600 pb-2 flex items-center gap-2">
          <User size={16} /> User Management
        </span>
        <span className="text-gray-500 flex items-center gap-2">
          <ShieldCheck size={16} /> Roles & Permissions
        </span>
        <span className="text-gray-500 flex items-center gap-2">
          <Settings size={16} /> System Settings
        </span>
      </div>

      {/* CARD */}
      <div className="bg-white border rounded-xl p-4 shadow-sm mt-4">

        {/* Search + Add */}
        <div className="flex justify-between items-center mb-4">
          <input
            type="text"
            placeholder="Search by name or email"
            className="border rounded-lg px-3 py-2 w-64 text-sm"
            onChange={(e) => setSearch(e.target.value)}
          />

          {/* ✅ FIXED BUTTON */}
          <button
            onClick={() => {
              setEditingUserId(null);
              setForm(emptyForm); // 🔥 IMPORTANT FIX
              setShowModal(true);
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700"
          >
            + Add User
          </button>
        </div>

        {/* TABLE */}
        <table className="w-full text-sm">
          <thead className="text-gray-500 text-left border-b">
            <tr>
              <th className="p-3">Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Last Login</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user._id || user.id} className="border-t">
                <td className="p-3">{user.fullName || user.name}</td>
                <td>{user.email}</td>

                {/* ROLE COLOR */}
                <td>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      user.role === "Admin"
                        ? "bg-purple-100 text-purple-600"
                        : user.role === "Accounts Staff"
                        ? "bg-blue-100 text-blue-600"
                        : user.role === "Teacher"
                        ? "bg-green-100 text-green-600"
                        : user.role === "Super Admin"
                        ? "bg-red-100 text-red-600"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {user.role}
                  </span>
                </td>

                <td>
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      user.isActive
                        ? "bg-green-100 text-green-600"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {user.isActive ? "Active" : "Inactive"}
                  </span>
                </td>

                <td>
                  {user.lastLogin || user.lastLoginAt
                    ? new Date(
                        user.lastLogin || user.lastLoginAt
                      ).toLocaleString()
                    : "—"}
                </td>

                <td className="flex gap-2 p-3">
                  <button onClick={() => onEdit(user._id || user.id)}>
                    <Pencil size={16} />
                  </button>
                  <button onClick={() => onDelete(user._id || user.id)}>
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ✅ FIXED MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-[9999]">
          <div className="bg-white p-6 rounded-xl w-[400px] shadow-lg">

            <h2 className="text-lg font-semibold mb-4">
              {editingUserId ? "Edit User" : "Add User"}
            </h2>

            <input
              placeholder="Full Name"
              className="w-full border p-2 mb-3 rounded"
              value={form.fullName}
              onChange={(e) =>
                setForm({ ...form, fullName: e.target.value })
              }
            />

            <input
              placeholder="Email"
              className="w-full border p-2 mb-3 rounded"
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
            />

            <input
              placeholder="Role (roleId)"
              className="w-full border p-2 mb-3 rounded"
              value={form.role}
              onChange={(e) =>
                setForm({ ...form, role: e.target.value })
              }
            />

            <input
              type="password"
              placeholder="Password"
              className="w-full border p-2 mb-3 rounded"
              value={form.password}
              onChange={(e) =>
                setForm({ ...form, password: e.target.value })
              }
            />

            <div className="flex justify-between items-center mb-4">
              <span>Status</span>
              <button
                onClick={() =>
                  setForm({ ...form, isActive: !form.isActive })
                }
                className={`w-12 h-6 rounded-full ${
                  form.isActive ? "bg-green-500" : "bg-gray-300"
                }`}
              />
            </div>

            <div className="flex justify-end gap-3">
              <button onClick={() => setShowModal(false)}>Cancel</button>

              <button
                onClick={handleAddUser}
                className="bg-blue-600 text-white px-4 py-2 rounded"
              >
                {editingUserId ? "Update" : "Add User"}
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

export default UserManagement;