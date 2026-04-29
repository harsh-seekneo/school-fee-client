export interface AuthUser {
  id: string
  email: string
  role: string
  name: string
  permissions: string[]
}

export interface AuthState {
  user: AuthUser | null
  accessToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface LoginResponse {
  user: AuthUser | null
  accessToken: string
  refreshToken: string
}
