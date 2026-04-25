import axios from 'axios'

const API = import.meta.env.VITE_API_URL

export const getSettings = () => axios.get(`${API}/api/v1/settings`)
export const updateSettings = (data: any) =>
  axios.put(`${API}/api/v1/settings`, data)
export const patchSettings = (data: any) =>
  axios.patch(`${API}/api/v1/settings`, data)

// ✅ ADD THIS
export const getUsers = async () => {
  const res = await axios.get(`${API}/api/users`, {
    withCredentials: true,
  });

  return res.data.data;
};