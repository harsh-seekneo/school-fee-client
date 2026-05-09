import { useState } from "react";
import type { Permission } from "./PermissionToggle";

type Props = {
  user: any;
  onClose: () => void;
  onSave: (data: any) => void;
};

export default function EditUserModal({
  user,
  onClose,
  onSave,
}: Props) {

  const [form, setForm] = useState({
    name: user.name || "",
    email: user.email || "",
    role: user.role || "",
    password: "",
    status: user.status || "Active",

  });

  // ================= HANDLE INPUT =================
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ================= TOGGLE STATUS =================
  const toggleStatus = () => {
    setForm((prev) => ({
      ...prev,
      status:
        prev.status === "Active"
          ? "Inactive"
          : "Active",
    }));
  };

  // ================= SUBMIT =================
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    onSave({
      name: form.name,
      email: form.email,
      role: form.role,
      password: form.password,
      status: form.status,

    });
  };

  return (
    <div className="fixed inset-0 bg-black/30 flex justify-center items-center z-50">

      <div className="bg-white p-6 rounded-xl w-[420px] shadow-xl">

        <h2 className="text-xl font-semibold mb-5">
          Edit User
        </h2>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >

          {/* NAME */}
          <div>
            <label className="text-sm text-gray-600">
              Name
            </label>

            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter name"
              className="w-full border p-2 rounded mt-1"
            />
          </div>

          {/* EMAIL */}
          <div>
            <label className="text-sm text-gray-600">
              Email
            </label>

            <input
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter email"
              className="w-full border p-2 rounded mt-1"
            />
          </div>

          {/* ROLE */}
          <div>
            <label className="text-sm text-gray-600">
              Role
            </label>

            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              className="w-full border p-2 rounded mt-1"
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
              <option value="accountant">Accountant</option>
              <option value="accountant">Staff</option>

            </select>
          </div>

          {/* PASSWORD */}
          <div>
            <label className="text-sm text-gray-600">
              New Password
            </label>

            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter new password"
              className="w-full border p-2 rounded mt-1"
            />
          </div>

          {/* STATUS */}
          <div className="flex justify-between items-center">

            <span className="text-sm text-gray-700">
              Status
            </span>

            <button
              type="button"
              onClick={toggleStatus}
              className={`w-14 h-7 rounded-full transition ${
                form.status === "Active"
                  ? "bg-green-500"
                  : "bg-gray-300"
              }`}
            >
              <div
                className={`h-6 w-6 bg-white rounded-full shadow-md transform transition ${
                  form.status === "Active"
                    ? "translate-x-7"
                    : "translate-x-1"
                }`}
              />
            </button>

          </div>

          {/* ACTION BUTTONS */}
          <div className="flex justify-end gap-3 pt-4">

            <button
              type="button"
              onClick={onClose}
              className="border px-4 py-2 rounded-lg"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg"
            >
              Save
            </button>

          </div>

        </form>

      </div>

    </div>
  );
}