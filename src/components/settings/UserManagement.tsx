import { useEffect, useState } from "react";
import { getUsers } from "../../api/settings";
import { Pencil, Trash2, Search, Save, User, ShieldCheck, Settings } from "lucide-react";

function UserManagement() {
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  /* ✅ LOAD USERS */
  useEffect(() => {
    getUsers().then((res: any) => {
      // Adjusted to handle the backend data structure we updated earlier
      setUsers(res?.data || res);
    });
  }, []);

  /* ✅ SAFE FILTER */
  const filteredUsers = users.filter((u) => {
    const name = u.fullName?.toLowerCase() || u.name?.toLowerCase() || "";
    const email = u.email?.toLowerCase() || "";
    const searchText = search.toLowerCase();
    return name.includes(searchText) || email.includes(searchText);
  });

  return (
    <div className="p-2">
      {/* 1. Navigation Tabs (Exact design from Image 2) */}
      <div className="flex gap-8 border-b border-gray-200 mb-6">
        <button className="flex items-center gap-2 pb-3 text-blue-600 border-b-2 border-blue-600 font-medium">
          <User size={18} /> User Management
        </button>
        <button className="flex items-center gap-2 pb-3 text-gray-500 hover:text-gray-700 font-medium">
          <ShieldCheck size={18} /> Roles & Permissions
        </button>
        <button className="flex items-center gap-2 pb-3 text-gray-500 hover:text-gray-700 font-medium">
          <Settings size={18} /> System Settings
        </button>
      </div>

      {/* 2. Search and Add Button */}
      <div className="flex justify-between items-center mb-6">
        <div className="relative w-80">
          <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search by name or email"
            className="border border-gray-300 pl-10 pr-4 py-2 rounded-lg w-full focus:outline-none focus:ring-1 focus:ring-blue-500"
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium">
          <span className="text-xl leading-none">+</span> Add User
        </button>
      </div>

      {/* 3. Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="text-sm text-gray-500 border-b border-gray-200">
              <th className="py-3 px-4 font-medium">Name</th>
              <th className="py-3 px-4 font-medium">Email Address</th>
              <th className="py-3 px-4 font-medium">Role</th>
              <th className="py-3 px-4 font-medium">Status</th>
              <th className="py-3 px-4 font-medium">Last Login</th>
              <th className="py-3 px-4 font-medium">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <tr key={user._id || user.id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-4 font-medium text-gray-900">{user.fullName || user.name}</td>
                  <td className="py-4 px-4 text-gray-600">{user.email}</td>
                  
                  {/* Role Column (Purple/Blue Badges) */}
                  <td className="py-4 px-4">
                    <span
                      className={`px-3 py-1 rounded-md text-xs font-semibold border ${
                        user.roleId?.name === "Admin" || user.role === "Admin"
                          ? "bg-purple-50 text-purple-600 border-purple-100"
                          : "bg-blue-50 text-blue-600 border-blue-100"
                      }`}
                    >
                      {user.roleId?.name || user.role || "Staff"}
                    </span>
                  </td>

                  {/* Status Column */}
                  <td className="py-4 px-4">
                    <span className={`flex items-center gap-2 text-sm ${user.isActive || user.status === "Active" ? "text-green-600" : "text-gray-500"}`}>
                      <span className={`w-2 h-2 rounded-full ${user.isActive || user.status === "Active" ? "bg-green-500" : "bg-gray-400"}`} />
                      {user.isActive || user.status === "Active" ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td className="py-4 px-4 text-gray-500 text-sm">
                    {user.lastLoginAt || user.lastLogin || "—"}
                  </td>

                  {/* Actions (Simple icons from Image 2) */}
                  <td className="py-4 px-4">
                    <div className="flex gap-4 text-gray-400">
                      <Pencil className="w-5 h-5 cursor-pointer hover:text-blue-600 transition-colors" />
                      <Trash2 className="w-5 h-5 cursor-pointer hover:text-red-500 transition-colors" />
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="text-center py-10 text-gray-400">
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 4. Footer (Exact text and button from Image 2) */}
      <div className="mt-10 pt-6 border-t border-gray-200 flex justify-between items-center">
        <p className="text-gray-400 text-sm italic">Changes are saved automatically</p>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg flex items-center gap-2 shadow-lg shadow-blue-100 transition-all font-medium">
          <Save size={18} />
          Save Changes
        </button>
      </div>
    </div>
  );
}

export default UserManagement;