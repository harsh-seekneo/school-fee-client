// components/PublicRoute.tsx
import { Navigate, Outlet } from 'react-router-dom'
import { useAppSelector } from '../hooks/useAppSelector'
import {
  selectAuthLoading,
  selectIsAuthenticated,
} from '../features/auth/authSelectors'

export default function PublicRoute() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated)
  const isLoading = useAppSelector(selectAuthLoading)

  // Already logged in? → redirect to dashboard
  if (isLoading) return null
  if (isAuthenticated) return <Navigate to="/" replace />

  return <Outlet />
}
