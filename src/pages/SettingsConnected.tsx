import { type ReactNode, useEffect, useMemo, useState } from 'react'
import { Shield, UserCog, Wifi } from 'lucide-react'
import DashboardLayout from '../components/layout/DashboardLayout'
import {
  getHealth,
  listRoles,
  listUsers,
  type HealthStatus,
  type RoleRecord,
  type UserRecord,
} from '../services/schoolApi'

export default function SettingsConnected() {
  const [health, setHealth] = useState<HealthStatus | null>(null)
  const [roles, setRoles] = useState<RoleRecord[]>([])
  const [users, setUsers] = useState<UserRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true)
        setError(null)
        const [healthStatus, roleList, userList] = await Promise.all([
          getHealth(),
          listRoles(),
          listUsers(),
        ])
        setHealth(healthStatus)
        setRoles(roleList)
        setUsers(userList)
      } catch (loadError: unknown) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'Unable to load backend settings data.',
        )
      } finally {
        setIsLoading(false)
      }
    }

    void loadData()
  }, [])

  const activeUsers = useMemo(() => {
    return users.filter((user) => user.status.toLowerCase() === 'active').length
  }, [users])

  return (
    <DashboardLayout
      title="Settings"
      subtitle="Backend-aligned user, role, and health information"
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <SummaryCard
            icon={<Wifi className="h-4 w-4 text-[#2563eb]" />}
            title="Backend Health"
            value={health?.status || (isLoading ? 'Loading...' : 'Unknown')}
            subtitle={health?.message || 'Live connection status'}
          />
          <SummaryCard
            icon={<Shield className="h-4 w-4 text-[#16a34a]" />}
            title="Roles"
            value={String(roles.length)}
            subtitle="Loaded from /api/v1/roles"
          />
          <SummaryCard
            icon={<UserCog className="h-4 w-4 text-[#7c3aed]" />}
            title="Users"
            value={`${activeUsers}/${users.length}`}
            subtitle="Active users"
          />
        </div>

        {error && (
          <div className="rounded-lg border border-[#fed7aa] bg-[#fff7ed] px-4 py-3 text-[12px] text-[#c2410c]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <section className="rounded-xl border border-[#e8e8ee] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
            <div className="border-b border-[#f0f1f4] px-4 py-3">
              <h2 className="text-[14px] font-semibold text-[#111827]">Roles</h2>
            </div>
            <div className="divide-y divide-[#f3f4f6]">
              {isLoading ? (
                <EmptyState message="Loading roles..." />
              ) : roles.length > 0 ? (
                roles.map((role) => (
                  <div key={role.id || role.name} className="px-4 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[12px] font-semibold text-[#111827]">
                          {role.name}
                        </p>
                        <p className="mt-1 text-[11px] text-[#6b7280]">
                          {role.description || 'No description provided.'}
                        </p>
                      </div>
                      <span className="rounded-full bg-[#eef2ff] px-2.5 py-1 text-[10px] font-medium text-[#4f46e5]">
                        {role.status}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <EmptyState message="No roles returned by the backend." />
              )}
            </div>
          </section>

          <section className="rounded-xl border border-[#e8e8ee] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
            <div className="border-b border-[#f0f1f4] px-4 py-3">
              <h2 className="text-[14px] font-semibold text-[#111827]">Users</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left">
                <thead>
                  <tr className="border-b border-[#eef0f4] bg-[#fcfcfd] text-[11px] text-[#6b7280]">
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">Email</th>
                    <th className="px-4 py-3 font-medium">Role</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <TableMessage message="Loading users..." />
                  ) : users.length > 0 ? (
                    users.map((user) => (
                      <tr
                        key={user.id || user.email}
                        className="border-b border-[#f3f4f6] text-[12px] text-[#111827] last:border-b-0"
                      >
                        <td className="px-4 py-3.5 font-medium">{user.name}</td>
                        <td className="px-4 py-3.5">{user.email}</td>
                        <td className="px-4 py-3.5">{user.role}</td>
                        <td className="px-4 py-3.5">
                          <span className="rounded-full bg-[#ecfdf3] px-2.5 py-1 text-[10px] font-medium text-[#16a34a]">
                            {user.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <TableMessage message="No users returned by the backend." />
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </DashboardLayout>
  )
}

function SummaryCard({
  icon,
  title,
  value,
  subtitle,
}: {
  icon: ReactNode
  title: string
  value: string
  subtitle: string
}) {
  return (
    <div className="rounded-xl border border-[#e8e8ee] bg-white px-4 py-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div className="mb-3 flex items-start justify-between">
        <p className="text-[10px] font-medium text-[#9ca3af]">{title}</p>
        {icon}
      </div>
      <p className="text-[26px] font-semibold leading-none tracking-[-0.03em] text-[#111827]">
        {value}
      </p>
      <p className="mt-2 text-[11px] text-[#6b7280]">{subtitle}</p>
    </div>
  )
}

function EmptyState({ message }: { message: string }) {
  return <div className="px-4 py-10 text-center text-[12px] text-[#9ca3af]">{message}</div>
}

function TableMessage({ message }: { message: string }) {
  return (
    <tr>
      <td colSpan={4} className="px-4 py-10 text-center text-[12px] text-[#9ca3af]">
        {message}
      </td>
    </tr>
  )
}
