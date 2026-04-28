import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAppSelector } from '../hooks/useAppSelector'
import {
  selectAuthLoading,
  selectHasRole,
  selectIsAuthenticated,
} from '../features/auth/authSelectors'

interface Props {
  requiredRole?: string
}

export default function ProtectedRoute({ requiredRole }: Props) {
  const isAuthenticated = useAppSelector(selectIsAuthenticated)
  const isLoading = useAppSelector(selectAuthLoading)
  const hasRole = useAppSelector(
    requiredRole ? selectHasRole(requiredRole) : () => true
  )

   const location = useLocation() 

  if (isLoading) return null
  if (!isAuthenticated) return (
    <Navigate to="/login" state={{ from: location }} replace />  // ← pass location
  )
  if (!hasRole) return <Navigate to="/dashboard" replace />

  return <Outlet />
}
