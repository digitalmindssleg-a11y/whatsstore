import React from 'react';
import { usePage, Head } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import FeaturesSection from './components/FeaturesSection';
import ScreenshotsSection from './components/ScreenshotsSection';
import ThemesSection from './components/ThemesSection';
import HowItWorksSection from './components/HowItWorksSection';
import CustomerJourneySection from './components/CustomerJourneySection';
import WhyChooseUs from './components/WhyChooseUs';
import AboutUs from './components/AboutUs';
import TeamSection from './components/TeamSection';
import TestimonialsSection from './components/TestimonialsSection';
import PlansSection from './components/PlansSection';
import FaqSection from './components/FaqSection';
import NewsletterSection from './components/NewsletterSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import { useBrand } from '@/contexts/BrandContext';
import { THEME_COLORS } from '@/hooks/use-appearance';
import { useFavicon } from '@/hooks/use-favicon';
import { isDemoMode, getCookie } from '@/utils/helpers';

interface Plan {
  id: number;
  name: string;
  description: string;
  price: number;
  yearly_price?: number;
  duration: string;
  features?: string[];
  is_popular?: boolean;
  is_plan_enable: string;
}

interface Testimonial {
  id: number;
  name: string;
  role: string;
  company?: string;
  content: string;
  avatar?: string;
  rating: number;
}

interface Faq {
  id: number;
  question: string;
  answer: string;
}

interface CustomPage {
  id: number;
  title: string;
  slug: string;
}

interface FeaturedStore {
  id: number;
  name: string;
  description: string;
  slug: string;
  logo?: string;
}

interface LandingSettings {
  company_name: string;
  contact_email: string;
  contact_phone: string;
  contact_address: string;
  config_sections?: {
    sections: Array<{
      key: string;
      [key: string]: any;
    }>;
    theme?: {
      bg_type?: string;
      bg_shape?: string;
      gradient_direction?: string;
      primary_color?: string;
      secondary_color?: string;
      accent_color?: string;
      logo_light?: string;
      logo_dark?: string;
      favicon?: string;
    };
    colors?: {
      primary?: string;
      secondary?: string;
      accent?: string;
    };
    seo?: {
      meta_title?: string;
      meta_description?: string;
      meta_keywords?: string;
    };
    custom_css?: string;
    custom_js?: string;
    section_order?: string[];
    section_visibility?: {
      [key: string]: boolean;
    };
  };
}

interface PageProps {
  plans: Plan[];
  testimonials: Testimonial[];
  faqs: Faq[];
  customPages: CustomPage[];
  settings: LandingSettings;
  featuredStores?: FeaturedStore[];
  superadminLogoDark?: string;
  superadminLogoLight?: string;
  seo_data?: {
    meta_title?: string;
    meta_description?: string;
    meta_keywords?: string;
    meta_image?: string;
    meta_type?: string;
    twitter_card?: string;
  };
  flash?: {
    success?: string;
    error?: string;
  };
}

