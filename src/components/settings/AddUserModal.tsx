import { useEffect, useState } from "react";
import { createUser, listRoles } from "../../services/schoolApi";

type Props = {
  onClose: () => void;
  onSuccess: () => void;
};

type Role = {
  _id: string;
  name: string;
};

export default function AddUserModal({ onClose, onSuccess }: Props) {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    roleId: "",
    isActive: true,
  });

  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);

  // ================= LOAD ROLES =================
  useEffect(() => {

const fetchRoles = async () => {
  try {
    const res = await listRoles();
    setRoles(Array.isArray(res) ? res : []);
  } catch (err) {
    console.error("❌ Failed to load roles", err);
  }
};

    fetchRoles();
  }, []);

  // ================= HANDLE CHANGE =================
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ================= SUBMIT =================
const handleSubmit = async () => {
  console.log("🔥 SUBMIT CLICKED:", form);

  if (
    !form.fullName?.trim() ||
    !form.email?.trim() ||
    !form.password?.trim() ||
    !form.roleId
  ) {
    alert("Please fill all required fields");
    return;
  }

  try {
    setLoading(true);

    const payload = {
      fullName: form.fullName.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
      roleId: form.roleId,
      isActive: Boolean(form.isActive),
    };

    console.log("📦 CLEAN PAYLOAD:", payload);

    await createUser(payload);

    onSuccess();
    onClose();
  } catch (err: any) {
    console.error("❌ CREATE USER ERROR:", err?.response?.data || err);
    alert(err?.response?.data?.message || "User creation failed");
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl p-8 relative">

        {/* CLOSE */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 text-gray-400 hover:text-gray-600 text-lg"
        >
          ✕
        </button>

        {/* TITLE */}
        <h2 className="text-xl font-semibold mb-6">
          Add New User
        </h2>

        {/* FORM */}
        <div className="space-y-5">

          {/* FULL NAME */}
          <input
            name="fullName"
            placeholder="Full Name"
            value={form.fullName}
            className="w-full border px-4 py-2.5 rounded-lg"
            onChange={handleChange}
          />

          {/* EMAIL */}
          <input
            name="email"
            placeholder="user@email.com"
            value={form.email}
            className="w-full border px-4 py-2.5 rounded-lg"
            onChange={handleChange}
          />

          {/* PASSWORD */}
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            className="w-full border px-4 py-2.5 rounded-lg"
            onChange={handleChange}
          />

{/* ROLE DROPDOWN */}
<select
  name="roleId"
  value={form.roleId}
  onChange={handleChange}
  className="w-full border px-4 py-2.5 rounded-lg"
>
  <option value="">
    Select Role
  </option>

{roles
  .filter((role) => {
    const roleName =
      role.name?.toLowerCase();

    return (
      roleName === "admin" ||
      roleName === "accountant" ||
      roleName === "staff"
    );
  })
  .map((role) => (
    <option
      key={role._id}
      value={role._id}
    >
      {role.name
        .toLowerCase()
        .replace(/\b\w/g, (c) =>
          c.toUpperCase()
        )}
    </option>
  ))}
</select>

          {/* STATUS TOGGLE */}
          <div className="flex items-center justify-between pt-2">
            <span className="text-gray-700">
              Active Status
            </span>

            <div
              onClick={() =>
                setForm((prev) => ({
                  ...prev,
                  isActive: !prev.isActive,
                }))
              }
              className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer ${
                form.isActive
                  ? "bg-green-500"
                  : "bg-gray-300"
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow transform transition ${
                  form.isActive
                    ? "translate-x-6"
                    : ""
                }`}
              />
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="flex justify-end gap-3 mt-8">
          <button
            onClick={onClose}
            className="px-5 py-2.5 border rounded-lg"
          >
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="bg-blue-600 text-white px-6 py-2.5 rounded-lg disabled:opacity-50"
          >
            {loading ? "Adding..." : "Add User"}
          </button>
        </div>
      </div>
    </div>
  );
}