import axios from "axios";

const API = import.meta.env.VITE_API_URL;

// ==========================
// 🏫 SETTINGS
// ==========================

// ✅ GET SETTINGS
export const getSettings = async () => {
  const res = await axios.get(`${API}/api/v1/settings`, {
    withCredentials: true,
  });

  return res.data.data;
};

// ✅ UPDATE SETTINGS (FULL)
export const updateSettings = async (data: any) => {
  const res = await axios.put(`${API}/api/v1/settings`, data, {
    withCredentials: true,
  });

  return res.data.data;
};

// ✅ PATCH SETTINGS (PARTIAL)
export const patchSettings = async (data: any) => {
  const res = await axios.patch(`${API}/api/v1/settings`, data, {
    withCredentials: true,
  });

  return res.data.data;
};

// 🔥 OPTIONAL ALIAS (SAFE)
export const getSystemSettings = getSettings;
export const updateSystemSettings = updateSettings;


// ==========================
// 🔐 ROLES & PERMISSIONS
// ==========================

export const getPermissions = async () => {
  const res = await axios.get(`${API}/api/v1/settings/permissions`, {
    withCredentials: true,
  });

  return res.data.data;
};

export const updatePermissions = async (data: any) => {
  const res = await axios.put(
    `${API}/api/v1/settings/permissions`,
    data,
    {
      withCredentials: true,
    }
  );

  return res.data.data;
};


// ==========================
// 👤 USERS
// ==========================

// ✅ GET USERS
export const getUsers = async () => {
  const res = await axios.get(`${API}/api/v1/users`, {
    withCredentials: true,
  });

  return res.data.data;
};

// ✅ GET ROLES
export const getRoles = async () => {
  const res = await axios.get(`${API}/api/v1/roles`, {
    withCredentials: true,
  });

  return res.data.data;
};

// ✅ CREATE USER
export const createUser = async (data: any) => {
  const res = await axios.post(`${API}/api/v1/users`, data, {
    withCredentials: true,
  });

  return res.data.data;
};

// ✅ UPDATE USER
export const updateUser = async (id: string, data: any) => {
  const res = await axios.patch(`${API}/api/v1/users/${id}`, data, {
    withCredentials: true,
  });

  return res.data.data;
};

// ✅ DELETE USER
export const deleteUser = async (id: string) => {
  const res = await axios.delete(`${API}/api/v1/users/${id}`, {
    withCredentials: true,
  });

  return res.data.data;
};