import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import ToggleSwitch from './ToggleSwitch';
import type {
  CreateUserPayload,
  UpdateUserPayload,
  User,
} from '../../features/settings/user.types';

export interface UserRoleOption {
  label: string;
  value: string;
  name: string;
}

interface AddUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateUserPayload | UpdateUserPayload) => Promise<void>;
  editUser?: User | null;
  roleOptions: UserRoleOption[];
  rolesLoading?: boolean;
}

interface FormState {
  fullName: string;
  email: string;
  roleId: string;
  password: string;
  isActive: boolean;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  roleId?: string;
  password?: string;
}

const getInitialForm = (user: User | null): FormState => ({
  fullName: user?.fullName ?? '',
  email: user?.email ?? '',
  roleId: user?.roleId?._id ?? '',
  password: '',
  isActive: user?.isActive ?? true,
});

const AddUserModal: React.FC<AddUserModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editUser = null,
  roleOptions,
  rolesLoading = false,
}) => {
  const isEditMode = Boolean(editUser);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState<FormState>(() => getInitialForm(editUser));
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm(getInitialForm(editUser));
      setErrors({});
    }
  }, [editUser, isOpen]);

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

    if (!form.roleId) {
      newErrors.roleId = 'Role is required';
    }

    if (!isEditMode && !form.password.trim()) {
      newErrors.password = 'Password is required';
    } else if (form.password && form.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const payload: CreateUserPayload | UpdateUserPayload = {
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        roleId: form.roleId,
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
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 id="modal-title" className="text-lg font-semibold text-gray-900">
            {isEditMode ? 'Edit User' : 'Add New User'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">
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
            {errors.fullName && <p className="mt-1 text-xs text-red-500">{errors.fullName}</p>}
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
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
            {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="roleId" className="block text-sm font-medium text-gray-700 mb-1">
              Role
            </label>
            <select
              id="roleId"
              value={form.roleId}
              onChange={(e) => handleChange('roleId', e.target.value)}
              disabled={rolesLoading}
              className={[
                'w-full px-3 py-2.5 text-sm border rounded-lg outline-none transition-colors bg-white',
                errors.roleId
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-gray-300 focus:border-blue-500',
              ].join(' ')}
            >
              <option value="">{rolesLoading ? 'Loading roles...' : 'Select role'}</option>
              {roleOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {errors.roleId && <p className="mt-1 text-xs text-red-500">{errors.roleId}</p>}
          </div>

          <div>
  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
    Password
    {isEditMode && (
      <span className="text-gray-400 font-normal ml-1">
        (leave blank to keep current)
      </span>
    )}
  </label>

  <div className="relative">
    <input
      id="password"
      type={showPassword ? 'text' : 'password'}
      value={form.password}
      onChange={(e) => handleChange('password', e.target.value)}
      placeholder="Enter password"
      className={[
        'w-full px-3 py-2.5 pr-10 text-sm border rounded-lg outline-none transition-colors',
        'placeholder:text-gray-400',
        errors.password
          ? 'border-red-400 focus:border-red-500 bg-red-50'
          : 'border-gray-300 focus:border-blue-500 bg-white',
      ].join(' ')}
    />

    {/* Eye Button */}
    <button
      type="button"
      onClick={() => setShowPassword((prev) => !prev)}
      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
    >
      {showPassword ? (
        // Eye Off Icon
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24">
          <path stroke="currentColor" strokeWidth="2" d="M3 3l18 18M10.58 10.58A2 2 0 0013.42 13.42M9.88 5.09A10.94 10.94 0 0112 5c5 0 9 7 9 7a16.18 16.18 0 01-2.26 2.94M6.53 6.53A16.42 16.42 0 003 12s4 7 9 7a9.77 9.77 0 004.47-1.03"/>
        </svg>
      ) : (
        // Eye Icon
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24">
          <path stroke="currentColor" strokeWidth="2" d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/>
          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
        </svg>
      )}
    </button>
  </div>

  {errors.password && (
    <p className="mt-1 text-xs text-red-500">{errors.password}</p>
  )}
</div>

          <div className="flex items-center justify-between py-1">
            <label htmlFor="isActive" className="text-sm font-medium text-gray-700">
              Status
            </label>
            <ToggleSwitch
              id="isActive"
              checked={form.isActive}
              onChange={(val) => handleChange('isActive', val)}
            />
          </div>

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
              disabled={loading || rolesLoading}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              {loading
                ? isEditMode
                  ? 'Saving...'
                  : 'Adding...'
                : isEditMode
                  ? 'Save Changes'
                  : 'Add User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddUserModal;
