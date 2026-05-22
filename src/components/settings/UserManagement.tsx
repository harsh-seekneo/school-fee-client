// ============================================================
// 👤 USER MANAGEMENT TAB
// ============================================================

import React, { useEffect, useState, useCallback } from 'react';
import { Search, Plus, Pencil, Trash2 } from 'lucide-react';
import AddUserModal, { type UserRoleOption } from './AddUserModal';
import { getUsers, createUser, updateUser, deleteUser, getRoles } from '../../features/settings/users.api';
import type { User, CreateUserPayload, UpdateUserPayload, Role } from '../../features/settings/user.types';
import { permissions } from '../../features/auth/permissions';
import { useCan } from '../../features/auth/useCan';

// --------------------------
// Helpers
// --------------------------
const formatLastLogin = (dateStr: string | null): string => {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  return date.toLocaleString('en-IN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

const getRoleBadgeStyle = (roleName: string): string => {
  switch (roleName?.toUpperCase()) {
    case 'ADMIN':
      return 'bg-purple-100 text-purple-700';
    case 'ACCOUNTANT':
      return 'bg-blue-100 text-blue-700';
    case 'STAFF':
      return 'bg-orange-100 text-orange-700';
    default:
      return 'bg-gray-100 text-gray-600';
  }
};

const getRoleLabel = (roleName: string): string => {
  switch (roleName?.toUpperCase()) {
    case 'ADMIN': return 'Admin';
    case 'ACCOUNTANT': return 'Accounts Staff';
    case 'STAFF': return 'Staff';
    default: return roleName ?? '—';
  }
};

const toRoleOption = (role: Role): UserRoleOption => ({
  label: getRoleLabel(role.name),
  value: role._id,
  name: role.name,
});

// --------------------------
// Component
// --------------------------
const UserManagement: React.FC = () => {
  const canCreate = useCan(permissions.users.create);
  const canUpdate = useCan(permissions.users.update);
  const canDelete = useCan(permissions.users.delete);
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [rolesLoading, setRolesLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search & filter
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);

  // Delete confirmation
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);
  const [deleteRemark, setDeleteRemark] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Toast
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // --------------------------
  // Show toast helper
  // --------------------------
  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const roleOptions = roles.map(toRoleOption);

  // --------------------------
  // Fetch users
  // --------------------------
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getUsers({ search, role: roleFilter });
      setUsers(data);
    } catch {
      setError('Failed to load users. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter]);

  const fetchRoles = useCallback(async () => {
    setRolesLoading(true);
    try {
      const data = await getRoles();
      setRoles(data.filter((role) => role.isActive));
    } catch {
      showToast('Failed to load roles. Please try again.', 'error');
      setRoles([]);
    } finally {
      setRolesLoading(false);
    }
  }, []);

  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchUsers();
    }, 300);
    return () => clearTimeout(debounce);
  }, [fetchUsers]);

  useEffect(() => {
    void fetchRoles();
  }, [fetchRoles]);

  // --------------------------
  // Create / Update user
  // --------------------------
  const handleSubmit = async (payload: CreateUserPayload | UpdateUserPayload) => {
    try {
      if (editUser) {
        await updateUser(editUser._id, payload as UpdateUserPayload);
        showToast('User updated successfully');
      } else {
        await createUser(payload as CreateUserPayload);
        showToast('User created successfully');
      }
      await fetchUsers();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Operation failed. Please try again.';
      showToast(message, 'error');
      throw new Error('submit failed'); // re-throw so modal stays open
    }
  };

  // --------------------------
  // Delete user
  // --------------------------
  const handleDelete = async (userId: string) => {
    const deletionRemark = deleteRemark.trim();
    if (!deletionRemark) {
      showToast('Deletion remark is required.', 'error');
      return;
    }

    setDeleteLoading(true);
    try {
      await deleteUser(userId, deletionRemark);
      showToast('User deleted successfully');
      setDeletingUserId(null);
      setDeleteRemark('');
      await fetchUsers();
    } catch {
      showToast('Failed to delete user.', 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  const openAddModal = () => {
    setEditUser(null);
    setIsModalOpen(true);
  };

  const openEditModal = (user: User) => {
    setEditUser(user);
    setIsModalOpen(true);
  };

  // --------------------------
  // Render
  // --------------------------
  return (
    <div className="relative">

      {/* Toast */}
      {toast && (
        <div
          className={[
            'fixed top-5 right-5 z-50 px-4 py-3 rounded-lg shadow-lg text-sm font-medium text-white transition-all',
            toast.type === 'success' ? 'bg-green-500' : 'bg-red-500',
          ].join(' ')}
        >
          {toast.message}
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        {/* Search */}
        <div className="relative flex-1">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email"
            className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:border-blue-500 bg-white placeholder:text-gray-400"
          />
        </div>

        {/* Role Filter */}
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-3 py-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:border-blue-500 bg-white text-gray-600 min-w-[140px]"
        >
          <option value="">All Roles</option>
          {roleOptions.map((role) => (
            <option key={role.value} value={role.name}>
              {role.label}
            </option>
          ))}
        </select>

        {canCreate && (
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            <Plus size={16} />
            Add User
          </button>
        )}
      </div>

      {/* Table */}
      <div className="border border-gray-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="text-left px-4 py-3 font-medium text-gray-600">Name</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Email</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Role</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Last Login</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {/* Loading skeleton */}
            {loading && (
              Array.from({ length: 3 }).map((_, i) => (
                <tr key={i} className="border-b border-gray-100 last:border-0">
                  {Array.from({ length: 6 }).map((__, j) => (
                    <td key={j} className="px-4 py-3">
                      <div className="h-4 bg-gray-100 rounded animate-pulse w-3/4" />
                    </td>
                  ))}
                </tr>
              ))
            )}

            {/* Error */}
            {!loading && error && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-red-500">
                  {error}
                </td>
              </tr>
            )}

            {/* Empty state */}
            {!loading && !error && users.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center">
                  <p className="text-gray-400 text-sm">No users found</p>
                  <p className="text-gray-300 text-xs mt-1">
                    {search || roleFilter ? 'Try adjusting your filters' : 'Add your first user to get started'}
                  </p>
                </td>
              </tr>
            )}

            {/* Data rows */}
            {!loading && !error && users.map((user) => (
              <tr
                key={user._id}
                className="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors"
              >
                {/* Name */}
                <td className="px-4 py-3 font-medium text-gray-800">
                  {user.fullName}
                </td>

                {/* Email */}
                <td className="px-4 py-3 text-gray-600">
                  {user.email}
                </td>

                {/* Role badge */}
                <td className="px-4 py-3">
                  <span
                    className={[
                      'inline-block px-2.5 py-1 text-xs font-medium rounded-full',
                      getRoleBadgeStyle(user.roleId?.name),
                    ].join(' ')}
                  >
                    {getRoleLabel(user.roleId?.name)}
                  </span>
                </td>

                {/* Status badge */}
                <td className="px-4 py-3">
                  <span
                    className={[
                      'inline-block px-2.5 py-1 text-xs font-medium rounded-full',
                      user.isActive
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-500',
                    ].join(' ')}
                  >
                    {user.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>

                {/* Last Login */}
                <td className="px-4 py-3 text-gray-500 text-xs">
                  {formatLastLogin(user.lastLoginAt)}
                </td>

                {/* Actions */}
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    {canUpdate && (
                      <button
                        onClick={() => openEditModal(user)}
                        aria-label={`Edit ${user.fullName}`}
                        className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Pencil size={15} />
                      </button>
                    )}

                    {canDelete && (
                      <button
                        onClick={() => {
                          setDeletingUserId(user._id);
                          setDeleteRemark('');
                        }}
                        aria-label={`Delete ${user.fullName}`}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Delete Confirmation Modal */}
      {deletingUserId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm mx-4 p-6">
            <h3 className="text-base font-semibold text-gray-900 mb-2">
              Delete User
            </h3>
            <p className="text-sm text-gray-500 mb-6">
              Are you sure you want to delete this user? This action cannot be undone.
            </p>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Deletion Remark
            </label>
            <textarea
              value={deleteRemark}
              onChange={(event) => setDeleteRemark(event.target.value)}
              maxLength={500}
              disabled={deleteLoading}
              className="mb-5 min-h-[88px] w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100 disabled:opacity-60"
              placeholder="Reason for deleting this user"
            />
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setDeletingUserId(null);
                  setDeleteRemark('');
                }}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deletingUserId)}
                disabled={deleteLoading || !deleteRemark.trim()}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-red-500 rounded-lg hover:bg-red-600 disabled:opacity-60 transition-colors"
              >
                {deleteLoading ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      <AddUserModal
      key={editUser?._id ?? 'new-user'}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
        editUser={editUser}
        roleOptions={roleOptions}
        rolesLoading={rolesLoading}
      />
    </div>
  );
};

export default UserManagement;
