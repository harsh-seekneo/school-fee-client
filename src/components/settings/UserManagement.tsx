import { useEffect, useState } from "react";
import PermissionToggle, { type Permission } from "./PermissionToggle";
import {
  getUsers,
  updateUser,
  deleteUser,
  editUser,
} from "../../api/settings";
import EditUserModal from "./EditUserModal";

type User = {
  _id: string;
  name: string;
  email: string;
  permission: Permission;
};

function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [loadingIndex, setLoadingIndex] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // ================= FETCH USERS =================
  const fetchUsers = async () => {
    try {
      const res = await getUsers();
      setUsers(res || []);
    } catch (err) {
      console.error("❌ Failed to fetch users", err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // ================= DEBUG HANDLERS =================
const handleEdit = (user: User) => {
  setSelectedUser(user);
  setIsEditing(true);
};

const handleDelete = async (id: string) => {
  try {
    await fetch(`http://localhost:8080/users/${id}`, {
      method: "DELETE",
    });

    // refresh UI
    setUsers(prev => prev.filter(user => user._id !== id));
  } catch (error) {
    console.error("Delete failed", error);
  }
};

  // ================= UPDATE PERMISSION =================
  const handlePermissionChange = async (
    index: number,
    value: Permission
  ) => {
    const updatedUsers = [...users];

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
      fetchUsers();
    } finally {
      setLoadingIndex(null);
    }
  };

  // ================= SAVE EDIT =================
  const handleUpdateUser = async (data: any) => {
    if (!editingUser) return;

    try {
      const updated = await editUser(editingUser._id, {
        name: data.name,
        email: data.email,
        role: data.role,
        password: data.password,
        status: data.status,
      });

      setUsers((prev) =>
        prev.map((u) =>
          u._id === editingUser._id ? { ...u, ...updated } : u
        )
      );

      setEditingUser(null);
    } catch (err) {
      console.error("❌ Edit failed", err);
    }
  };

  // ================= FILTER =================
  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="bg-gray-50 min-h-screen p-6">
      <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-sm p-6 space-y-6">

        {/* HEADER */}
        <div>
          <h1 className="text-xl font-semibold text-gray-800">Settings</h1>
          <p className="text-sm text-gray-500">
            Manage system configuration and user access
          </p>
        </div>

        {/* TOP BAR */}
        <div className="flex items-center justify-between">
          <input
            type="text"
            placeholder="Search by name or email"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-1/3 px-4 py-2 border border-gray-300 rounded-md text-sm"
          />

          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm">
            + Add User
          </button>
        </div>

        {/* TABLE */}
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm">

            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-6 py-3 text-left">Name</th>
                <th className="px-6 py-3 text-left">Email</th>
                <th className="px-6 py-3 text-center">Permission</th>
                <th className="px-6 py-3 text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map((user, index) => (
                <tr key={user._id} className="border-t hover:bg-gray-50">

                  <td className="px-6 py-4 text-gray-800">
                    {user.name}
                  </td>

                  <td className="px-6 py-4 text-gray-600">
                    {user.email}
                  </td>

                  <td className="px-6 py-4 text-center">
                    <PermissionToggle
                      value={user.permission || "none"}
                      disabled={loadingIndex === index}
                      onChange={(val) =>
                        handlePermissionChange(index, val)
                      }
                    />
                  </td>

                  {/* ACTIONS */}
                  <td className="px-6 py-4 text-center relative z-10">
                    <div className="flex justify-center gap-3">

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEdit(user);
                        }}
                        className="text-blue-500 hover:text-blue-700 cursor-pointer"
                      >
                        ✏️
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(user._id);
                        }}
                        className="text-red-500 hover:text-red-700 cursor-pointer"
                      >
                        🗑️
                      </button>

                    </div>
                  </td>

                </tr>
              ))}
            </tbody>

          </table>
        </div>

        {/* EMPTY */}
        {filteredUsers.length === 0 && (
          <div className="text-center text-gray-500 py-6">
            No users found
          </div>
        )}

        {/* EDIT MODAL */}
        {editingUser && (
          <EditUserModal
            user={editingUser}
            onClose={() => setEditingUser(null)}
            onSave={handleUpdateUser}
          />
        )}

      </div>
    </div>
  );
}

export default UserManagement;

function setIsEditing(arg0: boolean) {
  throw new Error("Function not implemented.");
}
function setSelectedUser(user: User) {
  throw new Error("Function not implemented.");
}