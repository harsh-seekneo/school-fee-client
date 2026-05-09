import { useEffect, useState } from 'react';
import { API_ROOT_URL } from '../../services/apiConfig';
import { getPublicSchoolBranding } from './settings.api';

export const FALLBACK_SCHOOL_LOGO_URL = '/akahsara-logo.png';
export const SCHOOL_BRANDING_UPDATED_EVENT = 'school-branding-updated';

export const resolveSchoolAssetUrl = (url?: string | null) => {
  const cleanUrl = url?.trim();

  if (!cleanUrl) return '';

  if (
    cleanUrl.startsWith('http://') ||
    cleanUrl.startsWith('https://') ||
    cleanUrl.startsWith('blob:') ||
    cleanUrl.startsWith('data:')
  ) {
    return cleanUrl;
  }

  if (cleanUrl.startsWith('/uploads/')) {
    return `${API_ROOT_URL}${cleanUrl}`;
  }

  return cleanUrl;
};

export function useSchoolBranding() {
  const [schoolName, setSchoolName] = useState('');
  const [logoUrl, setLogoUrl] = useState(FALLBACK_SCHOOL_LOGO_URL);

  useEffect(() => {
    let cancelled = false;

    async function loadBranding() {
      try {
        const branding = await getPublicSchoolBranding();
        if (cancelled) return;

        setSchoolName(branding.schoolName || '');
        setLogoUrl(
          resolveSchoolAssetUrl(branding.logoUrl) || FALLBACK_SCHOOL_LOGO_URL
        );
      } catch {
        if (!cancelled) {
          setLogoUrl(FALLBACK_SCHOOL_LOGO_URL);
        }
      }
    }

    void loadBranding();
    window.addEventListener(SCHOOL_BRANDING_UPDATED_EVENT, loadBranding);

    return () => {
      cancelled = true;
      window.removeEventListener(SCHOOL_BRANDING_UPDATED_EVENT, loadBranding);
    };
  }, []);

  return { schoolName, logoUrl };
}
