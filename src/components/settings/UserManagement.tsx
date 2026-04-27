import { useEffect, useState } from "react";
import { getUsers } from "../../api/settings";
import {
  Pencil,
  Trash2,
  Search,
  Save,
  User,
  ShieldCheck,
  Settings,
} from "lucide-react";

function UserManagement() {
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    role: "",
    password: "",
    isActive: true,
  });

  /* ================= LOAD USERS ================= */
  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    const res: any = await getUsers();
    setUsers(res?.data || res);
  };

  /* ================= FILTER ================= */
  const filteredUsers = users.filter((u) => {
    const name = u.fullName?.toLowerCase() || u.name?.toLowerCase() || "";
    const email = u.email?.toLowerCase() || "";
    return name.includes(search.toLowerCase()) || email.includes(search.toLowerCase());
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
    try {
      setIsDeleting(true);
      console.log("Delete user:", id);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleAddUser = () => {
    if (!form.fullName || !form.email || !form.role) {
      alert("Please fill all required fields");
      return;
    }

    if (editingUserId) {
      console.log("Updated:", form);
    } else {
      console.log("Added:", form);

      // 🔥 TEMP: add to UI instantly
      setUsers((prev) => [
        ...prev,
        {
          ...form,
          id: Date.now(),
          lastLoginAt: null,
        },
      ]);
    }

    // reset
    setForm({
      fullName: "",
      email: "",
      role: "",
      password: "",
      isActive: true,
    });

    setEditingUserId(null);
    setShowModal(false);
  };

  /* ================= UI ================= */
  return (
    <div className="p-4">
      {/* Header */}
      <h1 className="text-xl font-semibold mb-4">Settings</h1>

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

      {/* Search + Add */}
      <div className="flex justify-between mb-5">
        <div className="relative">
          <Search className="absolute top-2 left-3 text-gray-400" size={16} />
          <input
            type="text"
            placeholder="Search..."
            className="pl-9 pr-3 py-2 border rounded-lg"
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button
          onClick={() => {
            setEditingUserId(null);
            setForm({
              fullName: "",
              email: "",
              role: "",
              password: "",
              isActive: true,
            });
            setShowModal(true);
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg"
        >
          + Add User
        </button>
      </div>

      {/* Table */}
      <table className="w-full border rounded-lg overflow-hidden">
        <thead className="bg-gray-50 text-sm text-gray-600">
          <tr>
            <th className="p-3 text-left">Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Status</th>
            <th>Last Login</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {filteredUsers.map((user) => (
            <tr key={user._id || user.id} className="border-t">
              <td className="p-3">{user.fullName || user.name}</td>
              <td>{user.email}</td>
              <td>{user.role}</td>
              <td>{user.isActive ? "Active" : "Inactive"}</td>
              <td>
                {user.lastLoginAt
                  ? new Date(user.lastLoginAt).toLocaleString()
                  : "-"}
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

      {/* ================= MODAL ================= */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-xl w-[400px]">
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
              placeholder="Role"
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

            {/* Toggle */}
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