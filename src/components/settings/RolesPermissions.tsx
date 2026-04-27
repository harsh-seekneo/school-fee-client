import { useEffect, useState } from 'react';
import { getPermissions, updatePermissions } from '../../api/settings';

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

  console.log("ROLES COMPONENT LOADED"); // ✅ ADD HERE

const [data, setData] = useState<Permission[]>([]);
const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPermissions();
  }, []);

  const fetchPermissions = async () => {
    const res = await getPermissions();
    setData(res);
  };

  const togglePermission = (role: string, key: AccessKey) => {
    const updated = data.map((r) => {
      if (r.role === role) {
        const current = r.access[key];

        if (key === 'reports') {
          r.access[key] =
            current === 'none'
              ? 'view'
              : current === 'view'
              ? 'full'
              : 'none';
        } else {
          r.access[key] = current === 'full' ? 'none' : 'full';
        }
      }
      return r;
    });

    setData([...updated]);
  };

  const handleSave = async () => {
    setLoading(true);
    await updatePermissions({ permissions: data });
    setLoading(false);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-md">
      <h2 className="text-lg font-semibold mb-4">
        Roles & Permissions
      </h2>

      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b text-gray-500 text-sm">
            <th className="py-2">Module</th>
            <th>Admin</th>
            <th>Accounts Staff</th>
          </tr>
        </thead>

        <tbody>
          {modules.map((mod) => (
            <tr key={mod.key} className="border-b">
              <td className="py-3">{mod.label}</td>

              {['ADMIN', 'ACCOUNTS'].map((role) => {
                const roleData = data.find((r) => r.role === role);
                const value = roleData?.access?.[mod.key] || 'none';

                return (
                  <td key={role} className="py-3">
                    <button
                      onClick={() =>
                        togglePermission(role, mod.key)
                      }
                      className={`px-3 py-1 rounded ${
                        value === 'full'
                          ? 'bg-green-500 text-white'
                          : 'bg-gray-300'
                      }`}
                    >
                      {value === 'view' ? 'View Only' : value}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      <button
        onClick={handleSave}
        className="mt-5 bg-blue-600 text-white px-4 py-2 rounded"
      >
        Save Changes
      </button>
    </div>
  );
}

export default RolesPermissions;