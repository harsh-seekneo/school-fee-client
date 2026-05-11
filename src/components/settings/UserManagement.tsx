import { useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";

import PermissionToggle, {
  type Permission,
} from "./PermissionToggle";

import {
  getUsers,
  updateUser,
  deleteUser,
} from "../../api/settings";

import EditUserModal from "./EditUserModal";

type User = {
  id: string;
  name: string;
  email: string;
  permission: Permission;
  role?: any;
  status?: string;
};

function UserManagement() {

  // ================= STATE =================
  const [users, setUsers] = useState<User[]>([]);

  const [loadingIndex, setLoadingIndex] =
    useState<number | null>(null);

  const [search, setSearch] = useState("");

  const [editingUser, setEditingUser] =
    useState<User | null>(null);

  // ================= FETCH USERS =================
  const fetchUsers = async () => {
    try {
      const res = await getUsers();

      console.log("USERS DATA:", res);

      setUsers(Array.isArray(res) ? res : []);

    } catch (err) {
      console.error(
        "❌ Failed to fetch users",
        err
      );
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // ================= EDIT USER =================
  const handleEdit = (user: User) => {
    console.log("EDIT CLICKED", user);

    setEditingUser(user);
  };

  // ================= DELETE USER =================
  const handleDelete = async (
    id: string
  ) => {

    console.log(
      "DELETE CLICKED",
      id
    );

    try {

      const res =
        await deleteUser(id);

      console.log(
        "DELETE RESPONSE",
        res
      );

      setUsers((prev) =>
        prev.filter(
          (user) => user.id !== id
        )
      );

    } catch (error) {

      console.error(
        "DELETE FAILED",
        error
      );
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

      await updateUser(
        updatedUsers[index].id,
        {
          permission: value,
        }
      );

    } catch (err) {

      console.error(
        "❌ Failed to update permission",
        err
      );

      fetchUsers();

    } finally {

      setLoadingIndex(null);
    }
  };

  // ================= SAVE EDIT =================
  const handleUpdateUser = async (
    data: any
  ) => {

    if (!editingUser) return;

    try {

      const updated =
        await updateUser(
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
        "❌ Edit failed",
        err
      );
    }
  };

  // ================= FILTER USERS =================
  const filteredUsers = users.filter(
    (user: User) => {

      return (
        user.name
          ?.toLowerCase()
          .includes(
            search.toLowerCase()
          ) ||

        user.email
          ?.toLowerCase()
          .includes(
            search.toLowerCase()
          )
      );
    }
  );

  // ================= UI =================
  return (

    <div className="w-full space-y-6">

      {/* HEADER */}
      <div>
        <h1 className="text-xl font-semibold text-gray-800">
          Settings
        </h1>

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
          onChange={(e) =>
            setSearch(e.target.value)
          }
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

              <th className="px-6 py-3 text-left">
                Name
              </th>

              <th className="px-6 py-3 text-left">
                Email
              </th>

              <th className="px-6 py-3 text-center">
  Role
</th>

<th className="px-6 py-3 text-center">
  Permission
</th>

<th className="px-6 py-3 text-center">
  Actions
</th>

              <th className="px-6 py-3 text-center">
                Permission
              </th>

              <th className="px-6 py-3 text-center">
                Actions
              </th>

            </tr>

          </thead>

          <tbody>

            {filteredUsers.map(
              (user, index) => (

                <tr
                  key={user.id}
                  className="border-t hover:bg-gray-50"
                >

                  {/* NAME */}
                  <td className="px-6 py-4 text-gray-800">
                    {user.name}
                  </td>

{/* EMAIL */}
<td className="px-6 py-4 text-gray-600">
  {user.email}
</td>

{/* ROLE */}
<td className="px-6 py-4 text-center">
<RoleBadge
  role={
    typeof user.role === "object"
      ? user.role?.name
      : user.role || ""
  }
/>
</td>

                  {/* PERMISSION */}
                  <td className="px-6 py-4 text-center">

                    <PermissionToggle
                      value={
                        user.permission || "none"
                      }

                      disabled={
                        loadingIndex === index
                      }

                      onChange={(val) =>
                        handlePermissionChange(
                          index,
                          val
                        )
                      }
                    />

                  </td>

                  {/* ACTIONS */}
                  <td className="px-6 py-4">

                    <div className="flex justify-center gap-3">

                      {/* EDIT */}
                      <button
                        type="button"
                        onClick={() =>
                          handleEdit(user)
                        }
                        className="h-10 w-10 rounded-lg border border-gray-300 bg-white text-blue-600 shadow hover:bg-blue-50 transition"
                      >
                        <Pencil
                          size={18}
                          className="mx-auto"
                        />
                      </button>

                      {/* DELETE */}
                      <button
                        type="button"
                        onClick={() =>
                          handleDelete(user.id)
                        }
                        className="h-10 w-10 rounded-lg border border-gray-300 bg-white text-red-600 shadow hover:bg-red-50 transition"
                      >
                        <Trash2
                          size={18}
                          className="mx-auto"
                        />
                      </button>

                    </div>

                  </td>

                </tr>
              )
            )}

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
          onClose={() =>
            setEditingUser(null)
          }
          onSave={handleUpdateUser}
        />

      )}

    </div>
  );
}

export default UserManagement;

// ================= ROLE BADGE =================

function RoleBadge({
  role,
}: {
  role: string;
}) {

  const normalizedRole =
    role?.toLowerCase().trim();

  const roleStyles: Record<
    string,
    string
  > = {

    // ADMIN
    admin:
      "bg-purple-100 text-purple-700",

    // ACCOUNTANT
    accountant:
      "bg-blue-100 text-blue-700",

    accounts:
      "bg-blue-100 text-blue-700",

    "accounts staff":
      "bg-blue-100 text-blue-700",

    // STAFF
    staff:
      "bg-green-100 text-green-700",

    // TEACHER
    teacher:
      "bg-emerald-100 text-emerald-700",

    // STUDENT
    student:
      "bg-yellow-100 text-yellow-700",
  };

  const style =
    roleStyles[normalizedRole] ||
    "bg-gray-100 text-gray-700";

  return (
    <span
      className={`
        inline-flex
        items-center
        justify-center
        rounded-full
        px-4
        py-1.5
        text-xs
        font-semibold
        min-w-[90px]
        ${style}
      `}
    >
      {role}
    </span>
  );
}