export default function LandingPage() {
  const { i18n } = useTranslation();
  const pageProps = usePage<PageProps>();
  const {
    plans,
    testimonials,
    faqs,
    customPages = [],
    settings,
    featuredStores = [],
    superadminLogoDark,
    superadminLogoLight,
    seo_data,
    flash,
  } = pageProps.props;
  const globalSettings = (pageProps.props as any).globalSettings;

  // Get brand colors
  const { themeColor, customColor } = useBrand();
  const configPrimaryColor =
    settings.config_sections?.theme?.primary_color ||
    settings.config_sections?.colors?.primary;
  const primaryColor =
    configPrimaryColor ||
    (themeColor === 'custom'
      ? customColor
      : THEME_COLORS[themeColor as keyof typeof THEME_COLORS] || '#10b77f');

  const userLanguage = (usePage().props as any).userLanguage;
  useFavicon();

  // Initialize i18n with default language
  React.useEffect(() => {
    if (userLanguage && i18n.language !== userLanguage) {
      i18n.changeLanguage(userLanguage);
    }
  }, [userLanguage, i18n]);

  // RTL Support for landing page - Apply immediately and persist
  const applyRTLDirection = React.useCallback(() => {
    const isDemo = globalSettings?.is_demo || false;
    const currentLang = userLanguage || globalSettings?.defaultLanguage || 'en';
    const isRTLLanguage = ['ar', 'he', 'fa', 'ur'].includes(currentLang);
    let dir = 'ltr';

    const getCookieVal = (name: string): string | null => {
      if (typeof document === 'undefined') return null;
      const value = `; ${document.cookie}`;
      const parts = value.split(`; ${name}=`);
      if (parts.length === 2) {
        const cookieValue = parts.pop()?.split(';').shift();
        return cookieValue ? decodeURIComponent(cookieValue) : null;
      }
      return null;
    };

    const layoutDirection = isDemo ? getCookieVal('layoutPosition') : globalSettings?.layoutDirection;
    const isRTLSetting = layoutDirection === 'right';

    if (isRTLLanguage || isRTLSetting) {
      dir = 'rtl';
    }

    document.documentElement.dir = dir;
    document.documentElement.setAttribute('dir', dir);
    document.body.dir = dir;

    return dir;
  }, [userLanguage, globalSettings?.defaultLanguage, globalSettings?.is_demo, globalSettings?.layoutDirection]);

  React.useLayoutEffect(() => {
    const direction = applyRTLDirection();
    const observer = new MutationObserver(() => {
      if (document.documentElement.dir !== direction) {
        document.documentElement.dir = direction;
        document.documentElement.setAttribute('dir', direction);
      }
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['dir'],
    });

    return () => observer.disconnect();
  }, [applyRTLDirection]);

  // Determine appearance mode (dark / light)
  let themeMode = 'light';
  if (isDemoMode()) {
    try {
      const themeSettings = getCookie('themeSettings');
      if (themeSettings) {
        const parsed = JSON.parse(themeSettings);
        themeMode = parsed.appearance || 'light';
      }
    } catch {
      // default
    }
  } else {
    themeMode = globalSettings?.themeMode || 'light';
  }
  const isDark = themeMode === 'dark';

  // Apply theme mode (dark/light) to document classes
  React.useEffect(() => {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const effectiveIsDark = themeMode === 'dark' || (themeMode === 'system' && prefersDark);

    document.documentElement.classList.toggle('dark', effectiveIsDark);
    document.body.classList.toggle('dark', effectiveIsDark);
  }, [themeMode]);

  // Custom CSS injection
  React.useEffect(() => {
    const customCss = settings.config_sections?.custom_css;
    if (customCss) {
      const styleId = 'landing-custom-css';
      let styleElement = document.getElementById(styleId);
      if (!styleElement) {
        styleElement = document.createElement('style');
        styleElement.id = styleId;
        document.head.appendChild(styleElement);
      }
      styleElement.textContent = customCss;
    }
  }, [settings.config_sections?.custom_css]);

  // Custom JS injection
  React.useEffect(() => {
    const customJs = settings.config_sections?.custom_js;
    if (customJs) {
      const scriptId = 'landing-custom-js';
      let scriptElement = document.getElementById(scriptId);
      if (scriptElement) {
        scriptElement.remove();
      }
      scriptElement = document.createElement('script');
      scriptElement.id = scriptId;
      scriptElement.textContent = customJs;
      document.body.appendChild(scriptElement);
    }
  }, [settings.config_sections?.custom_js]);

  // Scroll to hash target on initial load
  React.useEffect(() => {
    const scrollToHashTarget = () => {
      const hash = typeof window !== 'undefined' ? window.location.hash : '';
      if (!hash) return;
      const rawId = hash.replace(/^#/, '').trim();
      if (!rawId) return;

      const target =
        document.getElementById(rawId) ||
        document.getElementById(rawId.replace(/-/g, '_')) ||
        document.getElementById(rawId.replace(/_/g, '-')) ||
        document.querySelector(`[data-section="${rawId}"]`) ||
        document.querySelector(`section#${rawId}`);

      if (target) {
        const headerEl = document.querySelector('header');
        const headerHeight = headerEl ? headerEl.offsetHeight : 80;
        const targetTop = target.getBoundingClientRect().top + window.pageYOffset - headerHeight - 12;

        window.scrollTo({
          top: Math.max(0, targetTop),
          behavior: 'smooth',
        });
      }
    };

    const t1 = setTimeout(scrollToHashTarget, 80);
    const t2 = setTimeout(scrollToHashTarget, 300);
    const t3 = setTimeout(scrollToHashTarget, 700);

    window.addEventListener('hashchange', scrollToHashTarget);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      window.removeEventListener('hashchange', scrollToHashTarget);
    };
  }, []);

  // Section helpers
  const getSectionData = (key: string) => {
    return settings.config_sections?.sections?.find((section) => section.key === key) || {};
  };

  const isSectionVisible = (key: string) => {
    return settings.config_sections?.section_visibility?.[key] !== false;
  };

  const baseSectionOrder = settings.config_sections?.section_order || [
    'header',
    'hero',
    'features',
    'screenshots',
    'themes',
    'how_it_works',
    'customer_journey',
    'why_choose_us',
    'about',
    'team',
    'testimonials',
    'plans',
    'faq',
    'newsletter',
    'contact',
    'footer',
  ];

  const sectionOrder = (() => {
    const next = [...baseSectionOrder];
    if (!next.includes('how_it_works')) {
      const themesIdx = next.indexOf('themes');
      if (themesIdx !== -1) next.splice(themesIdx + 1, 0, 'how_it_works');
      else next.push('how_it_works');
    }
    if (!next.includes('customer_journey')) {
      const hiwIdx = next.indexOf('how_it_works');
      if (hiwIdx !== -1) next.splice(hiwIdx + 1, 0, 'customer_journey');
      else next.push('customer_journey');
    }
    return next;
  })();

  const hexToRgba = (color: string, alpha: number) => {
    if (!color) return `rgba(16, 183, 127, ${alpha})`;
    if (color.startsWith('rgba')) {
      return color.replace(/[\d\.]+\)$/g, `${alpha})`);
    }
    if (color.startsWith('rgb(')) {
      return color.replace('rgb(', 'rgba(').replace(')', `, ${alpha})`);
    }
    if (color.startsWith('#')) {
      let c = color.substring(1);
      if (c.length === 3) {
        c = c.split('').map((x) => x + x).join('');
      }
      if (c.length === 6) {
        const num = parseInt(c, 16);
        return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${alpha})`;
      }
    }
    return color;
  };

  // Dynamic color calculations matching reference project
  const deriveHarmoniousColor = (hex: string, hueShiftDeg: number = 25, lightnessShift: number = 0): string => {
    if (!hex || typeof hex !== 'string') return '#10b77f';
    let c = hex.replace('#', '').trim();
    if (c.length === 3) c = c.split('').map((x) => x + x).join('');
    if (c.length !== 6) return hex.startsWith('#') ? hex : `#${hex}`;

    const num = parseInt(c, 16);
    if (isNaN(num)) return hex;

    const r = ((num >> 16) & 255) / 255;
    const g = ((num >> 8) & 255) / 255;
    const b = (num & 255) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
        case g: h = ((b - r) / d + 2) / 6; break;
        case b: h = ((r - g) / d + 4) / 6; break;
      }
    }

    const newH = ((h * 360 + hueShiftDeg) % 360 + 360) % 360;
    const newS = Math.max(0.35, Math.min(0.95, s));
    const newL = Math.max(0.25, Math.min(0.75, l + lightnessShift));

    const a = newS * Math.min(newL, 1 - newL);
    const f = (n: number) => {
      const k = (n + newH / 30) % 12;
      const color = newL - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color).toString(16).padStart(2, '0');
    };

    return `#${f(0)}${f(8)}${f(4)}`;
  };

  const themeConfig = settings.config_sections?.theme || {};
  const defaultSecondary = deriveHarmoniousColor(primaryColor, 25, 0.04);
  const defaultAccent = deriveHarmoniousColor(primaryColor, -25, -0.04);
  const secondaryColor = (themeConfig.secondary_color && themeConfig.secondary_color !== '#8b5cf6')
    ? themeConfig.secondary_color
    : defaultSecondary;
  const accentColor = (themeConfig.accent_color && themeConfig.accent_color !== '#3b82f6')
    ? themeConfig.accent_color
    : defaultAccent;

  const isGradient = String(themeConfig.bg_type || '').toLowerCase() === 'gradient';
  const bgType = isGradient ? 'gradient' : 'solid';
  const gradientDirection = themeConfig.gradient_direction || 'vertical';
  const bgShape = String(themeConfig.bg_shape || 'none').toLowerCase().trim();

  // Background style that subtly blends with background shapes
  const getBackgroundStyle = (): React.CSSProperties => {
    if (bgType === 'gradient') {
      const dir =
        gradientDirection === 'horizontal'
          ? 'to right'
          : gradientDirection === 'diagonal'
          ? 'to bottom right'
          : 'to bottom';

      if (isDark) {
        return {
          background: `linear-gradient(${dir}, ${hexToRgba(primaryColor, 0.14)} 0%, ${hexToRgba(secondaryColor, 0.09)} 45%, ${hexToRgba(accentColor, 0.06)} 80%, rgba(15, 23, 42, 0.98) 100%)`,
          backgroundColor: '#0f172a',
        };
      }
      return {
        background: `linear-gradient(${dir}, ${hexToRgba(primaryColor, 0.07)} 0%, ${hexToRgba(secondaryColor, 0.05)} 45%, ${hexToRgba(accentColor, 0.04)} 80%, #ffffff 100%)`,
        backgroundColor: '#ffffff',
      };
    }

    return isDark ? { backgroundColor: '#0f172a' } : { backgroundColor: '#ffffff' };
  };

  // Global Background Shapes & Animations Canvas (Exact reference project implementation)
  const renderBackgroundShapes = () => {
    if (bgShape === 'none') return null;

    if (bgShape === 'square') {
      return (
        <div className="fixed inset-0 pointer-events-none overflow-hidden select-none z-0" aria-hidden="true">
          <div
            className="absolute -inset-10 text-gray-400/25 dark:text-gray-500/15"
            style={{
              backgroundImage:
                'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
              backgroundSize: '40px 40px',
              maskImage: 'radial-gradient(ellipse 70% 60% at 50% 50%, black 40%, transparent 80%)',
              WebkitMaskImage: 'radial-gradient(ellipse 70% 60% at 50% 50%, black 40%, transparent 80%)',
              animation: 'global-bg-grid-drift 14s linear infinite',
            }}
          />
          <div
            className="absolute top-20 right-16 w-36 sm:w-56 h-36 sm:h-56 rounded-3xl border border-gray-400/20 dark:border-gray-500/15"
            style={{ animation: 'global-bg-float-slow 8s ease-in-out infinite' }}
          />
          <div
            className="absolute bottom-24 left-16 w-28 sm:w-40 h-28 sm:h-40 rounded-2xl border border-dashed border-gray-400/25 dark:border-gray-500/15"
            style={{ animation: 'global-bg-float-reverse 9s ease-in-out infinite' }}
          />
        </div>
      );
    }

    if (bgShape === 'circle') {
      const circleSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="14" fill="none" stroke="${primaryColor}" stroke-opacity="${isDark ? '0.25' : '0.16'}" stroke-width="1.2"/>
        <circle cx="60" cy="60" r="28" fill="none" stroke="${primaryColor}" stroke-opacity="${isDark ? '0.20' : '0.12'}" stroke-width="1"/>
        <circle cx="60" cy="60" r="42" fill="none" stroke="${secondaryColor}" stroke-opacity="${isDark ? '0.16' : '0.10'}" stroke-width="1" stroke-dasharray="3 3"/>
        <circle cx="60" cy="60" r="56" fill="none" stroke="${primaryColor}" stroke-opacity="${isDark ? '0.12' : '0.07'}" stroke-width="0.8"/>
        <circle cx="60" cy="60" r="2.5" fill="${primaryColor}" fill-opacity="${isDark ? '0.45' : '0.3'}"/>
      </svg>`;
      const circleDataUrl = `url("data:image/svg+xml,${encodeURIComponent(circleSvg)}")`;

      return (
        <div className="fixed inset-0 pointer-events-none overflow-hidden select-none z-0" aria-hidden="true">
          <div
            className="absolute -inset-10"
            style={{
              backgroundImage: circleDataUrl,
              backgroundSize: '120px 120px',
              maskImage: 'radial-gradient(ellipse 90% 80% at 50% 50%, black 50%, transparent 95%)',
              WebkitMaskImage: 'radial-gradient(ellipse 90% 80% at 50% 50%, black 50%, transparent 95%)',
              animation: 'global-bg-circle-drift 18s linear infinite',
            }}
          />

          {/* Large Concentric Circles Array (Top Right / Hero) */}
          <div
            className="absolute top-12 right-6 sm:right-20 w-64 sm:w-96 h-64 sm:h-96 opacity-30 dark:opacity-20 pointer-events-none"
            style={{ animation: 'global-bg-shape-rotate-slow 35s linear infinite' }}
          >
            <svg viewBox="0 0 200 200" className="w-full h-full">
              <circle cx="100" cy="100" r="25" fill="none" stroke={primaryColor} strokeWidth="1.5" />
              <circle cx="100" cy="100" r="50" fill="none" stroke={primaryColor} strokeWidth="1.2" />
              <circle cx="100" cy="100" r="75" fill="none" stroke={secondaryColor} strokeWidth="1" strokeDasharray="5 5" />
              <circle cx="100" cy="100" r="95" fill="none" stroke={primaryColor} strokeWidth="1" />
              <circle cx="100" cy="100" r="4" fill={primaryColor} />
            </svg>
          </div>

          {/* Floating Concentric Rings (Mid Left / Features) */}
          <div
            className="absolute top-1/2 left-6 sm:left-20 w-48 sm:w-72 h-48 sm:h-72 opacity-25 dark:opacity-15 pointer-events-none"
            style={{ animation: 'global-bg-float-slow 8s ease-in-out infinite' }}
          >
            <svg viewBox="0 0 200 200" className="w-full h-full">
              <circle cx="100" cy="100" r="30" fill="none" stroke={secondaryColor} strokeWidth="1.5" />
              <circle cx="100" cy="100" r="60" fill="none" stroke={secondaryColor} strokeWidth="1.2" strokeDasharray="4 4" />
              <circle cx="100" cy="100" r="90" fill="none" stroke={primaryColor} strokeWidth="1" />
            </svg>
          </div>

          {/* Subtle Concentric Rings (Bottom Right / Plans & FAQ) */}
          <div
            className="absolute bottom-24 right-10 sm:right-28 w-36 sm:w-56 h-36 sm:h-56 opacity-25 dark:opacity-15 pointer-events-none"
            style={{ animation: 'global-bg-float-reverse 9s ease-in-out infinite' }}
          >
            <svg viewBox="0 0 200 200" className="w-full h-full">
              <circle cx="100" cy="100" r="35" fill="none" stroke={accentColor} strokeWidth="1.5" />
              <circle cx="100" cy="100" r="75" fill="none" stroke={accentColor} strokeWidth="1" strokeDasharray="6 6" />
            </svg>
          </div>
        </div>
      );
    }

    if (bgShape === 'pentagon') {
      const pentagonSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
        <polygon points="60,16 102,46 86,96 34,96 18,46" fill="none" stroke="${primaryColor}" stroke-opacity="${isDark ? '0.24' : '0.15'}" stroke-width="1.2"/>
        <polygon points="60,36 83,53 74,79 46,79 37,53" fill="${hexToRgba(primaryColor, isDark ? 0.05 : 0.03)}" stroke="${secondaryColor}" stroke-opacity="${isDark ? '0.18' : '0.10'}" stroke-width="1" stroke-dasharray="3 3"/>
        <circle cx="60" cy="60" r="2" fill="${primaryColor}" fill-opacity="${isDark ? '0.4' : '0.25'}"/>
        <circle cx="60" cy="16" r="1.5" fill="${primaryColor}" fill-opacity="${isDark ? '0.55' : '0.35'}"/>
        <circle cx="102" cy="46" r="1.5" fill="${primaryColor}" fill-opacity="${isDark ? '0.55' : '0.35'}"/>
        <circle cx="86" cy="96" r="1.5" fill="${primaryColor}" fill-opacity="${isDark ? '0.55' : '0.35'}"/>
        <circle cx="34" cy="96" r="1.5" fill="${primaryColor}" fill-opacity="${isDark ? '0.55' : '0.35'}"/>
        <circle cx="18" cy="46" r="1.5" fill="${primaryColor}" fill-opacity="${isDark ? '0.55' : '0.35'}"/>
      </svg>`;
      const pentagonDataUrl = `url("data:image/svg+xml,${encodeURIComponent(pentagonSvg)}")`;

      return (
        <div className="fixed inset-0 pointer-events-none overflow-hidden select-none z-0" aria-hidden="true">
          <div
            className="absolute -inset-10"
            style={{
              backgroundImage: pentagonDataUrl,
              backgroundSize: '120px 120px',
              maskImage: 'radial-gradient(ellipse 90% 80% at 50% 50%, black 50%, transparent 95%)',
              WebkitMaskImage: 'radial-gradient(ellipse 90% 80% at 50% 50%, black 50%, transparent 95%)',
              animation: 'global-bg-pentagon-drift 18s linear infinite',
            }}
          />

          {/* Large Floating Pentagon / Polygon Rig (Top Right / Hero) */}
          <div
            className="absolute top-16 right-8 sm:right-24 w-56 sm:w-80 h-56 sm:h-80 opacity-30 dark:opacity-20 pointer-events-none"
            style={{ animation: 'global-bg-shape-rotate-slow 32s linear infinite' }}
          >
            <svg viewBox="0 0 120 120" className="w-full h-full">
              <polygon
                points="60,10 108,45 90,102 30,102 12,45"
                fill="none"
                stroke={primaryColor}
                strokeWidth="1.5"
              />
              <polygon
                points="60,30 89,51 78,86 42,86 31,51"
                fill={hexToRgba(primaryColor, isDark ? 0.08 : 0.04)}
                stroke={secondaryColor}
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />
              <circle cx="60" cy="10" r="3" fill={primaryColor} />
              <circle cx="108" cy="45" r="3" fill={primaryColor} />
              <circle cx="90" cy="102" r="3" fill={primaryColor} />
              <circle cx="30" cy="102" r="3" fill={primaryColor} />
              <circle cx="12" cy="45" r="3" fill={primaryColor} />
            </svg>
          </div>

          {/* Floating Polygon with Dash Pattern (Mid Left / Features) */}
          <div
            className="absolute top-1/2 left-6 sm:left-20 w-44 sm:w-64 h-44 sm:h-64 opacity-25 dark:opacity-15 pointer-events-none"
            style={{ animation: 'global-bg-float-slow 8s ease-in-out infinite' }}
          >
            <svg viewBox="0 0 120 120" className="w-full h-full">
              <polygon
                points="60,10 108,45 90,102 30,102 12,45"
                fill="none"
                stroke={secondaryColor}
                strokeWidth="1.3"
                strokeDasharray="5 5"
              />
              <polygon
                points="60,32 87,52 77,84 43,84 33,52"
                fill={hexToRgba(secondaryColor, isDark ? 0.08 : 0.04)}
                stroke={primaryColor}
                strokeWidth="1"
              />
            </svg>
          </div>

          {/* Floating Accent Polygon (Bottom Right / Testimonials & FAQ) */}
          <div
            className="absolute bottom-28 right-10 sm:right-28 w-36 sm:w-52 h-36 sm:h-52 opacity-25 dark:opacity-15 pointer-events-none"
            style={{ animation: 'global-bg-float-reverse 10s ease-in-out infinite' }}
          >
            <svg viewBox="0 0 120 120" className="w-full h-full">
              <polygon
                points="60,10 108,45 90,102 30,102 12,45"
                fill="none"
                stroke={accentColor}
                strokeWidth="1.4"
              />
            </svg>
          </div>
        </div>
      );
    }

    if (bgShape === 'strips') {
      return (
        <div className="fixed inset-0 pointer-events-none overflow-hidden select-none z-0" aria-hidden="true">
          <div
            className="absolute -inset-10 opacity-15 dark:opacity-10"
            style={{
              backgroundImage: `repeating-linear-gradient(45deg, ${primaryColor}, ${primaryColor} 2px, transparent 2px, transparent 32px)`,
              maskImage: 'radial-gradient(ellipse 70% 60% at 50% 50%, black 40%, transparent 80%)',
              WebkitMaskImage: 'radial-gradient(ellipse 70% 60% at 50% 50%, black 40%, transparent 80%)',
            }}
          />
        </div>
      );
    }

    // Default: 'dots' with continuous atmospheric glow
    return (
      <div className="fixed inset-0 pointer-events-none overflow-hidden select-none z-0" aria-hidden="true">
        <div
          className="absolute -inset-10 text-gray-400/25 dark:text-gray-500/15"
          style={{
            backgroundImage: 'radial-gradient(currentColor 1.5px, transparent 1.5px)',
            backgroundSize: '28px 28px',
            maskImage: 'radial-gradient(ellipse 70% 60% at 50% 50%, black 40%, transparent 85%)',
            WebkitMaskImage: 'radial-gradient(ellipse 70% 60% at 50% 50%, black 40%, transparent 85%)',
            animation: 'global-bg-dots-drift 12s linear infinite',
          }}
        />
        {bgType === 'gradient' && (
          <div
            className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[750px] sm:w-[1100px] h-[500px] sm:h-[650px] opacity-25 dark:opacity-20 blur-3xl rounded-full"
            style={{
              background: `radial-gradient(ellipse at center, ${primaryColor} 0%, transparent 70%)`,
              animation: 'global-bg-glow-pulse 8s ease-in-out infinite',
            }}
          />
        )}
      </div>
    );
  };

  // Section components dictionary
  const sectionComponents = {
    header: () =>
      isSectionVisible('header') && (
        <Header
          settings={settings}
          sectionData={getSectionData('header')}
          customPages={customPages}
          brandColor={primaryColor}
          superadminLogoDark={superadminLogoDark}
          superadminLogoLight={superadminLogoLight}
        />
      ),
    hero: () =>
      isSectionVisible('hero') && (
        <HeroSection
          settings={settings}
          sectionData={getSectionData('hero')}
          brandColor={primaryColor}
        />
      ),
    features: () =>
      isSectionVisible('features') && (
        <FeaturesSection
          settings={settings}
          sectionData={getSectionData('features')}
          brandColor={primaryColor}
        />
      ),
    screenshots: () =>
      isSectionVisible('screenshots') && (
        <ScreenshotsSection
          settings={settings}
          globalSettings={globalSettings}
          sectionData={getSectionData('screenshots')}
          brandColor={primaryColor}
        />
      ),
    themes: () =>
      isSectionVisible('themes') && (
        <ThemesSection
          settings={settings}
          sectionData={getSectionData('themes')}
          brandColor={primaryColor}
        />
      ),
    how_it_works: () =>
      isSectionVisible('how_it_works') && (
        <HowItWorksSection
          settings={settings}
          sectionData={getSectionData('how_it_works')}
          brandColor={primaryColor}
        />
      ),
    customer_journey: () =>
      isSectionVisible('customer_journey') && (
        <CustomerJourneySection
          settings={settings}
          sectionData={getSectionData('customer_journey')}
          brandColor={primaryColor}
        />
      ),
    why_choose_us: () =>
      isSectionVisible('why_choose_us') && (
        <WhyChooseUs
          settings={settings}
          sectionData={getSectionData('why_choose_us')}
          brandColor={primaryColor}
        />
      ),
    about: () =>
      isSectionVisible('about') && (
        <AboutUs
          settings={settings}
          sectionData={getSectionData('about')}
          brandColor={primaryColor}
        />
      ),
    team: () =>
      isSectionVisible('team') && (
        <TeamSection
          settings={settings}
          sectionData={getSectionData('team')}
          brandColor={primaryColor}
        />
      ),
    testimonials: () =>
      isSectionVisible('testimonials') && (
        <TestimonialsSection
          testimonials={testimonials}
          settings={settings}
          sectionData={getSectionData('testimonials')}
          brandColor={primaryColor}
        />
      ),
    featured_stores: () =>
      isSectionVisible('featured_stores') &&
      featuredStores.length > 0 && (
        <div className="py-16">
          <div className="container mx-auto px-4">
            <h2
              className="text-3xl md:text-4xl font-bold text-center mb-12"
              style={{ color: primaryColor }}
            >
              Featured Stores
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredStores.map((store) => (
                <div
                  key={store.id}
                  className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow border border-gray-100 dark:border-gray-700"
                >
                  {store.logo && (
                    <img
                      src={store.logo}
                      alt={store.name}
                      className="w-16 h-16 object-cover rounded-xl mb-4"
                    />
                  )}
                  <h3 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">
                    {store.name}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-4">{store.description}</p>
                  <a
                    href={`/store/${store.slug}`}
                    className="inline-block px-4 py-2 rounded-xl text-white font-medium transition-colors"
                    style={{ backgroundColor: primaryColor }}
                  >
                    Visit Store
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      ),
    plans: () =>
      isSectionVisible('plans') && (
        <PlansSection
          plans={plans}
          settings={settings}
          sectionData={getSectionData('plans')}
          brandColor={primaryColor}
        />
      ),
    faq: () =>
      isSectionVisible('faq') && (
        <FaqSection
          faqs={faqs}
          settings={settings}
          sectionData={getSectionData('faq')}
          brandColor={primaryColor}
        />
      ),
    newsletter: () =>
      isSectionVisible('newsletter') && (
        <NewsletterSection
          flash={flash}
          settings={settings}
          sectionData={getSectionData('newsletter')}
          brandColor={primaryColor}
        />
      ),
    contact: () =>
      isSectionVisible('contact') && (
        <ContactSection
          flash={flash}
          settings={settings}
          sectionData={getSectionData('contact')}
          brandColor={primaryColor}
        />
      ),
    footer: () =>
      isSectionVisible('footer') && (
        <Footer
          settings={settings}
          sectionData={getSectionData('footer')}
          brandColor={primaryColor}
          superadminLogoLight={superadminLogoLight}
        />
      ),
  };

  const pageTitle = seo_data?.meta_title || settings.config_sections?.seo?.meta_title || settings.company_name || 'WhatsStore';
  const metaDescription = seo_data?.meta_description || settings.config_sections?.seo?.meta_description || '';
  const metaKeywords = seo_data?.meta_keywords || settings.config_sections?.seo?.meta_keywords || '';
  const metaImage = seo_data?.meta_image;

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        {metaDescription && <meta name="description" content={metaDescription} />}
        {metaKeywords && <meta name="keywords" content={metaKeywords} />}
        {metaImage && <meta property="og:image" content={metaImage} />}
      </Head>
      <div
        className="min-h-screen w-full max-w-full overflow-x-clip relative transition-colors duration-300"
        style={
          {
            scrollBehavior: 'smooth',
            ...getBackgroundStyle(),
            '--theme-color': primaryColor,
            '--primary': primaryColor,
            '--secondary': secondaryColor,
            '--accent': accentColor,
          } as React.CSSProperties
        }
      >
        {/* Global Keyframe Animations for Seamless Continuity */}
        <style>{`
          html {
            scroll-behavior: smooth;
          }
          section[id], [id] {
            scroll-margin-top: 5.5rem;
          }
          @keyframes global-bg-glow-pulse {
            0%, 100% { opacity: 0.22; transform: scale(1); }
            50% { opacity: 0.45; transform: scale(1.06); }
          }
          @keyframes global-bg-grid-drift {
            0% { background-position: 0px 0px; }
            100% { background-position: 40px 40px; }
          }
          @keyframes global-bg-circle-drift {
            0% { background-position: 0px 0px; }
            100% { background-position: 120px 120px; }
          }
          @keyframes global-bg-pentagon-drift {
            0% { background-position: 0px 0px; }
            100% { background-position: 120px 120px; }
          }
          @keyframes global-bg-dots-drift {
            0% { background-position: 0px 0px; }
            100% { background-position: 28px 28px; }
          }
          @keyframes global-bg-shape-rotate-slow {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          @keyframes global-bg-float-slow {
            0%, 100% { transform: translateY(0px) rotate(-8deg); }
            50% { transform: translateY(-16px) rotate(-4deg); }
          }
          @keyframes global-bg-float-reverse {
            0%, 100% { transform: translateY(0px) rotate(45deg); }
            50% { transform: translateY(14px) rotate(40deg); }
          }
        `}</style>

        {/* Global Background Shapes Canvas */}
        {renderBackgroundShapes()}

        {/* Continuous Landing Page Sections Wrapper */}
        <div className="relative z-10 w-full">
          {sectionOrder.map((sectionKey) => {
            const Component = sectionComponents[sectionKey as keyof typeof sectionComponents];
            return Component ? (
              <React.Fragment key={sectionKey}>{Component()}</React.Fragment>
            ) : null;
          })}
        </div>
      </div>
    </>
  );
}
