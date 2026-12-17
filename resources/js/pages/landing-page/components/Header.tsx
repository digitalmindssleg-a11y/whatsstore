import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Menu, X, ArrowRight, LayoutDashboard, LogIn, ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { isUserRegistrationEnabled, getImagePath, getCookie, isDemoMode } from '@/utils/helpers';

interface CustomPage {
  id: number;
  title: string;
  slug: string;
}

interface HeaderProps {
  brandColor?: string;
  settings: {
    company_name: string;
    config_sections?: any;
    [key: string]: any;
  };
  sectionData?: {
    variant?: 'full-width' | 'floating' | 'minimal' | 'center-logo' | string;
    transparent?: boolean | string | number;
    sticky?: boolean;
    blur_effect?: boolean;
    background_color?: string;
    text_color?: string;
    button_style?: 'gradient' | 'solid' | 'outline' | 'glass' | string;
    cta_text?: string;
    login_text?: string;
    show_login?: boolean;
    navigation?: Array<{
      text: string;
      type?: 'link' | 'page' | string;
      url?: string;
      open_in_new_tab?: boolean | string | number;
      page_id?: string | number;
    }>;
    [key: string]: any;
  };
  customPages?: CustomPage[];
  user?: any;
  superadminLogoDark?: string;
  superadminLogoLight?: string;
}

let globalNavVisibleCount: number | null = null;

