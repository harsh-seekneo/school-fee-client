// ============================================================
// ⚙️ SYSTEM SETTINGS TAB
// ============================================================

import React, { useEffect, useState } from 'react';
import { Save, Upload, Settings } from 'lucide-react';
import ToggleSwitch from './ToggleSwitch';
import { getSchoolSettings, patchSchoolSettings, uploadSchoolLogo, upsertSchoolSettings } from '../../features/settings/settings.api';
import { FALLBACK_SCHOOL_LOGO_URL, SCHOOL_BRANDING_UPDATED_EVENT, resolveSchoolAssetUrl } from '../../features/settings/schoolBranding';
import type {  UpsertSchoolSettingPayload } from '../../features/settings/settings.types';

// --------------------------
// Session timeout options
// --------------------------
const TIMEOUT_OPTIONS = [
  { label: '15 Mins', value: 15 },
  { label: '30 Mins', value: 30 },
  { label: '45 Mins', value: 45 },
  { label: '60 Mins', value: 60 },
  { label: '2 Hours', value: 120 },
];

// --------------------------
// Form state shape
// --------------------------
interface FormState {
  schoolName: string;
  schoolCode: string;
  contactEmail: string;
  logoUrl: string;
  sessionTimeout: number;
  autoLogout: boolean;
}

interface FormErrors {
  schoolName?: string;
  schoolCode?: string;
  contactEmail?: string;
}

