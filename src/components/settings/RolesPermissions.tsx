import { useEffect, useState } from 'react';
import { getPermissions, updatePermissions } from '../../api/settings';
import PermissionToggle from './PermissionToggle';

type AccessKey =
  | 'feeStructure'
  | 'studentManagement'
  | 'feeCollection'
  | 'reports';

type Permission = {
  role: string;
  access: Record<AccessKey, string>;
};

const modules: { key: AccessKey; label: string }[] = [
  { key: 'feeStructure', label: 'Fee Structure' },
  { key: 'studentManagement', label: 'Student Management' },
  { key: 'feeCollection', label: 'Fee Collection' },
  { key: 'reports', label: 'Reports' }
];

function RolesPermissions() {
  console.log('ROLES COMPONENT LOADED');

  const [data, setData] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPermissions();
  }, []);

  // ==========================
  // 🔐 FETCH PERMISSIONS (DEBUG ADDED)
  // ==========================
  const fetchPermissions = async () => {
    try {
      const res = await getPermissions();

      // 🔥 DEBUG LINE (THIS IS WHAT YOU ASKED FOR)
      console.log("PERMISSIONS RESPONSE:", res);

      // FIX: handle different response shapes safely
      const permissions =
        res?.data?.data ||
        res?.data ||
        res;

      setData(permissions);
    } catch (error) {
      console.error("ERROR FETCHING PERMISSIONS:", error);
    }
  };

  // ==========================
  // 🔁 TOGGLE LOGIC
  // ==========================
  const togglePermission = (role: string, key: AccessKey) => {
    const updated = data.map((r) => {
      if (r.role !== role) return r;

      const current = r.access[key];

      let newValue: string;

      if (key === 'reports') {
        if (current === 'none') newValue = 'view';
        else if (current === 'view') newValue = 'full';
        else newValue = 'none';
      } else {
        newValue = current === 'full' ? 'none' : 'full';
      }

      return {
        ...r,
        access: {
          ...r.access,
          [key]: newValue
        }
      };
    });

    setData(updated);
  };

  // ==========================
  // 💾 SAVE
  // ==========================
  const handleSave = async () => {
    setLoading(true);
    try {
      await updatePermissions(data);
    } catch (err) {
      console.error("ERROR SAVING PERMISSIONS:", err);
    }
    setLoading(false);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-md">
      <h2 className="text-lg font-semibold mb-4">
        Roles & Permissions
      </h2>

      {/* HEADER */}
      <div className="grid grid-cols-3 font-medium mb-2 text-gray-600">
        <div>Module</div>
        <div className="text-center">Admin</div>
        <div className="text-center">Accounts Staff</div>
      </div>

      {/* ROWS */}
      {modules.map((mod) => (
        <div
          key={mod.key}
          className="grid grid-cols-3 py-3 border-t items-center gap-2"
        >
          <div>{mod.label}</div>

          {['ADMIN', 'ACCOUNTS'].map((role) => {
            const roleData = data.find(
              (r) => r.role?.toUpperCase() === role
            );

            const value = roleData?.access?.[mod.key] || 'none';

            return (
              <div
                key={role}
                className="flex justify-center"
                style={{ pointerEvents: 'auto' }}
              >
                <PermissionToggle
                  value={value}
                  onToggle={() => togglePermission(role, mod.key)}
                  onViewToggle={
                    mod.key === 'reports'
                      ? () => togglePermission(role, mod.key)
                      : undefined
                  }
                />
              </div>
            );
          })}
        </div>
      ))}

      {/* SAVE BUTTON */}
      <button
        onClick={handleSave}
        disabled={loading}
        className="mt-5 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
      >
        {loading ? 'Saving...' : 'Save Changes'}
      </button>
    </div>
  );
}

export default RolesPermissions;