const rawApiUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1')
  .trim()
  .replace(/\/+$/, '')

export const API_V1_URL = rawApiUrl.endsWith('/api/v1')
  ? rawApiUrl
  : `${rawApiUrl}/api/v1`

export const API_ROOT_URL = API_V1_URL.replace(/\/api\/v1$/, '')
