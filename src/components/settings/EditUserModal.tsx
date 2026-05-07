import { useState } from "react";

type Props = {
  user: any;
  onClose: () => void;
  onSave: (data: any) => void;
};

export default function EditUserModal({ user, onClose, onSave }: Props) {
  const [form, setForm] = useState({
    name: user.name || "",
    email: user.email || "",
    role: user.role || "",
    password: "",
    status: user.status === "Active",
  });

  // ✅ handle input change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // ✅ toggle status
  const toggleStatus = () => {
    setForm((prev) => ({ ...prev, status: !prev.status }));
  };

  // ✅ submit form
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); // 🔥 IMPORTANT

    onSave({
      name: form.name,
      email: form.email,
      role: form.role,
      password: form.password,
      status: form.status ? "Active" : "Inactive",
    });
  };

  return (
    <div className="fixed inset-0 bg-black/30 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-xl w-[400px]">

        <h2 className="text-lg font-semibold mb-4">Edit User</h2>

        {/* ✅ FORM START */}
        <form onSubmit={handleSubmit} className="space-y-4">

          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Name"
            className="w-full border p-2 rounded"
          />

          <input
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Email"
            className="w-full border p-2 rounded"
          />

          <input
            name="role"
            value={form.role}
            onChange={handleChange}
            placeholder="Role"
            className="w-full border p-2 rounded"
          />

          <input
            name="password"
            type="password"
            placeholder="New password"
            onChange={handleChange}
            className="w-full border p-2 rounded"
          />

          {/* STATUS TOGGLE */}
          <div className="flex justify-between items-center">
            <span>Status</span>
            <button
              type="button"
              onClick={toggleStatus}
              className={`w-12 h-6 rounded-full ${
                form.status ? "bg-green-500" : "bg-gray-300"
              }`}
            />
          </div>

          {/* ACTIONS */}
          <div className="flex justify-end gap-3 mt-5">
            <button
              type="button"
              onClick={onClose}
              className="border px-4 py-2 rounded"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded"
            >
              Save
            </button>
          </div>

        </form>
        {/* ✅ FORM END */}

      </div>
    </div>
  );
} 