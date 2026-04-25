import { type ReactNode, useEffect, useState } from 'react'
import DashboardLayout from '../components/layout/DashboardLayout'
import SystemSettings from '../components/settings/SystemSettings'

import {
  getHealth,
  listUsers,
  type HealthStatus,
  type UserRecord,
} from '../services/schoolApi'

export default function SettingsConnected() {
  const [health, setHealth] = useState<HealthStatus | null>(null)
  const [users, setUsers] = useState<UserRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [activeTab, setActiveTab] = useState<'users' | 'roles' | 'system'>('users')

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true)
        setError(null)

        const [healthStatus, userList] = await Promise.all([
          getHealth(),
          listUsers(),
        ])

        setHealth(healthStatus)
        setUsers(userList)
      } catch (err: unknown) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load backend settings data.'
        )
      } finally {
        setIsLoading(false)
      }
    }

    void loadData()
  }, [])

  return (
    <DashboardLayout
      title="Settings"
      subtitle="Manage users and system configuration"
    >
      <div className="space-y-5">

        {/* 🔥 TABS */}
        <div className="flex gap-4 border-b border-[#e5e7eb]">
          {['users', 'roles', 'system'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as 'users' | 'roles' | 'system')}
              className={`px-4 py-2 text-sm capitalize ${
                activeTab === tab
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-500'
              }`}
            >
              {tab === 'users' && 'User Management'}
              {tab === 'roles' && 'Roles & Permissions'}
              {tab === 'system' && 'System Settings'}
            </button>
          ))}
        </div>

        {/* ================= USERS TAB ================= */}
        {activeTab === 'users' && (
          <>
            {/* ERROR */}
            {error && (
              <div className="rounded-lg border border-[#fed7aa] bg-[#fff7ed] px-4 py-3 text-[12px] text-[#c2410c]">
                {error}
              </div>
            )}

            {/* USERS TABLE ONLY */}
            <section className="rounded-xl border bg-white">
              <div className="border-b px-4 py-3 flex justify-between items-center">
                <h2 className="text-sm font-semibold">Users</h2>

                <button className="bg-blue-600 text-white px-3 py-1 rounded text-sm">
                  + Add User
                </button>
              </div>

              <div className="p-3">
                <input
                  placeholder="Search users..."
                  className="border p-2 rounded w-full mb-3"
                />

                <div className="overflow-x-auto">
                  <table className="min-w-full text-left">
                    <thead>
                      <tr className="text-xs text-gray-500">
                        <th className="px-4 py-2">Name</th>
                        <th className="px-4 py-2">Email</th>
                        <th className="px-4 py-2">Role</th>
                        <th className="px-4 py-2">Status</th>
                        <th className="px-4 py-2">Last Login</th>
                        <th className="px-4 py-2">Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {isLoading ? (
                        <TableMessage message="Loading users..." colSpan={6} />
                      ) : users.length > 0 ? (
                        users.map((user) => (
                          <tr key={user.id || user.email}>
                            <td className="px-4 py-2">{user.name}</td>
                            <td className="px-4 py-2">{user.email}</td>
                            <td className="px-4 py-2">{user.role}</td>

                            <td className="px-4 py-2">
                              <span
                                className={`px-2 py-1 rounded text-xs ${
                                  user.status.toLowerCase() === 'active'
                                    ? 'bg-green-100 text-green-600'
                                    : 'bg-gray-100 text-gray-500'
                                }`}
                              >
                                {user.status}
                              </span>
                            </td>

                            <td className="px-4 py-2">
                              {user.lastLogin || '—'}
                            </td>

                            <td className="px-4 py-2 whitespace-nowrap">
                              <div className="flex gap-3">
                                <button>✎</button>
                                <button>🗑️</button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <TableMessage message="No users found." colSpan={6} />
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </>
        )}

        {/* ================= ROLES TAB ================= */}
        {activeTab === 'roles' && (
          <div className="p-4 bg-white rounded-xl border">
            <h2 className="text-lg font-semibold">Roles & Permissions</h2>
            <p className="text-sm text-gray-500">Coming next...</p>
          </div>
        )}

        {/* ================= SYSTEM TAB ================= */}
        {activeTab === 'system' && <SystemSettings />}
      </div>
    </DashboardLayout>
  )
}

/* ================= COMPONENTS ================= */

function TableMessage({
  message,
  colSpan,
}: {
  message: string
  colSpan: number
}) {
  return (
    <tr>
      <td colSpan={colSpan} className="p-4 text-center text-sm text-gray-400">
        {message}
      </td>
    </tr>
  )
}