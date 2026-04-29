import { useAppSelector } from '../../app/hooks'

export function useCan(permission: string) {
  return useAppSelector((state) => {
    const userPermissions = state.auth.user?.permissions ?? []
    return userPermissions.includes('*') || userPermissions.includes(permission)
  })
}
