import { useState } from "react";

type Props = {
onClose: () => void;
};

export default function AddUserModal({ onClose }: Props) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "",
    password: "",
    status: true,
  });

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = () => {
    console.log("USER DATA:", form);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white w-[400px] rounded-xl shadow-lg p-6 relative">
        
        {/* CLOSE */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
        >
          ✕
        </button>

        <h2 className="text-lg font-semibold mb-4">Add New User</h2>

        <div className="space-y-3">
          <input
            name="name"
            placeholder="Enter full name"
            className="w-full border p-2 rounded"
            onChange={handleChange}
          />

          <input
            name="email"
            placeholder="user@school.edu"
            className="w-full border p-2 rounded"
            onChange={handleChange}
          />

          <input
            name="role"
            placeholder="Role"
            className="w-full border p-2 rounded"
            onChange={handleChange}
          />

          <input
            type="password"
            name="password"
            placeholder="Enter password"
            className="w-full border p-2 rounded"
            onChange={handleChange}
          />

          {/* STATUS */}
          <div className="flex justify-between items-center">
            <span>Status</span>

            <div
              onClick={() =>
                setForm({ ...form, status: !form.status })
              }
              className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer ${
                form.status ? "bg-green-500" : "bg-gray-300"
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full transform ${
                  form.status ? "translate-x-6" : ""
                }`}
              />
            </div>
          </div>
        </div>

        {/* BUTTONS */}
        <div className="flex justify-end gap-3 mt-5">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded"
          >
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            className="bg-blue-600 text-white px-4 py-2 rounded"
          >
            Add User
          </button>
        </div>
        
      </div>
    </div>
  );
}