// ============================================================
// 👤 USER MODULE — TYPE DEFINITIONS
// ============================================================

// --------------------------
// 🎭 Role (populated from roleId)
// --------------------------
export interface PopulatedRole {
  _id: string;
  name: string; // 'ADMIN' | 'ACCOUNTANT' | 'STAFF'
  permissions:
    | string[]
    | {
        feeStructure?: boolean;
        studentManagement?: boolean;
        feeCollection?: boolean;
        reports?: 'none' | 'view' | 'full';
      };
  isActive: boolean;
}

export type Role = PopulatedRole;

// --------------------------
// 👤 User
// --------------------------
export interface User {
  _id: string;
  fullName: string;
  email: string;
  roleId: PopulatedRole; // populated
  phone: string;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

// --------------------------
// ➕ Create User Payload
// --------------------------
export interface CreateUserPayload {
  fullName: string;
  email: string;
  password: string;
  roleId: string; // ObjectId string
  isActive?: boolean;
}

// --------------------------
// ✏️ Update User Payload
// --------------------------
export interface UpdateUserPayload {
  fullName?: string;
  email?: string;
  password?: string;
  roleId?: string;
  isActive?: boolean;
}

// --------------------------
// 🔍 Get Users Query Params
// --------------------------
export interface GetUsersParams {
  search?: string;
  role?: string;
}
