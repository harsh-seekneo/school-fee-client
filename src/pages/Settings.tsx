import { useState } from "react";
import SystemSettings from "../components/settings/SystemSettings";
import UserManagement from "../components/settings/UserManagement";
import RolesPermissions from "../components/settings/RolesPermissions";
import { Users, ShieldCheck, Settings as SettingsIcon } from "lucide-react";

type TabType = "system" | "users" | "roles";

function Settings() {
  const [activeTab, setActiveTab] = useState<TabType>("users");

  return (
    <div className="flex min-h-screen bg-gray-100">
      
      {/* ================= SIDEBAR ================= */}
      <div className="w-64 bg-white border-r px-6 py-8">
        <h2 className="text-lg font-semibold mb-6">Settings</h2>

        <div className="space-y-2">
          
          {/* USERS */}
          <button
            onClick={() => setActiveTab("users")}
            className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg transition ${
              activeTab === "users"
                ? "bg-blue-100 text-blue-600 font-medium"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <Users size={18} />
            User Management
          </button>

          {/* ROLES */}
          <button
            onClick={() => setActiveTab("roles")}
            className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg transition ${
              activeTab === "roles"
                ? "bg-blue-100 text-blue-600 font-medium"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <ShieldCheck size={18} />
            Roles & Permissions
          </button>

          {/* SYSTEM */}
          <button
            onClick={() => setActiveTab("system")}
            className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg transition ${
              activeTab === "system"
                ? "bg-blue-100 text-blue-600 font-medium"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <SettingsIcon size={18} />
            System Settings
          </button>

        </div>
      </div>

      {/* ================= CONTENT ================= */}
      <div className="flex-1 w-full">
        
        {/* CENTERED CONTENT WRAPPER */}
        <div className="max-w-7xl mx-auto p-8">
          
          {/* HEADER */}
          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-gray-800">
              {activeTab === "users" && "User Management"}
              {activeTab === "roles" && "Roles & Permissions"}
              {activeTab === "system" && "System Settings"}
            </h1>

            <p className="text-gray-500 mt-1">
              {activeTab === "roles" &&
                "Manage access for each role in the system"}
              {activeTab === "users" &&
                "Manage users and assign roles"}
              {activeTab === "system" &&
                "Configure system-wide settings"}
            </p>
          </div>

          {/* CONTENT CARD */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
            {activeTab === "users" && <UserManagement />}
            {activeTab === "roles" && <RolesPermissions />}
            {activeTab === "system" && <SystemSettings />}
          </div>

        </div>
      </div>
    </div>
  );
}

export default Settings;