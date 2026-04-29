// ============================================================
// 🏫 SETTINGS API — Axios calls for Settings module
// ============================================================

import axiosInstance from '../../services/axiosInstance';
import type {
  ApiResponse,
  SchoolSetting,
  UpsertSchoolSettingPayload,
  PatchSchoolSettingPayload,
  UpdatePermissionsPayload,
  RolePermission,
} from './settings.types';

// --------------------------
// 🏫 GET SCHOOL SETTINGS
// GET /settings
// --------------------------
export const getSchoolSettings = async (): Promise<SchoolSetting> => {
  const res = await axiosInstance.get<ApiResponse<SchoolSetting>>('/settings');
  return res.data.data;
};

// --------------------------
// 💾 UPSERT SCHOOL SETTINGS (Full Update)
// PUT /settings
// --------------------------
export const upsertSchoolSettings = async (
  payload: UpsertSchoolSettingPayload
): Promise<SchoolSetting> => {
  const res = await axiosInstance.put<ApiResponse<SchoolSetting>>(
    '/settings',
    payload
  );
  return res.data.data;
};

// --------------------------
// 🔄 PATCH SCHOOL SETTINGS (Partial — toggles etc.)
// PATCH /settings
// --------------------------
export const patchSchoolSettings = async (
  payload: PatchSchoolSettingPayload
): Promise<SchoolSetting> => {
  const res = await axiosInstance.patch<ApiResponse<SchoolSetting>>(
    '/settings',
    payload
  );
  return res.data.data;
};

// --------------------------
// 🔐 GET PERMISSIONS
// GET /settings/permissions
// --------------------------
export const getPermissions = async (): Promise<RolePermission[]> => {
  const res = await axiosInstance.get<
    ApiResponse<{ role: string; roleId: string; permissions: RolePermission[] }>
  >('/settings/permissions');
  return res.data.data.permissions;
};

// --------------------------
// 🔐 UPDATE PERMISSIONS
// PUT /settings/permissions
// --------------------------
export const updatePermissions = async (
  payload: UpdatePermissionsPayload
): Promise<RolePermission[]> => {
  const res = await axiosInstance.put<ApiResponse<RolePermission[]>>(
    '/settings/permissions',
    payload
  );
  return res.data.data;
};