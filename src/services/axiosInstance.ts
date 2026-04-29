import axios from 'axios'
import { store } from '../app/store'
import { logoutUser, refreshAccessToken } from '../features/auth/authSlice'
import { API_V1_URL } from './apiConfig'

const axiosInstance = axios.create({
  baseURL: API_V1_URL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true, // 🔥 VERY IMPORTANT (cookie send karega)
})

// ── Request interceptor: attach access token ────────────────────────────────
axiosInstance.interceptors.request.use((config) => {
  const token = store.getState().auth.accessToken

  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

// ── Response interceptor: handle 401 and auto-refresh ──────────────────────
let isRefreshing = false

let failedQueue: Array<{
  resolve: (token: string) => void
  reject: (err: unknown) => void
}> = []

const processQueue = (error: unknown, token: string | null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error)
    } else {
      promise.resolve(token || '')
    }
  })
  failedQueue = []
}

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const requestUrl = String(originalRequest?.url || '')

     // ✅ NEW — 403 Forbidden handler
    if (error.response?.status === 403) {
      window.dispatchEvent(new CustomEvent('app:forbidden'))
      return Promise.reject(error)
    }

    // 🔥 handle 401
    if (
      error.response?.status === 401 &&
      !originalRequest?._retry &&
      !requestUrl.includes('/auth/login') &&
      !requestUrl.includes('/auth/refresh-token') &&
      !requestUrl.includes('/auth/logout')
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        })
          .then((token) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`
            }
            return axiosInstance(originalRequest)
          })
          .catch((err) => Promise.reject(err))
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const result = await store.dispatch(refreshAccessToken())

        if (refreshAccessToken.fulfilled.match(result)) {
          const newToken = result.payload

          processQueue(null, newToken)

          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${newToken}`
          }

          return axiosInstance(originalRequest)
        } else {
          processQueue(new Error('Refresh failed'), null)
          store.dispatch(logoutUser())
          return Promise.reject(error)
        }
      } catch (err) {
        processQueue(err, null)
        store.dispatch(logoutUser())
        return Promise.reject(err)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

export default axiosInstance