// --------------------------
// Component
// --------------------------
const SystemSettings: React.FC = () => {
  const [form, setForm] = useState<FormState>({
    schoolName: '',
    schoolCode: '',
    contactEmail: '',
    logoUrl: '',
    sessionTimeout: 30,
    autoLogout: true,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [toast, setToast] =
    useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // --------------------------
  // Toast helper
  // --------------------------
  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // --------------------------
  // Fetch settings
  // --------------------------
 useEffect(() => {
  let cancelled = false;

  const load = async () => {
    setLoading(true);
    try {
      const data = await getSchoolSettings();
      if (!cancelled && data) {
        setForm({
          schoolName: data.schoolName ?? '',
          schoolCode: data.schoolCode ?? '',
          contactEmail: data.contactEmail ?? '',
          logoUrl: data.logoUrl ?? '',
          sessionTimeout: data.sessionTimeout ?? 30,
          autoLogout: data.autoLogout ?? true,
        });
      }
    } catch {
      if (!cancelled) showToast('Failed to load settings.', 'error');
    } finally {
      if (!cancelled) setLoading(false);
    }
  };

  load();

  return () => { cancelled = true; };
}, []);

  // --------------------------
  // Validate
  // --------------------------
  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!form.schoolName.trim()) {
      newErrors.schoolName = 'School name is required';
    }
    if (!form.schoolCode.trim()) {
      newErrors.schoolCode = 'School code is required';
    }
    if (
      form.contactEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail)
    ) {
      newErrors.contactEmail = 'Enter a valid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // --------------------------
  // Handle field change
  // --------------------------
  const handleChange = (
    field: keyof FormState,
    value: string | number | boolean
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  // --------------------------
  // Auto logout PATCH (instant toggle)
  // --------------------------
  const handleAutoLogoutToggle = async (checked: boolean) => {
    handleChange('autoLogout', checked);
    try {
      await patchSchoolSettings({ autoLogout: checked });
    } catch {
      // revert on failure
      handleChange('autoLogout', !checked);
      showToast('Failed to update auto logout.', 'error');
    }
  };

  // --------------------------
  // Upload logo to backend and store the returned server URL.
  // --------------------------
  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingLogo(true);
    try {
      const updatedSettings = await uploadSchoolLogo(file);
      handleChange('logoUrl', updatedSettings.logoUrl || '');
      window.dispatchEvent(new Event(SCHOOL_BRANDING_UPDATED_EVENT));
      showToast('Logo uploaded successfully');
    } catch {
      showToast('Failed to upload logo. Please use a JPG, PNG, WEBP, or GIF under 2 MB.', 'error');
    } finally {
      setUploadingLogo(false);
      e.target.value = '';
    }
  };

  // --------------------------
  // Save all settings
  // --------------------------
  const handleSave = async () => {
    if (!validate()) return;

    setSaving(true);
    try {
      const payload: UpsertSchoolSettingPayload = {
        schoolName: form.schoolName.trim(),
        schoolCode: form.schoolCode.trim().toUpperCase(),
        contactEmail: form.contactEmail.trim().toLowerCase(),
        logoUrl: form.logoUrl,
        sessionTimeout: form.sessionTimeout,
        autoLogout: form.autoLogout,
      };

      await upsertSchoolSettings(payload);
      showToast('Settings saved successfully');
    } catch {
      showToast('Failed to save settings. Please try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  // --------------------------
  // Loading skeleton
  // --------------------------
  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        {[1, 2].map((i) => (
          <div key={i} className="border border-gray-200 rounded-xl p-5 space-y-4">
            <div className="h-5 bg-gray-100 rounded w-40" />
            <div className="h-10 bg-gray-100 rounded w-full" />
            <div className="h-10 bg-gray-100 rounded w-2/3" />
          </div>
        ))}
      </div>
    );
  }

  // --------------------------
  // Render
  // --------------------------
  return (
    <div className="relative space-y-5">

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

      {/* ─── General Settings Card ─── */}
      <div className="border border-gray-200 rounded-xl p-5">
        <h3 className="text-base font-semibold text-gray-900 mb-5">
          General Settings
        </h3>

        <div className="space-y-4">
          {/* School Name */}
          <div>
            <label
              htmlFor="schoolName"
              className="block text-sm font-medium text-gray-700 mb-1.5"
            >
              School Name
            </label>
            <input
              id="schoolName"
              type="text"
              value={form.schoolName}
              onChange={(e) => handleChange('schoolName', e.target.value)}
              className={[
                'w-full px-3 py-2.5 text-sm border rounded-lg outline-none transition-colors',
                errors.schoolName
                  ? 'border-red-400 focus:border-red-500 bg-red-50'
                  : 'border-gray-300 focus:border-blue-500 bg-white',
              ].join(' ')}
            />
            {errors.schoolName && (
              <p className="mt-1 text-xs text-red-500">{errors.schoolName}</p>
            )}
          </div>

          {/* School Logo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              School Logo
            </label>
            <div className="flex items-center gap-3">
              {/* Logo preview */}
              <div className="w-14 h-14 rounded-xl border border-gray-200 bg-gray-50 flex items-center justify-center overflow-hidden flex-shrink-0">
                {form.logoUrl ? (
                  <img
                    src={resolveSchoolAssetUrl(form.logoUrl) || FALLBACK_SCHOOL_LOGO_URL}
                    alt="School logo"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <Settings size={22} className="text-gray-300" />
                )}
              </div>

              {/* Upload button */}
              <label
                htmlFor="logoUpload"
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <Upload size={15} />
                {uploadingLogo ? 'Uploading...' : 'Upload Logo'}
                <input
                  id="logoUpload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploadingLogo}
                  onChange={handleLogoUpload}
                />
              </label>
            </div>
          </div>

          {/* Contact Email */}
          <div>
            <label
              htmlFor="contactEmail"
              className="block text-sm font-medium text-gray-700 mb-1.5"
            >
              Contact Email
            </label>
            <input
              id="contactEmail"
              type="email"
              value={form.contactEmail}
              onChange={(e) => handleChange('contactEmail', e.target.value)}
              className={[
                'w-full px-3 py-2.5 text-sm border rounded-lg outline-none transition-colors',
                errors.contactEmail
                  ? 'border-red-400 focus:border-red-500 bg-red-50'
                  : 'border-gray-300 focus:border-blue-500 bg-white',
              ].join(' ')}
            />
            {errors.contactEmail && (
              <p className="mt-1 text-xs text-red-500">{errors.contactEmail}</p>
            )}
          </div>
        </div>
      </div>

      {/* ─── Session Settings Card ─── */}
      <div className="border border-gray-200 rounded-xl p-5">
        <h3 className="text-base font-semibold text-gray-900 mb-5">
          Session Settings
        </h3>

        <div className="space-y-4">
          {/* Session Timeout */}
          <div>
            <label
              htmlFor="sessionTimeout"
              className="block text-sm font-medium text-gray-700 mb-1.5"
            >
              Session Timeout Duration
            </label>
            <select
              id="sessionTimeout"
              value={form.sessionTimeout}
              onChange={(e) =>
                handleChange('sessionTimeout', Number(e.target.value))
              }
              className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:border-blue-500 bg-white"
            >
              {TIMEOUT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Auto Logout Toggle */}
          <div className="flex items-center justify-between py-1">
            <div>
              <p className="text-sm font-medium text-gray-700">
                Auto Logout
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                Automatically log out inactive users
              </p>
            </div>
            <ToggleSwitch
              checked={form.autoLogout}
              onChange={handleAutoLogoutToggle}
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-2 pb-1 border-t border-gray-100">
        <p className="text-sm text-gray-400">
          Changes are saved automatically
        </p>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
        >
          <Save size={15} />
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
};

export default SystemSettings;
