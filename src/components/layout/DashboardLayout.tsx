import {
  Bell,
  BookOpen,
  ChevronDown,
  FileText,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  Menu,
  ReceiptIndianRupee,
  Settings,
  Tag,
  UsersRound,
} from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { logoutUser } from '../../features/auth/authSlice'
import { permissions } from '../../features/auth/permissions'
import { getAvatarInitials } from '../../services/schoolApi'
import axiosInstance from '../../services/axiosInstance'
import { useSchoolBranding } from '../../features/settings/schoolBranding'

type PartialPaymentReminder = {
  assignmentId: string
  studentName: string
  admissionNumber: string
  className: string
  section: string
  amountDue: number
  paymentProgressPercent: number
  daysSinceLastPayment: number
}

type PartialPaymentReminderResponse = {
  success?: boolean
  data?: {
    items?: Partial<PartialPaymentReminder>[]
    count?: number
    reminderDays?: number
  }
}

const navItems = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: <LayoutDashboard />,
    permission: permissions.reports.read,
  },
  {
    label: 'Class Management',
    path: '/class-management',
    icon: <BookOpen />,
    permission: permissions.classes.read,
  },
  {
    label: 'Fee Management',
    icon: <IndianRupee />,
    permission: permissions.feeComponents.read,
    children: [
      {
        label: 'Fee Components',
        path: '/fee-components',
        permission: permissions.feeComponents.read,
      },
      {
        label: 'Fee Structures',
        path: '/fee-structures',
        permission: permissions.feeComponents.read,
      },
    ],
  },
  {
    label: 'Students',
    path: '/students',
    icon: <UsersRound />,
    permission: permissions.students.read,
  },
  {
    label: 'Fee Collection',
    path: '/fee-collection',
    icon: <ReceiptIndianRupee />,
    permission: permissions.payments.create,
  },
  {
    label: 'Discounts',
    path: '/discounts',
    icon: <Tag />,
    permission: permissions.discounts.read,
  },
  {
    label: 'Reports',
    path: '/reports',
    icon: <FileText />,
    permission: permissions.reports.read,
  },
  {
    label: 'Settings',
    path: '/settings',
    icon: <Settings />,
    permission: permissions.settings.read,
  },
]