export default function Header({
  settings,
  sectionData,
  customPages = [],
  brandColor = '#10b77f',
  user,
  superadminLogoDark,
  superadminLogoLight
}: HeaderProps) {
  const { t } = useTranslation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(() => (typeof window !== 'undefined' ? window.scrollY > 20 : false));
  const [hoveredButton, setHoveredButton] = useState(false);
  const { props, url } = usePage();
  const authUser = user || (props as any).auth?.user;
  const globalSettings = (props as any).globalSettings || {};
  const isDemo = isDemoMode(props);

  const logoLight = superadminLogoLight || globalSettings.logoLight || 'logo/logo-light.png';
  const logoDark = superadminLogoDark || globalSettings.logoDark || 'logo/logo-dark.png';

  const resolveIsDark = useCallback(() => {
    if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
      return true;
    }
    let mode = 'light';
    if (isDemo) {
      const themeSettings = getCookie('themeSettings');
      if (themeSettings) {
        try {
          const parsed = JSON.parse(themeSettings);
          mode = parsed.appearance || 'light';
        } catch {
          mode = 'light';
        }
      }
    } else {
      mode = globalSettings?.themeMode || 'light';
    }
    const prefersDark = typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
    return mode === 'dark' || (mode === 'system' && prefersDark);
  }, [globalSettings?.themeMode, isDemo]);

  const [isDark, setIsDark] = useState<boolean>(() => resolveIsDark());

  useEffect(() => {
    setIsDark(resolveIsDark());

    const updateFromDOM = () => {
      const docIsDark = document.documentElement.classList.contains('dark');
      setIsDark(docIsDark);
    };

    const observer = new MutationObserver(() => {
      updateFromDOM();
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    const mediaQuery = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    const handleMediaChange = () => {
      setIsDark(resolveIsDark());
    };
    mediaQuery?.addEventListener('change', handleMediaChange);

    return () => {
      observer.disconnect();
      mediaQuery?.removeEventListener('change', handleMediaChange);
    };
  }, [resolveIsDark]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const variant = sectionData?.variant || 'floating';
  const isSticky = sectionData?.sticky !== false;
  const isHomePage = url === '/' || url === '' || url.startsWith('/?') || (typeof route === 'function' && Boolean(route().current?.('home')));
  const isTransparent = isHomePage && (sectionData?.transparent === true || sectionData?.transparent === 'true' || sectionData?.transparent === 1 || sectionData?.transparent === '1');
  const hasBlur = sectionData?.blur_effect !== false;
  const showLogin = sectionData?.show_login !== false;

  const hexToRgba = (color: string, alpha: number) => {
    if (!color) return `rgba(255, 255, 255, ${alpha})`;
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
    let l = (max + min) / 2;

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
      const colorVal = newL - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * colorVal).toString(16).padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  };

  const themeConfig = (settings as any)?.config_sections?.theme || {};
  const primaryColor = themeConfig.primary_color || brandColor || '#10b77f';
  const defaultSecondary = deriveHarmoniousColor(primaryColor, 25, 0.04);
  const defaultAccent = deriveHarmoniousColor(primaryColor, -25, -0.04);
  const secondaryColor = (themeConfig.secondary_color && themeConfig.secondary_color !== '#ffffff')
    ? themeConfig.secondary_color
    : defaultSecondary;
  const accentColor = (themeConfig.accent_color && themeConfig.accent_color !== '#f7f7f7')
    ? themeConfig.accent_color
    : defaultAccent;

  const isGradient = String(themeConfig.bg_type || '').toLowerCase() === 'gradient';
  const isSolid = !isGradient;

  const buttonStyle = sectionData?.button_style || 'gradient';
  const ctaText = sectionData?.cta_text?.trim() || t('Get Started');
  const loginText = sectionData?.login_text?.trim() || t('Login');

  const navTextColor = isDark ? '#f3f4f6' : (sectionData?.text_color || '#1f2937');

  const pageCustomPages = (customPages && customPages.length > 0)
    ? customPages
    : ((props as any).customPages || []);

  // Navigation items: only navigations configured from settings, custom pages are not added back
  const navLinks: Array<{ name: string; href: string; openInNewTab: boolean; type: 'link' | 'page' }> = Array.isArray(sectionData?.navigation) && sectionData.navigation.length > 0
    ? sectionData.navigation
        .filter((item: any) => item && typeof item === 'object' && item.text && String(item.text).trim())
        .map((item: any) => {
          let href = '#';
          if (item.type === 'page') {
            const pageVal = String(item.url || item.page_id || '').trim();
            const matchedPage = pageCustomPages.find(
              (p: any) => String(p.slug) === pageVal || String(p.id) === pageVal
            );
            if (matchedPage) {
              href = matchedPage.slug ? (typeof route === 'function' ? route('custom-page.show', matchedPage.slug) : `/page/${matchedPage.slug}`) : `/page/${matchedPage.id}`;
            } else if (pageVal) {
              href = isNaN(Number(pageVal)) ? (typeof route === 'function' ? route('custom-page.show', pageVal) : `/page/${pageVal}`) : `/page/${pageVal}`;
            }
          } else {
            const rawUrl = item.url ? String(item.url).trim() : '#';
            if (rawUrl.startsWith('www.')) {
              href = `https://${rawUrl}`;
            } else {
              href = rawUrl;
            }
          }

          const isOpenInNewTab =
            item.open_in_new_tab === true ||
            item.open_in_new_tab === 1 ||
            item.open_in_new_tab === '1' ||
            item.open_in_new_tab === 'true';

          return {
            name: String(item.text).trim(),
            href,
            openInNewTab: isOpenInNewTab,
            type: (item.type === 'page' ? 'page' : 'link') as 'link' | 'page',
          };
        })
    : [];

  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const headerRowRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const measureContainerRef = useRef<HTMLDivElement>(null);

  const [visibleCount, setVisibleCount] = useState<number>(() => {
    if (typeof globalNavVisibleCount === 'number') {
      return Math.min(globalNavVisibleCount, navLinks.length);
    }
    if (typeof window !== 'undefined') {
      const w = window.innerWidth;
      if (w < 768) return navLinks.length;
      if (w < 1024) return Math.min(2, navLinks.length);
      if (w < 1280) return Math.min(4, navLinks.length);
      return Math.min(6, navLinks.length);
    }
    return Math.min(6, navLinks.length);
  });

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!moreRef.current || !moreRef.current.contains(target)) {
        setIsMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Dynamic wrap detection: only move links to "More" when wrapping is required
  const calculateVisibleLinks = useCallback(() => {
    if (!measureContainerRef.current) return;

    const rowWidth = headerRowRef.current?.getBoundingClientRect().width || 0;
    if (rowWidth <= 0) return;

    const spans = Array.from(measureContainerRef.current.children) as HTMLElement[];
    const moreSpan = spans.find((el) => el.hasAttribute('data-nav-more'));
    const linkSpans = spans.filter((el) => el.hasAttribute('data-nav-name'));

    if (linkSpans.length === 0) {
      setVisibleCount(0);
      return;
    }

    const isCenterLogo = variant === 'center-logo';
    const logoWidth = isCenterLogo ? 0 : (logoRef.current?.getBoundingClientRect().width || 140);
    const actionsWidth = isCenterLogo ? 0 : (actionsRef.current?.getBoundingClientRect().width || 180);

    const isSm = typeof window !== 'undefined' && window.innerWidth >= 640;
    const rowGap = isSm ? 16 : 8;
    const reservedWidth = isCenterLogo ? 40 : (logoWidth + actionsWidth + (rowGap * 2) + 48);
    const availableWidth = Math.max(0, rowWidth - reservedWidth);

    const isXl = typeof window !== 'undefined' && window.innerWidth >= 1280;
    const navGap = isXl ? 8 : 4;
    const moreWidth = (moreSpan?.getBoundingClientRect().width || 75) + navGap;

    const linkWidths = linkSpans.map((el) => (el.getBoundingClientRect().width || 60) + navGap);
    const totalAllWidth = linkWidths.reduce((sum, w) => sum + w, 0);

    // If all links fit in the available width without wrapping, display all inline
    if (totalAllWidth <= availableWidth) {
      globalNavVisibleCount = navLinks.length;
      setVisibleCount((prev) => (prev !== navLinks.length ? navLinks.length : prev));
      return;
    }

    // If wrapping is required, calculate how many fit alongside the "More" button
    let accumulated = moreWidth;
    let count = 0;

    for (let i = 0; i < linkWidths.length; i++) {
      if (accumulated + linkWidths[i] <= availableWidth) {
        accumulated += linkWidths[i];
        count++;
      } else {
        break;
      }
    }

    globalNavVisibleCount = count;
    setVisibleCount((prev) => (prev !== count ? count : prev));
  }, [navLinks, variant]);

  useEffect(() => {
    calculateVisibleLinks();

    const resizeObserver = new ResizeObserver(() => {
      calculateVisibleLinks();
    });

    if (headerRowRef.current) {
      resizeObserver.observe(headerRowRef.current);
    }
    if (logoRef.current) {
      resizeObserver.observe(logoRef.current);
    }
    if (actionsRef.current) {
      resizeObserver.observe(actionsRef.current);
    }
    window.addEventListener('resize', calculateVisibleLinks);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', calculateVisibleLinks);
    };
  }, [calculateVisibleLinks]);

  // Links visible inline vs overflow in "More" (strictly based on wrap requirement)
  const visibleLinks = navLinks?.slice(0, visibleCount) || [];
  const overflowLinks = navLinks?.slice(visibleCount) || [];

  const navRef = useRef<HTMLElement>(null);
  const [hoveredRect, setHoveredRect] = useState<{ left: number; top: number; width: number; height: number } | null>(null);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  const handleNavMouseEnter = (name: string, e: React.MouseEvent<HTMLElement>) => {
    setHoveredItem(name);
    if (navRef.current) {
      const navRect = navRef.current.getBoundingClientRect();
      const targetRect = e.currentTarget.getBoundingClientRect();
      setHoveredRect({
        left: targetRect.left - navRect.left,
        top: targetRect.top - navRect.top,
        width: targetRect.width,
        height: targetRect.height,
      });
    }
  };

  const handleNavMouseLeave = () => {
    setHoveredRect(null);
    setHoveredItem(null);
  };

  // Prevent full page reload/jump when clicking navigation links
  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string, openInNewTab?: boolean) => {
    if (openInNewTab) {
      e.preventDefault();
      window.open(href, '_blank', 'noopener,noreferrer');
      return;
    }

    if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('//')) {
      try {
        const urlObj = new URL(href, window.location.origin);
        if (urlObj.origin !== window.location.origin) {
          return;
        }
      } catch {
        return;
      }
    }

    if (isHomePage && (href === route('home') || href === '/' || href === '')) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (href.startsWith('#')) {
      e.preventDefault();
      const hashId = href.slice(1);
      const target =
        document.getElementById(hashId) ||
        document.getElementById(hashId.replace(/-/g, '_')) ||
        document.getElementById(hashId.replace(/_/g, '-'));
      if (target) {
        history.pushState(window.history.state, '', href);
        window.dispatchEvent(new Event('hashchange'));
        target.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    if (isHomePage && href.includes('/#')) {
      const hash = href.split('/#')[1];
      if (hash) {
        const target =
          document.getElementById(hash) ||
          document.getElementById(hash.replace(/-/g, '_')) ||
          document.getElementById(hash.replace(/_/g, '-'));
        if (target) {
          e.preventDefault();
          history.pushState(window.history.state, '', `#${hash}`);
          window.dispatchEvent(new Event('hashchange'));
          target.scrollIntoView({ behavior: 'smooth' });
          return;
        }
      }
    }

    if (typeof window !== 'undefined') {
      const currentPath = window.location.pathname;
      try {
        const targetUrl = new URL(href, window.location.origin);
        if (targetUrl.pathname === currentPath && !targetUrl.hash) {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
      } catch {
        // ignore
      }
    }
  };

  // Render navigation links
  const renderNavLinks = ({ isMinimal = false, isFullWidth = false }: { isMinimal?: boolean; isFullWidth?: boolean } = {}) => {
    if (!navLinks || navLinks.length === 0) {
      return null;
    }

    const navItemBaseClass = `group relative z-10 inline-flex items-center justify-center whitespace-nowrap rounded-full font-medium leading-5 transition-colors duration-200 shrink-0 cursor-pointer select-none ${
      isMinimal
        ? 'text-xs tracking-wider font-semibold px-2.5 py-1'
        : 'text-sm px-2.5 lg:px-3 py-1.5'
    }`;

    return (
      <nav
        key="main-nav"
        ref={navRef}
        onMouseLeave={handleNavMouseLeave}
        className="relative hidden md:flex items-center justify-center gap-1 xl:gap-2 flex-1 min-w-0 px-1"
        role="navigation"
        aria-label="Main navigation"
      >
        {/* Animated sliding hover pill */}
        <span
          className={`absolute rounded-full pointer-events-none transition-all duration-200 ease-out z-0 ${
            hoveredRect ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
          }`}
          style={{
            left: hoveredRect ? `${hoveredRect.left}px` : 0,
            top: hoveredRect ? `${hoveredRect.top}px` : 0,
            width: hoveredRect ? `${hoveredRect.width}px` : 0,
            height: hoveredRect ? `${hoveredRect.height}px` : 0,
            backgroundColor: hexToRgba(primaryColor, isDark ? 0.16 : 0.08),
            boxShadow: `0 2px 10px -2px ${hexToRgba(primaryColor, isDark ? 0.3 : 0.15)}`,
          }}
          aria-hidden="true"
        >
          {isFullWidth && (
            <span
              className="absolute bottom-0.5 left-2.5 right-2.5 h-0.5 rounded-full"
              style={{ backgroundColor: primaryColor }}
            />
          )}
        </span>

        {visibleLinks.map((item, index) => {
          const isItemHovered = hoveredItem === item.name;
          if (item.openInNewTab) {
            return (
              <a
                key={`${item.name}-${index}`}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className={navItemBaseClass}
                style={{ color: isItemHovered ? primaryColor : navTextColor }}
                onMouseEnter={(e) => handleNavMouseEnter(item.name, e)}
              >
                <span className="truncate max-w-[110px] lg:max-w-[150px] inline-block">{item.name}</span>
              </a>
            );
          }

          return (
            <Link
              key={`${item.name}-${index}`}
              href={item.href}
              className={navItemBaseClass}
              style={{ color: isItemHovered ? primaryColor : navTextColor }}
              onMouseEnter={(e) => handleNavMouseEnter(item.name, e)}
              onClick={(e) => handleLinkClick(e, item.href, false)}
            >
              <span className="truncate max-w-[110px] lg:max-w-[150px] inline-block">{item.name}</span>
            </Link>
          );
        })}

        {overflowLinks.length > 0 && (
          <div className="relative shrink-0 inline-flex items-center" ref={moreRef}>
            <button
              type="button"
              onClick={() => setIsMoreOpen(!isMoreOpen)}
              className={`${navItemBaseClass} gap-1 ${
                isMoreOpen && hoveredItem !== 'more'
                  ? (isDark ? 'bg-white/10' : 'bg-black/5')
                  : ''
              }`}
              style={{ color: (hoveredItem === 'more' || isMoreOpen) ? primaryColor : navTextColor }}
              onMouseEnter={(e) => handleNavMouseEnter('more', e)}
              aria-expanded={isMoreOpen}
              aria-haspopup="true"
            >
              <span>{t('More')}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                  isMoreOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isMoreOpen && (
              <div
                className={`absolute top-full right-0 rtl:right-auto rtl:left-0 mt-2 w-52 max-h-60 overflow-y-auto rounded-2xl border p-1.5 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150 ${
                  isDark ? 'border-gray-800' : 'border-gray-100'
                } ${hasBlur ? 'backdrop-blur-xl' : ''}`}
                style={{
                  backgroundColor: hasBlur
                    ? (isDark ? 'rgba(17, 24, 39, 0.90)' : 'rgba(255, 255, 255, 0.90)')
                    : (isDark ? '#111827' : '#ffffff'),
                  ...(hasBlur ? {
                    WebkitBackdropFilter: 'blur(20px)',
                    backdropFilter: 'blur(20px)',
                  } : {})
                }}
              >
                {overflowLinks.map((item, index) => {
                  if (item.openInNewTab) {
                    return (
                      <a
                        key={`${item.name}-${index}`}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setIsMoreOpen(false)}
                        className="group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer text-start"
                        style={{ color: navTextColor }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.color = primaryColor;
                          e.currentTarget.style.backgroundColor = hexToRgba(primaryColor, isDark ? 0.12 : 0.08);
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.color = navTextColor;
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        <span className="truncate">{item.name}</span>
                        <ArrowRight className="h-3.5 w-3.5 opacity-40 ms-2 shrink-0 transition-all duration-150 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 group-hover:opacity-100" />
                      </a>
                    );
                  }

                  return (
                    <Link
                      key={`${item.name}-${index}`}
                      href={item.href}
                      onClick={(e) => {
                        setIsMoreOpen(false);
                        handleLinkClick(e, item.href, false);
                      }}
                      className="group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer text-start"
                      style={{ color: navTextColor }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = primaryColor;
                        e.currentTarget.style.backgroundColor = hexToRgba(primaryColor, isDark ? 0.12 : 0.08);
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = navTextColor;
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <span className="truncate">{item.name}</span>
                      <ArrowRight className="h-3.5 w-3.5 opacity-40 ms-2 shrink-0 transition-all duration-150 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 group-hover:opacity-100" />
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </nav>
    );
  };

  // CTA button styles based on selected button style
  const getButtonStyle = (isHovered: boolean) => {
    switch (buttonStyle) {
      case 'outline':
        return isHovered
          ? { backgroundColor: primaryColor, color: '#ffffff', borderColor: primaryColor }
          : { backgroundColor: 'transparent', color: primaryColor, borderColor: primaryColor };
      case 'solid':
        return isHovered
          ? { backgroundColor: primaryColor, color: '#ffffff', borderColor: primaryColor, filter: 'brightness(0.92)' }
          : { backgroundColor: primaryColor, color: '#ffffff', borderColor: primaryColor };
      case 'glass':
        return isHovered
          ? { backgroundColor: hexToRgba(primaryColor, isDark ? 0.25 : 0.20), color: primaryColor, borderColor: hexToRgba(primaryColor, isDark ? 0.5 : 0.35) }
          : { backgroundColor: hexToRgba(primaryColor, isDark ? 0.15 : 0.10), color: primaryColor, borderColor: hexToRgba(primaryColor, isDark ? 0.35 : 0.2) };
      case 'gradient':
      default:
        if (isSolid) {
          return isHovered
            ? { backgroundColor: primaryColor, color: '#ffffff', borderColor: primaryColor, filter: 'brightness(0.92)' }
            : { backgroundColor: primaryColor, color: '#ffffff', borderColor: primaryColor };
        }
        return isHovered
          ? {
              backgroundImage: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
              color: '#ffffff',
              borderColor: 'transparent',
              boxShadow: `0 8px 20px -6px ${hexToRgba(primaryColor, 0.55)}`,
              transform: 'translateY(-1px)'
            }
          : {
              backgroundImage: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
              color: '#ffffff',
              borderColor: 'transparent',
              boxShadow: `0 4px 14px -4px ${hexToRgba(primaryColor, 0.35)}`
            };
    }
  };

  const getPositionClasses = () => {
    if (isSticky) {
      return 'sticky top-0 z-50 w-full max-w-full';
    }
    return 'relative z-50 w-full max-w-full';
  };

  const getContainerStyle = (): React.CSSProperties => {
    if (variant === 'floating') {
      return {};
    }

    if (isTransparent) {
      if (!isScrolled) {
        return { backgroundColor: 'transparent' };
      }
      return hasBlur
        ? {
            backgroundColor: isDark ? 'rgba(11, 15, 23, 0.85)' : 'rgba(255, 255, 255, 0.85)',
            WebkitBackdropFilter: 'blur(12px)',
            backdropFilter: 'blur(12px)',
          }
        : {
            backgroundColor: isDark ? '#0b0f17' : '#ffffff',
          };
    }

    return hasBlur
      ? {
          backgroundColor: isDark ? 'rgba(11, 15, 23, 0.85)' : 'rgba(255, 255, 255, 0.85)',
          WebkitBackdropFilter: 'blur(12px)',
          backdropFilter: 'blur(12px)',
        }
      : {
          backgroundColor: isDark ? '#0b0f17' : '#ffffff',
        };
  };

  const getContainerClasses = () => {
    if (variant === 'floating') {
      return 'w-full max-w-full bg-transparent';
    }

    const blurClass = hasBlur ? 'backdrop-blur-md' : '';

    if (isTransparent) {
      if (!isScrolled) {
        return 'w-full max-w-full bg-transparent border-b-0 shadow-none transition-all duration-300';
      }
      return `w-full max-w-full transition-all duration-300 border-b ${
        isDark ? 'border-gray-800/80' : 'border-gray-200/80'
      } ${blurClass} shadow-sm`;
    }

    const borderClass = isScrolled
      ? (isDark ? 'border-b border-gray-800/80 shadow-sm' : 'border-b border-gray-200/80 shadow-sm')
      : (hasBlur ? (isDark ? 'border-b border-gray-800/40' : 'border-b border-gray-200/40') : '');

    return `w-full max-w-full transition-all duration-300 ${borderClass} ${blurClass}`;
  };

  const getFloatingIslandClasses = () => {
    const blurClass = hasBlur ? 'backdrop-blur-xl' : '';

    if (isTransparent) {
      if (!isScrolled) {
        return 'mx-auto max-w-7xl rounded-2xl md:rounded-full px-4 sm:px-6 py-2.5 transition-all duration-300 bg-transparent border border-transparent shadow-none';
      }
      return `mx-auto max-w-7xl rounded-2xl md:rounded-full px-4 sm:px-6 py-2.5 transition-all duration-300 border ${
        isDark ? 'border-gray-800/90' : 'border-gray-200/90'
      } ${blurClass} shadow-xl shadow-black/5`;
    }

    const borderClass = isDark ? 'border-gray-800/90' : 'border-gray-200/90';
    const shadowClass = isScrolled ? 'shadow-xl shadow-black/5' : 'shadow-lg shadow-black/5';

    return `mx-auto max-w-7xl rounded-2xl md:rounded-full px-4 sm:px-6 py-2.5 transition-all duration-300 border ${borderClass} ${blurClass} ${shadowClass}`;
  };

  const getFloatingIslandStyle = (): React.CSSProperties => {
    if (isTransparent && !isScrolled) {
      return {};
    }

    if (hasBlur) {
      return {
        backgroundColor: isDark ? 'rgba(17, 24, 39, 0.88)' : 'rgba(255, 255, 255, 0.90)',
        WebkitBackdropFilter: 'blur(20px)',
        backdropFilter: 'blur(20px)',
      };
    }

    return {
      backgroundColor: isDark ? '#111827' : '#ffffff',
    };
  };

  // Logo component: Shows logoDark in light mode, logoLight in dark mode
  const renderLogo = () => (
    <Link
      ref={logoRef}
      href={route('home')}
      preserveState
      onClick={(e) => handleLinkClick(e, route('home'))}
      className="flex items-center gap-2 shrink-0 group cursor-pointer"
    >
      <img
        src={getImagePath(isDark ? logoLight : logoDark)}
        alt={settings.company_name}
        className="h-7 sm:h-9 w-auto max-w-[130px] sm:max-w-[180px] object-contain transition-transform duration-200 group-hover:scale-105 shrink-0 cursor-pointer"
        onLoad={calculateVisibleLinks}
        onError={(e) => {
          e.currentTarget.style.display = 'none';
          e.currentTarget.nextElementSibling?.classList.remove('hidden');
          calculateVisibleLinks();
        }}
      />
      <span className={`hidden text-lg sm:text-2xl font-bold tracking-tight truncate ${isDark ? 'text-white' : 'text-gray-900'} transition-colors cursor-pointer`}>
        {settings.company_name}
      </span>
    </Link>
  );

  // Desktop Action Buttons: SaaS registration is always active
  const renderActions = (isMinimal: boolean = false) => (
    <div ref={actionsRef} className={`hidden md:flex items-center shrink-0 ${isMinimal ? 'gap-2' : 'gap-3'}`}>
      {authUser ? (
        <Link
          href={route('dashboard')}
          className={`inline-flex items-center rounded-full font-semibold transition-all duration-200 border cursor-pointer ${
            isMinimal ? 'gap-1.5 px-3.5 py-1.5 text-xs' : 'gap-2 px-5 py-2.5 text-sm'
          }`}
          style={getButtonStyle(hoveredButton)}
          onMouseEnter={() => setHoveredButton(true)}
          onMouseLeave={() => setHoveredButton(false)}
        >
          <LayoutDashboard className={isMinimal ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
          <span>{t('Dashboard')}</span>
        </Link>
      ) : (
        <>
          {showLogin && (
            <Link
              href={route('login')}
              className={`inline-flex items-center rounded-lg font-medium transition-colors cursor-pointer ${
                isMinimal ? 'gap-1 px-2.5 py-1 text-xs' : 'gap-1.5 px-3.5 py-2 text-sm'
              }`}
              style={{ color: navTextColor }}
              onMouseEnter={(e) => (e.currentTarget.style.color = primaryColor)}
              onMouseLeave={(e) => (e.currentTarget.style.color = navTextColor)}
            >
              <LogIn className={`${isMinimal ? 'h-3.5 w-3.5' : 'h-4 w-4'} rtl:rotate-180`} />
              <span>{loginText}</span>
            </Link>
          )}

          {isUserRegistrationEnabled() && (
            <Link
              href={route('register')}
              className={`inline-flex items-center rounded-full font-semibold transition-all duration-200 border cursor-pointer ${
                isMinimal ? 'gap-1 px-3.5 py-1.5 text-xs' : 'gap-1.5 px-5 py-2.5 text-sm'
              }`}
              style={getButtonStyle(hoveredButton)}
              onMouseEnter={() => setHoveredButton(true)}
              onMouseLeave={() => setHoveredButton(false)}
            >
              <span>{ctaText}</span>
              <ArrowRight className={`${isMinimal ? 'h-3.5 w-3.5' : 'h-4 w-4'} transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5`} />
            </Link>
          )}
        </>
      )}
    </div>
  );

  return (
    <header className={`${getPositionClasses()} transition-all duration-300 bg-transparent`}>
      {/* Offscreen measurement container to dynamically detect exact wrap requirements without causing horizontal scroll */}
      <div
        ref={measureContainerRef}
        className="fixed top-0 left-0 -z-50 invisible pointer-events-none opacity-0 select-none overflow-hidden max-h-0 flex items-center gap-1 xl:gap-2"
        aria-hidden="true"
        style={{ width: 'max-content' }}
      >
        {navLinks.map((item, index) => (
          <span
            key={`${item.name}-${index}`}
            data-nav-name={item.name}
            className="inline-flex items-center justify-center whitespace-nowrap px-2.5 lg:px-3 py-1.5 text-sm font-medium shrink-0"
          >
            <span className="truncate max-w-[110px] lg:max-w-[150px] inline-block">{item.name}</span>
          </span>
        ))}
        <span
          data-nav-more="true"
          className="inline-flex items-center justify-center gap-1 whitespace-nowrap px-2.5 lg:px-3 py-1.5 text-sm font-medium shrink-0"
        >
          <span>{t('More')}</span>
          <ChevronDown className="h-3.5 w-3.5 shrink-0" />
        </span>
      </div>

      <div className={getContainerClasses()} style={getContainerStyle()}>
        {/* Floating Variant */}
        {variant === 'floating' && (
          <div className="px-3 sm:px-6 lg:px-8 pt-2.5 sm:pt-3.5">
            <div className={getFloatingIslandClasses()} style={getFloatingIslandStyle()}>
              <div ref={headerRowRef} className="flex items-center justify-between gap-2 sm:gap-4">
                {renderLogo()}

                {renderNavLinks()}

                <div className="flex items-center gap-2 shrink-0">
                  {renderActions()}

                  <div className="flex md:hidden items-center shrink-0">
                    <button
                      onClick={() => setIsMenuOpen(!isMenuOpen)}
                      className={`p-2 rounded-xl transition-colors cursor-pointer ${
                        isDark ? 'text-gray-300 hover:text-white hover:bg-gray-800' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                      }`}
                      aria-label={isMenuOpen ? t('Close navigation menu') : t('Open navigation menu')}
                      aria-expanded={isMenuOpen}
                    >
                      {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Minimal Variant */}
        {variant === 'minimal' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div ref={headerRowRef} className="flex justify-between items-center h-14 gap-2 sm:gap-4">
              {renderLogo()}

              {renderNavLinks({ isMinimal: true })}

              <div className="flex items-center gap-2 shrink-0">
                {renderActions(true)}

                <div className="md:hidden shrink-0">
                  <button
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      isDark ? 'text-gray-300 hover:text-white hover:bg-gray-800' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                    aria-label={isMenuOpen ? t('Close menu') : t('Open menu')}
                  >
                    {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Center Logo Variant */}
        {variant === 'center-logo' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3.5">
            {/* Top row: Centered Logo with Actions on right and balanced spacer on left */}
            <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-[44px]">
              {/* Left spacer to perfectly center the logo */}
              <div className="hidden md:flex flex-1 items-center justify-start rtl:justify-end" />

              {/* Centered Logo */}
              <div className="flex justify-center shrink-0">
                {renderLogo()}
              </div>

              {/* Right Actions & Mobile Toggle */}
              <div className="flex flex-1 items-center justify-end rtl:justify-start gap-2 shrink-0">
                {renderActions()}

                {/* Mobile button */}
                <div className="md:hidden shrink-0">
                  <button
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    className={`p-2 rounded-lg transition-colors cursor-pointer ${
                      isDark ? 'text-gray-300 hover:text-white hover:bg-gray-800' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                    aria-label={isMenuOpen ? t('Close menu') : t('Open menu')}
                  >
                    {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom row: Navigation links centered below the logo */}
            <div ref={headerRowRef} className="hidden md:flex items-center justify-center pt-2 sm:pt-2.5 w-full">
              {renderNavLinks()}
            </div>
          </div>
        )}

        {/* Full Width Default Variant */}
        {variant === 'full-width' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div ref={headerRowRef} className="flex justify-between items-center h-16 sm:h-18 gap-2 sm:gap-4">
              {renderLogo()}

              {renderNavLinks({ isFullWidth: true })}

              <div className="flex items-center gap-2 shrink-0">
                {renderActions()}

                <div className="md:hidden flex items-center shrink-0">
                  <button
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    className={`p-2 rounded-lg transition-colors cursor-pointer ${
                      isDark ? 'text-gray-300 hover:text-white hover:bg-gray-800' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                    aria-label={isMenuOpen ? t('Close navigation menu') : t('Open navigation menu')}
                    aria-expanded={isMenuOpen}
                  >
                    {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Navigation Dropdown */}
        {isMenuOpen && (
          <div className="md:hidden px-2 sm:px-6 pb-4 pt-1 w-full max-w-full animate-in fade-in slide-in-from-top-2 duration-200">
            <div
              className={`rounded-2xl border p-4 sm:p-5 shadow-2xl max-w-full ${
                isDark ? 'border-gray-800' : 'border-gray-200'
              } ${hasBlur ? 'backdrop-blur-xl' : ''}`}
              style={{
                backgroundColor: hasBlur
                  ? (isDark ? 'rgba(17, 24, 39, 0.95)' : 'rgba(255, 255, 255, 0.95)')
                  : (isDark ? '#111827' : '#ffffff'),
                  ...(hasBlur ? {
                    WebkitBackdropFilter: 'blur(20px)',
                    backdropFilter: 'blur(20px)',
                  } : {})
              }}
            >
              {navLinks && navLinks.length > 0 && (
                <div className="space-y-1 mb-5 max-h-60 overflow-y-auto pe-1">
                  {navLinks.map((item, index) => {
                    if (item.openInNewTab) {
                      return (
                        <a
                          key={`${item.name}-${index}`}
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setIsMenuOpen(false)}
                          className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer text-start"
                          style={{ color: navTextColor }}
                        >
                          <span>{item.name}</span>
                          <ArrowRight className="h-3.5 w-3.5 opacity-40" />
                        </a>
                      );
                    }

                    return (
                      <Link
                        key={`${item.name}-${index}`}
                        href={item.href}
                        onClick={(e) => {
                          setIsMenuOpen(false);
                          handleLinkClick(e, item.href, false);
                        }}
                        className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer text-start"
                        style={{ color: navTextColor }}
                      >
                        <span>{item.name}</span>
                        <ArrowRight className="h-3.5 w-3.5 opacity-40" />
                      </Link>
                    );
                  })}
                </div>
              )}

              <div className={`pt-4 border-t space-y-2.5 ${isDark ? 'border-gray-800' : 'border-gray-100'}`}>
                {authUser ? (
                  <Link
                    href={route('dashboard')}
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-semibold transition-all border cursor-pointer"
                    style={getButtonStyle(false)}
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    <span>{t('Dashboard')}</span>
                  </Link>
                ) : (
                  <>
                    {showLogin && (
                      <Link
                        href={route('login')}
                        className={`flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-medium transition-colors border cursor-pointer ${
                          isDark ? 'border-gray-800 hover:bg-gray-800 text-gray-200' : 'border-gray-200 hover:bg-gray-50 text-gray-700'
                        }`}
                      >
                        <LogIn className="h-4 w-4 rtl:rotate-180" />
                        <span>{loginText}</span>
                      </Link>
                    )}

                    {isUserRegistrationEnabled() && (
                      <Link
                        href={route('register')}
                        className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-semibold transition-all border cursor-pointer"
                        style={getButtonStyle(false)}
                      >
                        <span>{ctaText}</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
