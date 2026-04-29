import axios from "axios";

const API = import.meta.env.VITE_API_URL;

// ==========================
// 🔥 GLOBAL AXIOS CONFIG (CRITICAL FIX)
// ==========================
axios.defaults.baseURL = API;
axios.defaults.withCredentials = true; // ✅ ALWAYS send cookies

// Optional: better debugging
axios.interceptors.response.use(
  (res) => res,
  (err) => {
    console.error("API ERROR:", err?.response || err);
    return Promise.reject(err);
  }
);

// ==========================
// 🏫 SETTINGS
// ==========================

// ✅ GET SETTINGS
export const getSettings = async () => {
  const res = await axios.get(`/api/v1/settings`);
  return res.data.data;
};

// ✅ UPDATE SETTINGS (FULL)
export const updateSettings = async (data: any) => {
  const res = await axios.put(`/api/v1/settings`, data);
  return res.data.data;
};

// ✅ PATCH SETTINGS (PARTIAL)
export const patchSettings = async (data: any) => {
  const res = await axios.patch(`/api/v1/settings`, data);
  return res.data.data;
};

// 🔥 ALIAS
export const getSystemSettings = getSettings;
export const updateSystemSettings = updateSettings;


// ==========================
// 🔐 ROLES & PERMISSIONS
// ==========================

// ✅ GET PERMISSIONS
export const getPermissions = async () => {
  const res = await axios.get(`/api/v1/settings/permissions`);
  return res.data.data; // 🔥 ALWAYS return clean data
};

// ✅ UPDATE PERMISSIONS
export const updatePermissions = async (data: any) => {
  const res = await axios.put(`/api/v1/settings/permissions`, data);
  return res.data.data;
};


// ==========================
// 👤 USERS
// ==========================

// ✅ GET USERS
export const getUsers = async () => {
  const res = await axios.get(`/api/v1/users`);
  return res.data.data;
};

// ✅ GET ROLES
export const getRoles = async () => {
  const res = await axios.get(`/api/v1/roles`);
  return res.data.data;
};

// ✅ CREATE USER
export const createUser = async (data: any) => {
  const res = await axios.post(`/api/v1/users`, data);
  return res.data.data;
};

// ✅ UPDATE USER
export const updateUser = async (id: string, data: any) => {
  const res = await axios.patch(`/api/v1/users/${id}`, data);
  return res.data.data;
};

// ✅ DELETE USER
export const deleteUser = async (id: string) => {
  const res = await axios.delete(`/api/v1/users/${id}`);
  return res.data.data;
};