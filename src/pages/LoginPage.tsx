import { useEffect, useState } from 'react'
import { GraduationCap, Eye, EyeOff } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { clearError, loginUser } from '../features/auth/authSlice'
import { useLocation, useNavigate } from 'react-router-dom'

type LoginRole = 'admin' | 'staff'

const LoginPage = () => {
  const dispatch = useAppDispatch()
   const navigate = useNavigate()   // ← add this
  const location = useLocation() 
  const { isLoading, error } = useAppSelector((state) => state.auth);

   const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/dashboard'  // ← add this

  const [selectedRole, setSelectedRole] = useState<LoginRole>('admin')
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  useEffect(() => {
    return () => {
      dispatch(clearError())
    }
  }, [dispatch])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const result = await dispatch(
      loginUser({
        email: formData.email,
        password: formData.password,
      }),
    )

    // ← add this block
    if (loginUser.fulfilled.match(result)) {
      navigate(from, { replace: true })
    }
  }

  return (
    <div className="min-h-screen">
      <div className="mx-auto flex min-h-screen max-w-[1400px] items-center justify-center px-4 py-10 sm:px-6 lg:px-10">
        <div className="grid w-full max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-[1fr_420px]">
          <div className="flex flex-col items-center justify-center">
            <div className="mb-8 flex items-center justify-center">
              <img
                src="/akahsara-logo.png"
                alt="QIRA Public School"
                className="h-[170px] w-[170px] object-contain"
              />
            </div>

            <div className="w-full max-w-[430px] overflow-hidden rounded-lg border border-[#d9d9d9] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
              <div className="grid grid-cols-2">
                <button
                  type="button"
                  onClick={() => setSelectedRole('admin')}
                  className={`h-[44px] text-sm font-medium transition ${
                    selectedRole === 'admin'
                      ? 'bg-[#2563eb] text-white'
                      : 'bg-white text-[#555]'
                  }`}
                >
                  Admin Login
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedRole('staff')}
                  className={`h-[44px] text-sm font-medium transition ${
                    selectedRole === 'staff'
                      ? 'bg-[#2563eb] text-white'
                      : 'bg-white text-[#555]'
                  }`}
                >
                  Staff Login
                </button>
              </div>
            </div>
          </div>

          <div className="mx-auto w-full max-w-[420px] rounded-2xl border border-[#e4e4e7] bg-white px-6 py-7 shadow-[0_10px_30px_rgba(0,0,0,0.08)] sm:px-7">
            <div className="mb-6 flex flex-col items-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#2563eb] text-white shadow-md">
                <GraduationCap className="h-6 w-6" />
              </div>

              <h1 className="text-[28px] font-semibold tracking-[-0.02em] text-[#111827]">
                Welcome Back
              </h1>
              <p className="mt-1 text-center text-sm text-[#6b7280]">
                Login to manage school fee operations
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-sm font-medium text-[#374151]"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  className="h-11 w-full rounded-lg border border-[#d1d5db] bg-white px-3 text-sm text-[#111827] outline-none placeholder:text-[#9ca3af] focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-sm font-medium text-[#374151]"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    className="h-11 w-full rounded-lg border border-[#d1d5db] bg-white px-3 pr-11 text-sm text-[#111827] outline-none placeholder:text-[#9ca3af] focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9ca3af] hover:text-[#4b5563]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  id="remember"
                  type="checkbox"
                  className="h-4 w-4 rounded border-[#d1d5db] text-[#2563eb] focus:ring-[#2563eb]"
                />
                <label htmlFor="remember" className="text-sm text-[#6b7280]">
                  Remember me
                </label>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="h-11 w-full rounded-lg bg-[#2563eb] text-sm font-semibold text-white shadow-[0_4px_12px_rgba(37,99,235,0.28)] transition hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isLoading ? 'Logging in...' : 'Login'}
              </button>
            </form>

            <div className="mt-7 border-t border-[#ececec] pt-4 text-center text-xs text-[#9ca3af]">
              © 2026 SchoolFee Admin. All rights reserved.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
