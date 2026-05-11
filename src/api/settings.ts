import axios from "axios";

import type { Permission } from "../components/settings/PermissionToggle";

const API = import.meta.env.VITE_API_URL;

// ======================================================
// AXIOS INSTANCE
// ======================================================
const api = axios.create({
  baseURL: API,
  withCredentials: true,

  headers: {
    "Cache-Control": "no-cache",
  },
});

// ======================================================
// REQUEST INTERCEPTOR
// ======================================================
api.interceptors.request.use(
(config) => {    const token = localStorage.getItem("accessToken");

    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ======================================================
// RESPONSE INTERCEPTOR
// ======================================================
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    // ❌ prevent infinite retry loops
    if (error.response?.status === 401 && !originalRequest?._retry) {
      originalRequest._retry = true;

      try {
        console.log("🔁 Refreshing token...");

        const refreshRes = await axios.post(
          `${API}/auth/refresh-token`,
          {},
          {
            withCredentials: true,
          }
        );

        const newAccessToken =
          refreshRes.data?.data?.accessToken ||
          refreshRes.data?.accessToken;

        if (!newAccessToken) {
          throw new Error("No access token returned from refresh");
        }

        // ✅ save new token
        localStorage.setItem("accessToken", newAccessToken);

        // ✅ update default header
        api.defaults.headers.common.Authorization =
          `Bearer ${newAccessToken}`;

        // ✅ fix retry request headers safely
        originalRequest.headers =
          originalRequest.headers ?? {};

        originalRequest.headers.Authorization =
          `Bearer ${newAccessToken}`;

        return api(originalRequest);
      } catch (refreshError) {
        console.error("❌ Refresh token failed");

        localStorage.removeItem("accessToken");

        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// ======================================================
// AUTH
// ======================================================
export const loginRequest = async (credentials: any) => {
  const res = await api.post(`/auth/login`, credentials);

  const accessToken =
    res.data?.data?.accessToken || res.data?.accessToken;

  if (accessToken) {
    localStorage.setItem("accessToken", accessToken);
  }

  return res.data;
};

// ======================================================
// SETTINGS
// ======================================================
export const getSettings = async () => {
  const res = await api.get(`/settings`);
  return res.data.data;
};

export const updateSettings = async (data: FormData) => {
  const res = await api.put(`/settings`, data);
  return res.data.data;
};

export const patchSettings = async (data: { autoLogout: boolean }) => {
  const res = await api.patch(`/settings`, data);
  return res.data.data;
};


// ======================================================
// PERMISSIONS
// ======================================================
export const getPermissions = async () => {
  const res = await api.get(`/settings/permissions`);
  return res.data.data;
};

export const updatePermissions = (data: any) => {
  return api.put(`/settings/permissions`, data);
};

// ======================================================
// USERS
// ======================================================
export const getUsers = async () => {
  const res = await api.get(`/users`);
  return res.data;
};

export const getRoles = async () => {
  const res = await api.get(`/roles`);
  return res.data.data;
};

export const createUser = async (data: any) => {
  const res = await api.post("/users", data);
  return res.data;
};

// ======================================================
// UPDATE USER
// ======================================================
type UpdateUserPayload = {
  name?: string;
  email?: string;
  role?: string;
  status?: string;
  permission?: Permission;
};

export const updateUser = async (id: string, data: UpdateUserPayload) => {
  const res = await api.put(`/users/${id}`, data);
  return res.data;
};



// ======================================================
// DELETE USER
// ======================================================
export const deleteUser = async (id: string) => {
  const res = await api.delete(`/users/${id}`);
  return res.data;
};

// ======================================================
// EDIT USER
// ======================================================
export const editUser = async (id: string, data: any) => {
  const res = await api.put(`/users/${id}`, data);
  return res.data;
};

export default api;