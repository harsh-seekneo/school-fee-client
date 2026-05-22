// ============================================================
// 👤 USERS API — Axios calls for User Management
// ============================================================

import axiosInstance from '../../services/axiosInstance'; // your existing axios setup
import type { ApiResponse } from './settings.types';
import type {
  User,
  Role,
  CreateUserPayload,
  UpdateUserPayload,
  GetUsersParams,
} from './user.types';

// --------------------------
// 📋 GET ALL USERS
// GET /users?search=&role=
// --------------------------
export const getUsers = async (params?: GetUsersParams): Promise<User[]> => {
  const res = await axiosInstance.get<ApiResponse<User[]>>('/users', {
    params,
  });
  return res.data.data;
};

// --------------------------
// 👤 GET USER BY ID
// GET /users/:userId
// --------------------------
export const getUserById = async (userId: string): Promise<User> => {
  const res = await axiosInstance.get<ApiResponse<User>>(`/users/${userId}`);
  return res.data.data;
};

// --------------------------
// GET ROLES
// GET /roles
// --------------------------
export const getRoles = async (): Promise<Role[]> => {
  const res = await axiosInstance.get<ApiResponse<Role[]>>('/roles');
  return res.data.data;
};

// --------------------------
// ➕ CREATE USER
// POST /users
// --------------------------
export const createUser = async (
  payload: CreateUserPayload
): Promise<User> => {
  const res = await axiosInstance.post<ApiResponse<User>>('/users', payload);
  return res.data.data;
};

// --------------------------
// ✏️ UPDATE USER
// PATCH /users/:userId
// --------------------------
export const updateUser = async (
  userId: string,
  payload: UpdateUserPayload
): Promise<User> => {
  const res = await axiosInstance.patch<ApiResponse<User>>(
    `/users/${userId}`,
    payload
  );
  return res.data.data;
};

// --------------------------
// 🗑️ DELETE USER
// DELETE /users/:userId
// --------------------------
export const deleteUser = async (userId: string, deletionRemark: string): Promise<void> => {
  await axiosInstance.delete(`/users/${userId}`, {
    data: { deletionRemark },
  });
};
