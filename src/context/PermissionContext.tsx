import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';

export type PermissionType = 'none' | 'view' | 'full';

export type Role = 'admin' | 'accounts';

export type AccessKey =
  | 'feeStructure'
  | 'studentManagement'
  | 'feeCollection'
  | 'reports';

export interface ModulePermission {
  admin: PermissionType;
  accounts: PermissionType;
}

export interface Permissions {
  feeStructure: ModulePermission;
  studentManagement: ModulePermission;
  feeCollection: ModulePermission;
  reports: ModulePermission;
}

interface PermissionContextType {
  permissions: Permissions | null;
  updatePermission: (
    module: AccessKey,
    role: Role,
    value: PermissionType
  ) => void;
  fetchPermissions: () => Promise<void>;
  savePermissions: () => Promise<void>;
}

const PermissionContext = createContext<PermissionContextType | null>(null);

export const PermissionProvider = ({ children }: { children: ReactNode }) => {
  const [permissions, setPermissions] = useState<Permissions | null>(null);

  // 🔹 FETCH FROM BACKEND
  const fetchPermissions = async () => {
    const res = await fetch('/api/v1/permissions');
    const data = await res.json();
    setPermissions(data);
  };

  // 🔹 UPDATE STATE (FIXED TYPES)
  const updatePermission = (
    module: AccessKey,
    role: Role,
    value: PermissionType
  ) => {
    setPermissions((prev) => {
      if (!prev) return prev; // safety

      return {
        ...prev,
        [module]: {
          ...prev[module],
          [role]: value
        }
      };
    });
  };

  // 🔹 SAVE TO BACKEND
  const savePermissions = async () => {
    await fetch('/api/v1/permissions', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(permissions)
    });
  };

  useEffect(() => {
    fetchPermissions();
  }, []);

  return (
    <PermissionContext.Provider
      value={{
        permissions,
        updatePermission,
        fetchPermissions,
        savePermissions
      }}
    >
      {children}
    </PermissionContext.Provider>
  );
};

// 🔹 CUSTOM HOOK
export const usePermissions = () => {
  const ctx = useContext(PermissionContext);
  if (!ctx) throw new Error('usePermissions must be used inside provider');
  return ctx;
};