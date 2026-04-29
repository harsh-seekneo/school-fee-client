import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAppSelector } from '../hooks/useAppSelector'
import {
  selectAuthLoading,
  selectHasAnyPermission,
  selectHasRole,
  selectIsAuthenticated,
} from '../features/auth/authSelectors'
import NoPermission from './NoPermission'

interface Props {
  requiredRole?: string
  requiredPermission?: string
  requiredAnyPermission?: string[]
}

export default function ProtectedRoute({
  requiredRole,
  requiredPermission,
  requiredAnyPermission,
}: Props) {
  const isAuthenticated = useAppSelector(selectIsAuthenticated)
  const isLoading = useAppSelector(selectAuthLoading)
  const location = useLocation()

  const hasRole = useAppSelector(
    requiredRole ? selectHasRole(requiredRole) : () => true,
  )
  const requiredPermissions =
    requiredAnyPermission || (requiredPermission ? [requiredPermission] : [])
  const hasPermission = useAppSelector(
    requiredPermissions.length > 0
      ? selectHasAnyPermission(requiredPermissions)
      : () => true,
  )

  if (isLoading) return null

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (!hasRole || !hasPermission) {
    return <NoPermission />
  }

  return <Outlet />
}
