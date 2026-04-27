import { createContext, useContext, useEffect, useState } from 'react';
import { getPermissions } from '../api/settings';

type Access = {
  feeStructure: string;
  studentManagement: string;
  feeCollection: string;
  reports: string;
};

type Permission = {
  role: string;
  access: Access;
};

type ContextType = {
  role: string;
  permissions: Permission[];
  canView: (module: keyof Access) => boolean;
  canEdit: (module: keyof Access) => boolean;
};

const PermissionContext = createContext<ContextType | null>(null);

export const PermissionProvider = ({ children }: any) => {
  const [permissions, setPermissions] = useState<Permission[]>([]);

  // 🔥 TEMP (replace later with logged-in user)
  const role = 'ACCOUNTS';

  useEffect(() => {
    getPermissions().then(setPermissions);
  }, []);

  const getAccess = (module: keyof Access) => {
    const roleData = permissions.find((p) => p.role === role);
    return roleData?.access?.[module] || 'none';
  };

  const canView = (module: keyof Access) => {
    const access = getAccess(module);
    return access === 'view' || access === 'full';
  };

  const canEdit = (module: keyof Access) => {
    return getAccess(module) === 'full';
  };

  return (
    <PermissionContext.Provider
      value={{ role, permissions, canView, canEdit }}
    >
      {children}
    </PermissionContext.Provider>
  );
};

export const usePermission = () => {
  const ctx = useContext(PermissionContext);
  if (!ctx) throw new Error('PermissionProvider missing');
  return ctx;
};