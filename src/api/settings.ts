import axios from "axios";

import type { Permission } from "../components/settings/PermissionToggle";

const API = import.meta.env.VITE_API_URL;

// ======================================================
// AXIOS INSTANCE
// ======================================================
const api = axios.create({
  baseURL: API,
  withCredentials: true,
});

// ======================================================
// REQUEST INTERCEPTOR
// ======================================================
import type { InternalAxiosRequestConfig } from "axios";

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {

    const token =
      localStorage.getItem("accessToken");

    if (token) {

      config.headers.set(
        "Authorization",
        `Bearer ${token}`
      );

    }

    return config;
  }
);

// ======================================================
// RESPONSE INTERCEPTOR
// ======================================================
api.interceptors.response.use(
  (response) => response,

  async (error) => {

    const originalRequest =
      error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest?._retry
    ) {

      originalRequest._retry = true;

      try {

        console.log(
          "🔁 Refreshing token..."
        );

        // ❌ REMOVED DUPLICATE /api/v1
        const refreshRes =
          await axios.post(
            `${API}/auth/refresh-token`,
            {},
            {
              withCredentials: true,
            }
          );

        const newAccessToken =
          refreshRes.data?.data
            ?.accessToken ||
          refreshRes.data?.accessToken;

        if (!newAccessToken) {

          return Promise.reject(error);

        }

        localStorage.setItem(
          "accessToken",
          newAccessToken
        );

        api.defaults.headers.common.Authorization =
          `Bearer ${newAccessToken}`;

        if (!originalRequest.headers) {
          originalRequest.headers = {};
        }

        originalRequest.headers.set(
          "Authorization",
          `Bearer ${newAccessToken}`
        );

        return api(originalRequest);

      } catch (refreshError) {

        localStorage.removeItem(
          "accessToken"
        );

        return Promise.reject(
          refreshError
        );
      }
    }

    return Promise.reject(error);
  }
);

// ======================================================
// AUTH
// ======================================================
export const loginRequest = async (
  credentials: any
) => {

  // ❌ REMOVED /api/v1
  const res = await api.post(
    `/auth/login`,
    credentials
  );

  const accessToken =
    res.data?.data?.accessToken ||
    res.data?.accessToken;

  if (accessToken) {

    localStorage.setItem(
      "accessToken",
      accessToken
    );
  }

  return res.data;
};

// ======================================================
// SETTINGS
// ======================================================
export const getSettings = async () => {

  const res = await api.get(
    `/settings`
  );

  return res.data.data;
};

export const updateSettings = async (
  data: FormData
) => {

  const res = await api.put(
    `/settings`,
    data
  );

  return res.data.data;
};

export const patchSettings = async (
  data: {
    autoLogout: boolean;
  }
) => {

  const res = await api.patch(
    `/settings`,
    data
  );

  return res.data.data;
};

// ======================================================
// PERMISSIONS
// ======================================================
export const getPermissions =
  async () => {

    const res = await api.get(
      `/settings/permissions`
    );

    return res.data.data;
  };

export const updatePermissions =
  async (data: any) => {

    const res = await api.put(
      `/settings/permissions`,
      data
    );

    return res.data.data;
  };

// ======================================================
// USERS
// ======================================================

// GET USERS
export const getUsers = async () => {

  const res = await api.get(
    `/users`
  );

  return res.data;
};

// GET ROLES
export const getRoles = async () => {

  const res = await api.get(
    `/roles`
  );

  return res.data.data;
};

// CREATE USER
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

export const updateUser = async (
  id: string,
  data: UpdateUserPayload
) => {

  const res = await api.put(
    `/users/${id}`,
    data
  );

  return res.data;
};

// ======================================================
// DELETE USER
// ======================================================
export const deleteUser = async (
  id: string
) => {

  const res = await api.delete(
    `/users/${id}`
  );

  return res.data;
};

// ======================================================
// EDIT USER
// ======================================================
export const editUser = async (
  id: string,
  data: any
) => {

  const res = await api.put(
    `/users/${id}`,
    data
  );

  return res.data;
};

export default api;