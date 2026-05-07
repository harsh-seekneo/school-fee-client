import axios from "axios";
import type { Permission } from "../components/settings/PermissionToggle";

const API = import.meta.env.VITE_API_URL;

// ==========================
// 🔥 AXIOS INSTANCE
// ==========================
const api = axios.create({
  baseURL: API,
  withCredentials: true,
});

// ==========================
// 🔐 REQUEST INTERCEPTOR
// ==========================
import type { InternalAxiosRequestConfig } from "axios";

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem("accessToken");

  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }

  return config;
});

// ==========================
// 🔁 RESPONSE INTERCEPTOR
// ==========================
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest?._retry) {
      originalRequest._retry = true;

      try {
        console.log("🔁 Refreshing token...");

        const refreshRes = await axios.post(
          `${API}/api/v1/auth/refresh-token`,
          {},
          { withCredentials: true }
        );

        const newAccessToken =
          refreshRes.data?.data?.accessToken ||
          refreshRes.data?.accessToken;

        if (!newAccessToken) {
          return Promise.reject(error);
        }

        localStorage.setItem("accessToken", newAccessToken);

        api.defaults.headers.common.Authorization = `Bearer ${newAccessToken}`;

        if (!originalRequest.headers) {
          originalRequest.headers = {};
        }

        originalRequest.headers.set(
          "Authorization",
          `Bearer ${newAccessToken}`
        );

        return api(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem("accessToken");
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// ==========================
// 🔐 AUTH
// ==========================
export const loginRequest = async (credentials: any) => {
  const res = await api.post(`/api/v1/auth/login`, credentials);

  const accessToken =
    res.data?.data?.accessToken || res.data?.accessToken;

  if (accessToken) {
    localStorage.setItem("accessToken", accessToken);
  }

  return res.data;
};

// ==========================
// 🏫 SETTINGS
// ==========================
export const getSettings = async () => {
  const res = await api.get(`/api/v1/settings`);
  return res.data.data;
};

export const updateSettings = async (data: FormData) => {
  const res = await api.put(`/api/v1/settings`, data);
  return res.data.data;
};

export const patchSettings = async (data: { autoLogout: boolean }) => {
  const res = await api.patch(`/api/v1/settings`, data);
  return res.data.data;
};

// ==========================
// 🔐 PERMISSIONS
// ==========================
export const getPermissions = async () => {
  const res = await api.get(`/api/v1/settings/permissions`);
  return res.data.data;
};

export const updatePermissions = async (data: any) => {
  const res = await api.put(`/api/v1/settings/permissions`, data);
  return res.data.data;
};

// ==========================
// 👤 USERS (FINAL FIXED)
// ==========================

// 🔥 NO CACHE FIX
export const getUsers = async () => {
  const res = await api.get(`/api/v1/users?_t=${Date.now()}`);
  return res.data.data;
};

export const getRoles = async () => {
  const res = await api.get(`/api/v1/roles`);
  return res.data.data;
};

export const createUser = async (data: any) => {
  const res = await api.post(`/api/v1/users`, data);
  return res.data.data;
};

// ✅ UPDATE PERMISSION
export const updateUser = async (
  id: string,
  data: { permission: Permission }
) => {
  const res = await api.patch(`/api/v1/users/${id}`, data);
  return res.data.data;
};

// ✅ DELETE USER (FIXED)
export const deleteUser = async (id: string) => {
  return api.delete(`/api/v1/users/${id}`);
};

// ✅ EDIT USER (FIXED)
export const editUser = async (id: string, data: any) => {
  const res = await api.put(`/api/v1/users/${id}`, data);
  return res.data.data;
};

export default api;