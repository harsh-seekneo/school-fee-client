import { useState } from 'react'
import SystemSettings from '../components/settings/SystemSettings'
import UserManagement from '../components/settings/UserManagement'
import RolesPermissions from '../components/settings/RolesPermissions'


function Settings() {
  const [activeTab, setActiveTab] = useState<'system' | 'users' | 'roles'>('system')

  return (
    <div className="p-5">
      <h1 className="text-xl font-semibold mb-4">Settings</h1>

      {/* Tabs */}
      <div className="flex gap-3 mb-5 border-b pb-2">
        <button
          onClick={() => setActiveTab('users')}
          className={activeTab === 'users' ? 'text-blue-600 font-medium' : 'text-gray-500'}
        >
          User Management
        </button>

        <button
          onClick={() => setActiveTab('roles')}
          className={activeTab === 'roles' ? 'text-blue-600 font-medium' : 'text-gray-500'}
        >
          Roles & Permissions
        </button>

        <button
          onClick={() => setActiveTab('system')}
          className={activeTab === 'system' ? 'text-blue-600 font-medium' : 'text-gray-500'}
        >
          System Settings
        </button>
      </div>

      {/* Content */}
      <div>
        {activeTab === 'users' && <UserManagement />}
        {activeTab === 'roles' && <RolesPermissions />}
        {activeTab === 'system' && <SystemSettings />}
      </div>
    </div>
  )
}

export default Settings