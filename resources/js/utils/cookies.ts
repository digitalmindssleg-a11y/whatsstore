// Cookie utility functions for theme data storage
export const setCookie = (name: string, value: string, days = 365) => {
  if (typeof document === 'undefined') return;
  const maxAge = days * 24 * 60 * 60;
  document.cookie = `${name}=${encodeURIComponent(value)};path=/;max-age=${maxAge};SameSite=Lax`;
};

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