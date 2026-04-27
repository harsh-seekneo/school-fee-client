import axios from 'axios';

const API = import.meta.env.VITE_API_URL;

// ==========================
// 🏫 SCHOOL SETTINGS
// ==========================
export const getSettings = () =>
  axios.get(`${API}/api/v1/settings`, {
    withCredentials: true
  });

export const updateSettings = (data: any) =>
  axios.put(`${API}/api/v1/settings`, data, {
    withCredentials: true
  });

export const patchSettings = (data: any) =>
  axios.patch(`${API}/api/v1/settings`, data, {
    withCredentials: true
  });


// ==========================
// 🔐 ROLES & PERMISSIONS
// ==========================
export const getPermissions = async () => {
  const res = await axios.get(`${API}/api/v1/settings/permissions`, {
    withCredentials: true
  });

  // 🔥 DEBUG LINE (WHAT YOU REQUESTED)
  console.log("PERMISSIONS RESPONSE:", res);

  return res.data.data; // sendSuccess format
};

export const updatePermissions = async (data: any) => {
  const res = await axios.put(
    `${API}/api/v1/settings/permissions`,
    data,
    {
      withCredentials: true
    }
  );

  return res.data.data;
};


// ==========================
// 👤 USERS
// ==========================
export const getUsers = async () => {
  const res = await axios.get(`${API}/api/v1/users`, {
    withCredentials: true
  });

  return res.data.data;
};