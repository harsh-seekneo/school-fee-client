import { type RootState } from '../../app/store'

export const selectCurrentUser = (state: RootState) => state.auth.user
export const selectAccessToken = (state: RootState) => state.auth.accessToken
export const selectIsAuthenticated = (state: RootState) => state.auth.isAuthenticated
export const selectAuthLoading = (state: RootState) => state.auth.isLoading
export const selectAuthError = (state: RootState) => state.auth.error

// Authorization helper — check user role
export const selectHasRole = (role: string) => (state: RootState) =>
  state.auth.user?.role === role