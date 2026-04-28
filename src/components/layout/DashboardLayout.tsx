import { Bell, Menu, Search, LogOut, ChevronDown } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { type ReactNode, useState, useRef, useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { logoutUser } from '../../features/auth/authSlice'
import { getAvatarInitials } from '../../services/schoolApi'

const navItems = [
  { label: 'Dashboard', path: '/dashboard', icon: '◫' },
  { label: 'Students', path: '/students', icon: '◌' },
  { label: 'Fee Structure', path: '/fee-components', icon: '₹' },
  { label: 'Fee Collection', path: '/fee-collection', icon: '◔' },
  { label: 'Reports', path: '/reports', icon: '◈' },
  { label: 'Discounts', path: '/discounts', icon: '◈' },
  { label: 'Settings', path: '/settings', icon: '⚙' },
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
  const profileRef = useRef<HTMLDivElement>(null)

  const dispatch = useAppDispatch()
  const user = useAppSelector((state) => state.auth.user)
  const userName = user?.name || 'Admin User'
  const userEmail = user?.email || 'admin@school.com'
  const initials = getAvatarInitials(userName || userEmail) || 'AU'

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="h-screen overflow-hidden bg-[#f7f7f8] text-[#111827]">
      <div className="grid h-full grid-cols-1 lg:grid-cols-[220px_1fr]">

        {/* ── Sidebar ── */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-[220px] border-r border-[#e6e8ee] bg-[#fbfbfc] transition-transform duration-300 lg:static lg:translate-x-0 ${
            open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="flex h-full flex-col">
            <div className="flex h-[64px] items-center border-b border-[#eef0f4] px-5 text-[14px] font-semibold text-[#111827]">
              SchoolFee Admin
            </div>
            <nav className="flex-1 space-y-1 px-3 py-4">
              {navItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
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
              ))}
            </nav>
          </div>
        </aside>

        {/* ── Sidebar Backdrop ── */}
        {open && (
          <div
            className="fixed inset-0 z-30 bg-black/20 lg:hidden"
            onClick={() => setOpen(false)}
          />
        )}

        {/* ── Main Content ── */}
        <div className="grid min-h-0 grid-rows-[64px_1fr]">

          {/* ── Header ── */}
          <header className="sticky top-0 z-20 flex h-[64px] items-center justify-between border-b border-[#e6e8ee] bg-[#fbfbfc] px-4 sm:px-6">

            {/* Left: Hamburger + Search */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setOpen(true)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#e5e7eb] bg-white text-[#4b5563] lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>

              <div className="relative hidden sm:block">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9ca3af]" />
                <input
                  placeholder="Search anything..."
                  className="h-9 w-[220px] rounded-md border border-[#e5e7eb] bg-white pl-9 pr-3 text-[12px] outline-none placeholder:text-[#9ca3af] focus:border-[#2f66e0]"
                />
              </div>
            </div>

            {/* Right: Bell + Profile Dropdown */}
            <div className="flex items-center gap-3">

              {/* Bell */}
              <button className="relative flex h-9 w-9 items-center justify-center rounded-md text-[#6b7280] hover:bg-[#f3f4f6] transition">
                <Bell className="h-4 w-4" />
                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#ef4444]" />
              </button>

              {/* Profile Dropdown */}
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-lg  bg-white px-2 py-1.5 transition hover:border-[#d1d5db] hover:bg-[#f9fafb]"
                >
                  {/* Avatar */}
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#7c5cff] text-[10px] font-semibold text-white">
                    {initials}
                  </span>
                  {/* Name (hidden on small screens) */}
                  <span className="hidden text-[12px] font-medium text-[#111827] sm:block">
                    {userName}
                  </span>
                  {/* Chevron */}
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-[#9ca3af] transition-transform duration-200 ${
                      profileOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {/* ── Dropdown Panel ── */}
                {profileOpen && (
                  <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-[220px] overflow-hidden rounded-xl border border-[#e5e7eb] bg-white shadow-lg shadow-black/[0.08]">

                    {/* User Info Block */}
                    <div className="px-4 py-3.5 border-b border-[#f0f0f0]">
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
                      {/* Role badge */}
                      <div className="mt-2.5">
                        <span className="inline-flex items-center rounded-full bg-[#edf3ff] px-2 py-0.5 text-[10px] font-medium text-[#2f66e0]">
                          Administrator
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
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

          {/* ── Page Content ── */}
          <main className="min-h-0 overflow-y-auto px-4 py-5 sm:px-6">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h1 className="text-[28px] font-semibold leading-none tracking-[-0.02em] text-[#111827]">
                  {title}
                </h1>
                {subtitle && (
                  <p className="mt-2 text-[11px] text-[#9ca3af]">{subtitle}</p>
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