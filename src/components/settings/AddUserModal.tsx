// ============================================================
// ➕ ADD / EDIT USER MODAL
// ============================================================

import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import ToggleSwitch from './ToggleSwitch';
import type { CreateUserPayload, UpdateUserPayload, User } from '../../features/settings/user.types';

// --------------------------
// Role options — matches seed
// --------------------------
const ROLE_OPTIONS = [
  { label: 'Admin', value: 'ADMIN' },
  { label: 'Accounts Staff', value: 'ACCOUNTANT' },
  { label: 'Staff', value: 'STAFF' },
];

interface AddUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateUserPayload | UpdateUserPayload) => Promise<void>;
  editUser?: User | null; // if passed → Edit mode
  roleOptions?: { label: string; value: string }[]; // dynamic roles from API
}

interface FormState {
  fullName: string;
  email: string;
  roleName: string; // role name string — mapped to roleId on submit
  password: string;
  isActive: boolean;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  roleName?: string;
  password?: string;
}

const getInitialForm = (user: User | null): FormState => ({
  fullName: user?.fullName ?? '',
  email: user?.email ?? '',
  roleName: user?.roleId?.name ?? '',
  password: '',
  isActive: user?.isActive ?? true,
});

const AddUserModal: React.FC<AddUserModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editUser = null,
  roleOptions = ROLE_OPTIONS,
}) => {
  const isEditMode = Boolean(editUser);

  const [form, setForm] = useState<FormState>(() => getInitialForm(editUser));

  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  

  // --------------------------
  // Validation
  // --------------------------
  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!form.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }

    if (!form.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = 'Enter a valid email address';
    }

    if (!form.roleName) {
      newErrors.roleName = 'Role is required';
    }

    if (!isEditMode && !form.password.trim()) {
      newErrors.password = 'Password is required';
    } else if (form.password && form.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // --------------------------
  // Submit
  // --------------------------
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const payload: CreateUserPayload | UpdateUserPayload = {
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        roleName: form.roleName, // backend can resolve by name OR pass roleId
        isActive: form.isActive,
        ...(form.password.trim() ? { password: form.password } : {}),
      };

      await onSubmit(payload);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof FormState, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    // Clear error on change
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  // --------------------------
  // Trap focus / close on Escape
  // --------------------------
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    // Backdrop
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      {/* Modal Card */}
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 p-6">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2
            id="modal-title"
            className="text-lg font-semibold text-gray-900"
          >
            {isEditMode ? 'Edit User' : 'Add New User'}
          </h2>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="space-y-4">

          {/* Full Name */}
          <div>
            <label
              htmlFor="fullName"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Name
            </label>
            <input
              id="fullName"
              type="text"
              value={form.fullName}
              onChange={(e) => handleChange('fullName', e.target.value)}
              placeholder="Enter full name"
              className={[
                'w-full px-3 py-2.5 text-sm border rounded-lg outline-none transition-colors',
                'placeholder:text-gray-400',
                errors.fullName
                  ? 'border-red-400 focus:border-red-500 bg-red-50'
                  : 'border-gray-300 focus:border-blue-500 bg-white',
              ].join(' ')}
            />
            {errors.fullName && (
              <p className="mt-1 text-xs text-red-500">{errors.fullName}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="user@school.edu"
              className={[
                'w-full px-3 py-2.5 text-sm border rounded-lg outline-none transition-colors',
                'placeholder:text-gray-400',
                errors.email
                  ? 'border-red-400 focus:border-red-500 bg-red-50'
                  : 'border-gray-300 focus:border-blue-500 bg-white',
              ].join(' ')}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-500">{errors.email}</p>
            )}
          </div>

          {/* Role */}
          <div>
            <label
              htmlFor="roleName"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Role
            </label>
            <select
              id="roleName"
              value={form.roleName}
              onChange={(e) => handleChange('roleName', e.target.value)}
              className={[
                'w-full px-3 py-2.5 text-sm border rounded-lg outline-none transition-colors bg-white',
                errors.roleName
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-gray-300 focus:border-blue-500',
              ].join(' ')}
            >
              <option value="">Select role</option>
              {roleOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            {errors.roleName && (
              <p className="mt-1 text-xs text-red-500">{errors.roleName}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Password{isEditMode && (
                <span className="text-gray-400 font-normal ml-1">
                  (leave blank to keep current)
                </span>
              )}
            </label>
            <input
              id="password"
              type="password"
              value={form.password}
              onChange={(e) => handleChange('password', e.target.value)}
              placeholder="Enter password"
              className={[
                'w-full px-3 py-2.5 text-sm border rounded-lg outline-none transition-colors',
                'placeholder:text-gray-400',
                errors.password
                  ? 'border-red-400 focus:border-red-500 bg-red-50'
                  : 'border-gray-300 focus:border-blue-500 bg-white',
              ].join(' ')}
            />
            {errors.password && (
              <p className="mt-1 text-xs text-red-500">{errors.password}</p>
            )}
          </div>

          {/* Status Toggle */}
          <div className="flex items-center justify-between py-1">
            <label
              htmlFor="isActive"
              className="text-sm font-medium text-gray-700"
            >
              Status
            </label>
            <ToggleSwitch
              id="isActive"
              checked={form.isActive}
              onChange={(val) => handleChange('isActive', val)}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              {loading
                ? isEditMode ? 'Saving...' : 'Adding...'
                : isEditMode ? 'Save Changes' : 'Add User'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default AddUserModal;