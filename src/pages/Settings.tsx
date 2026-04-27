import { useState } from "react";
import SystemSettings from "../components/settings/SystemSettings";
import UserManagement from "../components/settings/UserManagement";
import RolesPermissions from "../components/settings/RolesPermissions";

type TabType = "system" | "users" | "roles";

function Settings() {
  const [activeTab, setActiveTab] = useState<TabType>("roles");

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* 🔹 Sidebar */}
      <div className="w-64 bg-white border-r p-5">
        <h2 className="text-lg font-semibold mb-6">Settings</h2>

        <div className="space-y-2">
          <button
            onClick={() => setActiveTab("users")}
            className={`w-full text-left px-3 py-2 rounded-md transition ${
              activeTab === "users"
                ? "bg-blue-100 text-blue-600 font-medium"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            User Management
          </button>

          <button
            onClick={() => setActiveTab("roles")}
            className={`w-full text-left px-3 py-2 rounded-md transition ${
              activeTab === "roles"
                ? "bg-blue-100 text-blue-600 font-medium"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            Roles & Permissions
          </button>

          <button
            onClick={() => setActiveTab("system")}
            className={`w-full text-left px-3 py-2 rounded-md transition ${
              activeTab === "system"
                ? "bg-blue-100 text-blue-600 font-medium"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            System Settings
          </button>
        </div>
      </div>

      {/* 🔹 Right Content */}
      <div className="flex-1 p-6">
        {/* Header */}
        <h1 className="text-2xl font-semibold text-gray-800">
          {activeTab === "users" && "User Management"}
          {activeTab === "roles" && "Roles & Permissions"}
          {activeTab === "system" && "System Settings"}
        </h1>

        <p className="text-gray-500 mt-1 mb-6">
          {activeTab === "roles" &&
            "Manage access for each role in the system"}
          {activeTab === "users" &&
            "Manage users and their roles"}
          {activeTab === "system" &&
            "Configure system-wide settings"}
        </p>

        {/* Content Card */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          {activeTab === "users" && <UserManagement />}
          {activeTab === "roles" && <RolesPermissions />}
          {activeTab === "system" && <SystemSettings />}
        </div>
      </div>
    </div>
  );
}

export default Settings;