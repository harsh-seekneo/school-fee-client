// ============================================================
// 🏫 SETTINGS MODULE — TYPE DEFINITIONS
// ============================================================

// --------------------------
// 🔐 Permissions
// --------------------------
export type PermissionRole = 'ADMIN' | 'ACCOUNTANT' | 'STAFF';

export type FeeStructureAccess = 'none' | 'full';
export type StudentManagementAccess = 'none' | 'view' | 'full';
export type FeeCollectionAccess = 'none' | 'full';
export type ReportsAccess = 'none' | 'view' | 'full';

export interface RoleAccess {
  feeStructure: FeeStructureAccess;
  studentManagement: StudentManagementAccess;
  feeCollection: FeeCollectionAccess;
  reports: ReportsAccess;
}

export interface RolePermission {
  role: PermissionRole;
  access: RoleAccess;
}

// --------------------------
// 🏫 School Settings
// --------------------------
export interface SchoolSetting {
  _id: string;
  schoolName: string;
  schoolCode: string;
  logoUrl: string;
  logo?: string; // virtual alias from backend
  contactEmail: string;
  contactPhone: string;
  address: string;
  currency: string;
  timezone: string;
  receiptPrefix: string;
  sessionTimeout: number;
  autoLogout: boolean;
  permissions: RolePermission[];
  createdAt: string;
  updatedAt: string;
}

export interface PublicSchoolBranding {
  schoolName: string;
  schoolCode: string;
  logoUrl: string;
}

// --------------------------
// 📝 Upsert Payload
// --------------------------
export interface UpsertSchoolSettingPayload {
  schoolName: string;
  schoolCode: string;
  logoUrl?: string;
  contactEmail?: string;
  contactPhone?: string;
  address?: string;
  currency?: string;
  timezone?: string;
  receiptPrefix?: string;
  sessionTimeout?: number;
  autoLogout?: boolean;
}

// Partial for PATCH
export type PatchSchoolSettingPayload = Partial<UpsertSchoolSettingPayload>;

// --------------------------
// 🔐 Permission Payload
// --------------------------
export type UpdatePermissionsPayload = RolePermission[];

// --------------------------
// 📦 API Response wrapper
// --------------------------
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta: null | Record<string, unknown>;
}
