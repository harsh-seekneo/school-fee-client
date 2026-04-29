// ============================================================
// ⚙️ SETTINGS PAGE — Main entry with 3 tabs
// ============================================================

import React, { useState } from 'react';
import { Users, Shield, Settings as SettingsIcon } from 'lucide-react';
import UserManagement from '../components/settings/UserManagement';
import RolesPermissions from '../components/settings/RolesPermissions';
import SystemSettings from '../components/settings/SystemSettings';
import DashboardLayout from '../components/layout/DashboardLayout';
import { permissions } from '../features/auth/permissions';
import { useCan } from '../features/auth/useCan';

// --------------------------
// Tab config
// --------------------------
type TabKey = 'users' | 'roles' | 'system';

interface Tab {
  key: TabKey;
  label: string;
  icon: React.ReactNode;
}

const TABS: Tab[] = [
  {
    key: 'users',
    label: 'User Management',
    icon: <Users size={16} />,
  },
  {
    key: 'roles',
    label: 'Roles & Permissions',
    icon: <Shield size={16} />,
  },
  {
    key: 'system',
    label: 'System Settings',
    icon: <SettingsIcon size={16} />,
  },
];

// --------------------------
// Component
// --------------------------
const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabKey>('users');
  const canReadUsers = useCan(permissions.users.read);
  const canReadPermissions = useCan(permissions.permissions.read);
  const canReadSettings = useCan(permissions.settings.read);
  const visibleTabs = TABS.filter((tab) => {
    if (tab.key === 'users') return canReadUsers;
    if (tab.key === 'roles') return canReadPermissions;
    return canReadSettings;
  });
  const selectedTab = visibleTabs.some((tab) => tab.key === activeTab)
    ? activeTab
    : visibleTabs[0]?.key;

  return (

    <DashboardLayout title='Settings' subtitle='Manage system configuration and user access'>
    <div className="min-h-screen bg-gray-50">

     

      {/* ─── Main Card ─── */}
      <div className="mx-6 mb-6 bg-white border border-gray-200 rounded-2xl overflow-hidden">

        {/* Tab Navigation */}
        <div className="border-b border-gray-200 px-4">
          <nav
            className="flex gap-1"
            role="tablist"
            aria-label="Settings sections"
          >
            {visibleTabs.map((tab) => {
              const isActive = selectedTab === tab.key;
              return (
                <button
                  key={tab.key}
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`tabpanel-${tab.key}`}
                  id={`tab-${tab.key}`}
                  onClick={() => setActiveTab(tab.key)}
                  className={[
                    'flex items-center gap-2 px-4 py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap',
                    isActive
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
                  ].join(' ')}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Panels */}
        <div className="p-6">

          {/* User Management */}
          <div
            role="tabpanel"
            id="tabpanel-users"
            aria-labelledby="tab-users"
            hidden={selectedTab !== 'users'}
          >
            {selectedTab === 'users' && <UserManagement />}
          </div>

          {/* Roles & Permissions */}
          <div
            role="tabpanel"
            id="tabpanel-roles"
            aria-labelledby="tab-roles"
            hidden={selectedTab !== 'roles'}
          >
            {selectedTab === 'roles' && <RolesPermissions />}
          </div>

          {/* System Settings */}
          <div
            role="tabpanel"
            id="tabpanel-system"
            aria-labelledby="tab-system"
            hidden={selectedTab !== 'system'}
          >
            {selectedTab === 'system' && <SystemSettings />}
          </div>

        </div>
      </div>
    </div>
    </DashboardLayout>
  );
};

export default Settings;
