import { usePage } from '@inertiajs/react';
import { getImageUrl } from './image-helper';

declare global {
  interface Window {
    location: Location;
    appSettings?: any;
    page?: any;
    isDemo?: any;
  }
}

/**
 * Get full image path with smart fallbacks
 */
export const getImagePath = (path: string, pageProps?: any): string => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  if (path.startsWith('data:')) return path;

  // Use existing image-helper getImageUrl if possible
  try {
    return getImageUrl(path);
  } catch {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return path.startsWith('/') ? `${origin}${path}` : `${origin}/${path}`;
  }
};

/**
 * Get company ID based on user type
 */
export const getCompanyId = (auth: any): number => {
  if (!auth?.user) return 0;
  const userType = auth.user.type || auth.user.role;
  if (userType === 'superadmin' || userType === 'company') {
    return auth.user.id;
  }
  return auth.user.created_by || 0;
};

/**
 * Check if application is in demo mode
 */
export const isDemoMode = (props?: any): boolean => {
  try {
    const pageProps = props || (typeof window !== 'undefined' && (window as any).page?.props);
    const isDemo = pageProps?.globalSettings?.is_demo;
    return isDemo === true || isDemo === '1' || isDemo === 1 ||
      (typeof window !== 'undefined' && ((window as any).isDemo === true || (window as any).isDemo === '1' || (window as any).isDemo === 1));
  } catch {
    return false;
  }
};

export const isSaaS = (props?: any): boolean => {
  try {
    const pageProps = props || (typeof window !== 'undefined' && (window as any).page?.props);
    const isSaasValue = pageProps?.globalSettings?.is_saas;
    return isSaasValue === true || isSaasValue === '1' || isSaasValue === 1;
  } catch {
    return true; // WhatsStore is SaaS
  }
};

/**
 * Set cookie
 */
export const setCookie = (name: string, value: string, days: number = 365): void => {
  if (typeof document === 'undefined') return;
  const expires = new Date();
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
  document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/`;
};

/**
 * Get cookie
 */
export const getCookie = (name: string): string | null => {
  if (typeof document === 'undefined') return null;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) {
    const cookieValue = parts.pop()?.split(';').shift();
    return cookieValue ? decodeURIComponent(cookieValue) : null;
  }
  return null;
};

export const isUserRegistrationEnabled = (props?: any): boolean => {
  try {
    const pageProps = props || (typeof window !== 'undefined' && (window as any).page?.props);
    const settings = pageProps?.globalSettings || {};
    const userRegistrationEnabled = settings.userRegistrationEnabled;
    return userRegistrationEnabled === true || userRegistrationEnabled === '1' || userRegistrationEnabled === undefined;
  } catch {
    return true;
  }
};