export default function DashboardLayout({
  title,
  subtitle,
  ExtraButtons,
  children,
}: {
  title: string
  subtitle?: string
  ExtraButtons?: ReactNode
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [feeDropdownOpen, setFeeDropdownOpen] = useState(false)
  const [reminderOpen, setReminderOpen] = useState(false)
  const [reminderItems, setReminderItems] = useState<PartialPaymentReminder[]>([])
  const [reminderCount, setReminderCount] = useState(0)
  const [reminderDays, setReminderDays] = useState(30)

  const profileRef = useRef<HTMLDivElement>(null)
  const reminderRef = useRef<HTMLDivElement>(null)

  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { schoolName, logoUrl } = useSchoolBranding()

  const user = useAppSelector((state) => state.auth.user)

  const userName = user?.name || 'User'
  const userEmail = user?.email || ''
  const userRole = user?.role || 'User'
  const userPermissions = user?.permissions ?? []

  const initials = getAvatarInitials(userName || userEmail) || 'U'

  const visibleNavItems = navItems.filter(
    (item) =>
      userPermissions.includes('*') ||
      userPermissions.includes(item.permission),
  )

  const canReadReports =
    userPermissions.includes('*') ||
    userPermissions.includes(permissions.reports.read)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false)
      }

      if (reminderRef.current && !reminderRef.current.contains(e.target as Node)) {
        setReminderOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)

    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    if (!canReadReports) {
      setReminderItems([])
      setReminderCount(0)
      return
    }

    let ignore = false

    async function loadReminders() {
      try {
        const response = await axiosInstance.get<PartialPaymentReminderResponse>(
          '/reports/partial-payment-reminders',
          { params: { limit: 10 } },
        )
        if (ignore) return

        const payload = response.data.data
        const items = Array.isArray(payload?.items)
          ? payload.items.map((item, index) => ({
              assignmentId: String(item.assignmentId || `reminder-${index}`),
              studentName: String(item.studentName || 'Unknown Student'),
              admissionNumber: String(item.admissionNumber || ''),
              className: String(item.className || 'N/A'),
              section: String(item.section || ''),
              amountDue: Number(item.amountDue || 0),
              paymentProgressPercent: Number(item.paymentProgressPercent || 0),
              daysSinceLastPayment: Number(item.daysSinceLastPayment || 0),
            }))
          : []

        setReminderItems(items)
        setReminderCount(Number(payload?.count || items.length))
        setReminderDays(Number(payload?.reminderDays || 30))
      } catch {
        if (!ignore) {
          setReminderItems([])
          setReminderCount(0)
        }
      }
    }

    void loadReminders()

    return () => {
      ignore = true
    }
  }, [canReadReports])

  return (
    <div className="h-screen overflow-hidden bg-[#f7f7f8] text-[#111827]">
      <div className="grid h-full grid-cols-1 lg:grid-cols-[220px_1fr]">
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-[220px] border-r border-[#e6e8ee] bg-[#fbfbfc] transition-transform duration-300 lg:static lg:translate-x-0 ${
            open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="flex h-full flex-col">
            <div className="flex h-[64px] items-center gap-3 border-b border-[#eef0f4] px-4 text-[14px] font-semibold text-[#111827]">
              <img
                src={logoUrl}
                alt={schoolName || 'School logo'}
                className="h-10 w-10 shrink-0 object-contain"
              />
              <span className="min-w-0 truncate">
                {schoolName || 'SchoolFee Admin'}
              </span>
            </div>

            <nav className="flex-1 space-y-1 px-3 py-4">
              {visibleNavItems.map((item) => {
                if (item.children) {
                  const visibleChildren = item.children.filter(
                    (child) =>
                      userPermissions.includes('*') ||
                      userPermissions.includes(child.permission),
                  )

                  if (!visibleChildren.length) return null

                  return (
                    <div key={item.label}>
                      <button
                        type="button"
                        onClick={() =>
                          setFeeDropdownOpen((prev) => !prev)
                        }
                        className="flex h-9 w-full items-center justify-between rounded-md px-3 text-[12px] font-medium text-[#4b5563] transition hover:bg-[#f3f4f6] hover:text-[#111827]"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-4 w-4 items-center justify-center text-[11px]">
                            {item.icon}
                          </span>

                          <span>{item.label}</span>
                        </div>

                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform duration-200 ${
                            feeDropdownOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {feeDropdownOpen && (
                        <div className="mt-1 space-y-1 pl-6">
                          {visibleChildren.map((child) => (
                            <NavLink
                              key={child.path}
                              to={child.path}
                              onClick={() => setOpen(false)}
                              className={({ isActive }) =>
                                `flex h-8 items-center rounded-md px-3 text-[11px] font-medium transition ${
                                  isActive
                                    ? 'bg-[#edf3ff] text-[#2f66e0]'
                                    : 'text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#111827]'
                                }`
                              }
                            >
                              {child.label}
                            </NavLink>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                }

                return (
                  <NavLink
                    key={item.path}
                    to={item.path!}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      `flex h-9 items-center gap-3 rounded-md px-3 text-[12px] font-medium transition ${
                        isActive
                          ? 'bg-[#edf3ff] text-[#2f66e0]'
                          : 'text-[#4b5563] hover:bg-[#f3f4f6] hover:text-[#111827]'
                      }`
                    }
                  >
                    <span className="flex h-4 w-4 items-center justify-center text-[11px]">
                      {item.icon}
                    </span>

                    <span>{item.label}</span>
                  </NavLink>
                )
              })}
            </nav>
          </div>
        </aside>

        {open && (
          <div
            className="fixed inset-0 z-30 bg-black/20 lg:hidden"
            onClick={() => setOpen(false)}
          />
        )}

        <div className="grid min-h-0 grid-rows-[64px_1fr]">
          <header className="sticky top-0 z-20 flex h-[64px] items-center justify-between border-b border-[#e6e8ee] bg-[#fbfbfc] px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setOpen(true)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#e5e7eb] bg-white text-[#4b5563] lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-2 lg:hidden">
                <img
                  src={logoUrl}
                  alt={schoolName || 'School logo'}
                  className="h-9 w-9 object-contain"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative" ref={reminderRef}>
                <button
                  type="button"
                  onClick={() => setReminderOpen((value) => !value)}
                  className="relative flex h-9 w-9 items-center justify-center rounded-md text-[#6b7280] transition hover:bg-[#f3f4f6]"
                  aria-label="Partial payment reminders"
                >
                  <Bell className="h-4 w-4" />

                  {reminderCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-[#ef4444] px-1 text-[9px] font-semibold leading-none text-white">
                      {reminderCount > 9 ? '9+' : reminderCount}
                    </span>
                  )}
                </button>

                {reminderOpen && (
                  <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-[340px] overflow-hidden rounded-xl border border-[#e5e7eb] bg-white shadow-lg shadow-black/[0.08]">
                    <div className="border-b border-[#f0f0f0] px-4 py-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[12px] font-semibold text-[#111827]">
                            Partial Payment Reminders
                          </p>
                          <p className="mt-1 text-[10px] text-[#9ca3af]">
                            No payment for {reminderDays} days
                          </p>
                        </div>
                        {reminderCount > 0 && (
                          <span className="rounded-full bg-[#fff0d4] px-2 py-1 text-[10px] font-semibold text-[#b45309]">
                            {reminderCount}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="max-h-[320px] overflow-y-auto p-2">
                      {reminderItems.length > 0 ? (
                        reminderItems.map((item) => (
                          <button
                            key={item.assignmentId}
                            type="button"
                            onClick={() => {
                              setReminderOpen(false)
                              navigate('/fee-collection')
                            }}
                            className="block w-full rounded-lg px-3 py-2.5 text-left transition hover:bg-[#f9fafb]"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="truncate text-[12px] font-semibold text-[#111827]">
                                  {item.studentName}
                                </p>
                                <p className="mt-1 truncate text-[10px] text-[#9ca3af]">
                                  {item.admissionNumber || 'No ID'} | {item.className}
                                  {item.section ? `-${item.section}` : ''}
                                </p>
                              </div>
                              <span className="shrink-0 text-[10px] font-semibold text-[#ef4444]">
                                Rs {item.amountDue.toLocaleString('en-IN')}
                              </span>
                            </div>
                            <div className="mt-2 flex items-center justify-between text-[10px] text-[#9ca3af]">
                              <span>{item.paymentProgressPercent.toFixed(1)}% paid</span>
                              <span>{item.daysSinceLastPayment} days silent</span>
                            </div>
                          </button>
                        ))
                      ) : (
                        <div className="px-4 py-8 text-center">
                          <p className="text-[12px] font-medium text-[#111827]">
                            No reminders right now
                          </p>
                          <p className="mt-1 text-[10px] text-[#9ca3af]">
                            Partial payments are inside the current reminder window.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-lg bg-white px-2 py-1.5 transition hover:border-[#d1d5db] hover:bg-[#f9fafb]"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#7c5cff] text-[10px] font-semibold text-white">
                    {initials}
                  </span>

                  <span className="hidden text-[12px] font-medium text-[#111827] sm:block">
                    {userName}
                  </span>

                  <ChevronDown
                    className={`h-3.5 w-3.5 text-[#9ca3af] transition-transform duration-200 ${
                      profileOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-[220px] overflow-hidden rounded-xl border border-[#e5e7eb] bg-white shadow-lg shadow-black/[0.08]">
                    <div className="border-b border-[#f0f0f0] px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#7c5cff] text-[11px] font-semibold text-white">
                          {initials}
                        </span>

                        <div className="min-w-0">
                          <p className="truncate text-[12px] font-semibold text-[#111827]">
                            {userName}
                          </p>

                          <p className="truncate text-[11px] text-[#9ca3af]">
                            {userEmail}
                          </p>
                        </div>
                      </div>

                      <div className="mt-2.5">
                        <span className="inline-flex items-center rounded-full bg-[#edf3ff] px-2 py-0.5 text-[10px] font-medium text-[#2f66e0]">
                          {userRole}
                        </span>
                      </div>
                    </div>

                    <div className="p-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false)
                          void dispatch(logoutUser())
                        }}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[12px] font-medium text-[#dc2626] transition hover:bg-[#fef2f2]"
                      >
                        <LogOut className="h-3.5 w-3.5" />

                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>

          <main className="min-h-0 overflow-y-auto px-4 py-5 sm:px-6">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h1 className="text-[28px] font-semibold leading-none tracking-[-0.02em] text-[#111827]">
                  {title}
                </h1>

                {subtitle && (
                  <p className="mt-2 text-[11px] text-[#9ca3af]">
                    {subtitle}
                  </p>
                )}
              </div>

              <div>{ExtraButtons}</div>
            </div>

            {children}
          </main>
        </div>
      </div>
    </div>
  )
}
