// ============================================================
// 🏫 SETTINGS API — Axios calls for Settings module
// ============================================================

import axiosInstance from '../../services/axiosInstance';
import type {
  ApiResponse,
  SchoolSetting,
  UpsertSchoolSettingPayload,
  PatchSchoolSettingPayload,
  PublicSchoolBranding,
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

export const getPublicSchoolBranding = async (): Promise<PublicSchoolBranding> => {
  const res = await axiosInstance.get<ApiResponse<PublicSchoolBranding>>(
    '/settings/public-branding'
  );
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

export const uploadSchoolLogo = async (file: File): Promise<SchoolSetting> => {
  const formData = new FormData();
  formData.append('logo', file);

  const res = await axiosInstance.post<ApiResponse<SchoolSetting>>(
    '/settings/logo',
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  );

  return res.data.data;
};

// --------------------------
// 🔐 GET PERMISSIONS
// GET /settings/permissions
// --------------------------
export const getPermissions = async (): Promise<RolePermission[]> => {
  const res = await axiosInstance.get<
    ApiResponse<RolePermission[] | { role: string; roleId: string; permissions: RolePermission[] }>
  >('/settings/permissions');
  const payload = res.data.data;
  return Array.isArray(payload) ? payload : payload.permissions;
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
