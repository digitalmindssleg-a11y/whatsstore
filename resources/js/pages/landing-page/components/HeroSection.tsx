import React, { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { ArrowRight, Play, CheckCircle2, TrendingUp, Sparkles, Users, Globe, Award, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useScrollAnimation } from '../../../hooks/useScrollAnimation';
import { getImagePath, isUserRegistrationEnabled, getCookie, isDemoMode } from '@/utils/helpers';

interface HeroSectionProps {
  brandColor?: string;
  settings: any;
  sectionData: {
    title?: string;
    subtitle?: string;
    announcement_text?: string;
    announcement_link?: string;
    primary_button_text?: string;
    primary_button_link?: string;
    secondary_button_text?: string;
    secondary_button_link?: string;
    image?: string;
    stats?: Array<{ value: string; label: string }>;
    background_color?: string;
    text_color?: string;
    height?: number;
    layout?: 'image-right' | 'image-left' | 'centered' | 'full-width' | 'minimal-gradient' | 'background-media' | string;
    overlay?: boolean;
    overlay_color?: string;
    button_style?: 'gradient' | 'solid' | 'outline' | 'glass' | string;
    bg_type?: 'solid' | 'gradient' | string;
    gradient_direction?: 'vertical' | 'horizontal' | string;
    gradient_start?: string;
    gradient_end?: string;
    bg_shape?: 'none' | 'square' | 'circle' | 'pentagon' | 'dots' | 'strips' | string;
    show_preview_tabs?: boolean;
    preview_tabs?: Array<{ title: string; image?: string; link?: string; [key: string]: any }>;
    [key: string]: any;
  };
}

export default function HeroSection({ settings, sectionData, brandColor = '#10b77f' }: HeroSectionProps) {
  const { t } = useTranslation();
  const { ref, isVisible } = useScrollAnimation(0.05);
  const { globalSettings } = usePage().props as any;
  const isDemo = isDemoMode();
  const [hoveredPrimary, setHoveredPrimary] = useState(false);
  const [activeTabIndex, setActiveTabIndex] = useState(0);

  let themeMode = 'light';
  if (isDemo) {
    const themeSettings = getCookie('themeSettings');
    if (themeSettings) {
      try {
        const parsed = JSON.parse(themeSettings);
        themeMode = parsed.appearance || 'light';
      } catch {
        themeMode = 'light';
      }
    }
  } else {
    themeMode = globalSettings?.themeMode || 'light';
  }

  const isDark = themeMode === 'dark';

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
      const color = newL - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color).toString(16).padStart(2, '0');
    };

    return `#${f(0)}${f(8)}${f(4)}`;
  };

  const themeConfig = (settings as any)?.config_sections?.theme || {};
  const primaryColor = themeConfig.primary_color || brandColor || '#10b77f';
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

  const textColor = isDark ? '#f9fafb' : '#0f172a';
  const subtitleColor = isDark ? '#94a3b8' : '#475569';
  const minHeight = sectionData.height ? `${sectionData.height}px` : 'auto';
  const rawLayout = sectionData.layout || 'image-right';
  const isBackgroundMedia = rawLayout === 'background-media';
  const isCentered = rawLayout === 'centered' || rawLayout === 'full-width' || rawLayout === 'minimal-gradient' || rawLayout === 'background-media';
  const isImageLeft = rawLayout === 'image-left';
  const isMinimalGradient = rawLayout === 'minimal-gradient';
  const hasOverlay = sectionData.overlay === true;
  const overlayColor = sectionData.overlay_color || 'rgba(0, 0, 0, 0.55)';

  const isDarkOverlay = hasOverlay && overlayColor && (
    overlayColor.includes('0, 0, 0') ||
    overlayColor.includes('0,0,0') ||
    overlayColor.startsWith('#0') ||
    overlayColor.startsWith('#1') ||
    overlayColor.startsWith('#2')
  );
  const effectiveTextColor = (isBackgroundMedia && isDarkOverlay) ? '#ffffff' : textColor;
  const effectiveSubtitleColor = (isBackgroundMedia && isDarkOverlay) ? '#e2e8f0' : subtitleColor;

  const previewTabs = Array.isArray(sectionData.preview_tabs) ? sectionData.preview_tabs : [];
  const showPreviewTabs = sectionData.show_preview_tabs === true;

  const getImageUrl = (path?: string) => {
    if (!path) return null;
    return getImagePath(path);
  };

  const heroImage = getImageUrl(sectionData.image);
  const defaultImage = getImageUrl('/storage/placeholder/landing-page/dashboard.png');

  const activeTab = previewTabs[activeTabIndex] || previewTabs[0];
  const activeTabImage = showPreviewTabs && activeTab?.image ? getImageUrl(activeTab.image) : null;
  const currentDisplayImage = activeTabImage || heroImage || defaultImage;
  const activeTabHeaderUrl = (activeTab?.link && activeTab.link.trim())
    ? activeTab.link.replace(/^https?:\/\//, '')
    : (globalSettings?.base_url ? globalSettings.base_url.replace(/^https?:\/\//, '') : 'whatsstore.app/store/overview');

  const primaryLink = sectionData.primary_button_link || (isUserRegistrationEnabled() ? route('register') : '');
  const secondaryLink = sectionData.secondary_button_link || route('login');

  const isPrimaryExternal = Boolean(primaryLink && (primaryLink.startsWith('http://') || primaryLink.startsWith('https://') || primaryLink.startsWith('#')));
  const isSecondaryExternal = Boolean(secondaryLink && (secondaryLink.startsWith('http://') || secondaryLink.startsWith('https://') || secondaryLink.startsWith('#')));

  const getPrimaryButtonStyle = (isHovered: boolean = false) => {
    const style = sectionData.button_style || 'gradient';
    switch (style) {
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
          ? { backgroundColor: hexToRgba(primaryColor, isDark ? 0.3 : 0.2), color: primaryColor, borderColor: hexToRgba(primaryColor, isDark ? 0.6 : 0.4) }
          : { backgroundColor: hexToRgba(primaryColor, isDark ? 0.18 : 0.1), color: primaryColor, borderColor: hexToRgba(primaryColor, isDark ? 0.35 : 0.2) };
      case 'gradient':
      default:
        if (bgType === 'solid') {
          return isHovered
            ? { backgroundColor: primaryColor, color: '#ffffff', borderColor: primaryColor, filter: 'brightness(0.92)' }
            : { backgroundColor: primaryColor, color: '#ffffff', borderColor: primaryColor };
        }
        return isHovered
          ? {
            backgroundImage: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
            color: '#ffffff',
            boxShadow: `0 12px 28px -6px ${hexToRgba(primaryColor, 0.5)}`,
            transform: 'translateY(-2px)',
          }
          : {
            backgroundImage: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
            color: '#ffffff',
            boxShadow: `0 8px 20px -6px ${hexToRgba(primaryColor, 0.38)}`,
          };
    }
  };

  // Formatted title with modern gradient highlight on the accent words
  const renderFormattedTitle = (rawTitle?: string) => {
    const defaultText = t('Launch Your Online Store in Minutes');
    const titleText = rawTitle || defaultText;
    const words = titleText.trim().split(' ');
    if (words.length <= 2) {
      if (bgType === 'solid') {
        return (
          <span style={{ color: primaryColor }} className="inline-block">
            {titleText}
          </span>
        );
      }
      return (
        <span
          className="bg-clip-text text-transparent inline-block"
          style={{
            backgroundImage: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
          }}
        >
          {titleText}
        </span>
      );
    }
    const splitIndex = Math.max(1, words.length - 2);
    const firstPart = words.slice(0, splitIndex).join(' ');
    const highlightPart = words.slice(splitIndex).join(' ');

    return (
      <>
        <span>{firstPart} </span>
        {bgType === 'solid' ? (
          <span style={{ color: primaryColor }} className="inline-block">
            {highlightPart}
          </span>
        ) : (
          <span
            className="bg-clip-text text-transparent inline-block"
            style={{
              backgroundImage: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
            }}
          >
            {highlightPart}
          </span>
        )}
      </>
    );
  };

  // Reusable text content block with exact reference button styles
  const renderTextContent = () => (
    <div className={`space-y-6 sm:space-y-8 ${isCentered ? 'text-center' : 'text-center lg:text-start'}`}>
      {/* Announcement badge with live pulsing dot and shimmer sweep */}
      {sectionData.announcement_text && (
        <div className={`flex ${isCentered ? 'justify-center' : 'justify-center lg:justify-start'} transition-all duration-700 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
          <div
            className="group relative inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition-all duration-300 hover:scale-[1.02] shadow-xs select-none overflow-hidden backdrop-blur-md"
            style={{
              borderColor: hexToRgba(primaryColor, isDark ? 0.4 : 0.25),
              backgroundColor: hexToRgba(primaryColor, isDark ? 0.15 : 0.08),
              color: isDark ? '#ffffff' : textColor,
            }}
          >
            {/* Live pulsing dot */}
            <span className="relative flex h-2 w-2 shrink-0">
              <span
                className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                style={{ backgroundColor: primaryColor }}
              />
              <span
                className="relative inline-flex rounded-full h-2 w-2"
                style={{ backgroundColor: primaryColor }}
              />
            </span>
            <span className="truncate max-w-[260px] sm:max-w-md font-medium">
              {sectionData.announcement_text}
            </span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 shrink-0"
              style={{ color: primaryColor }}
            />
            {/* Shimmer sweep */}
            {bgType === 'gradient' && (
              <div className="absolute inset-0 -translate-x-full pointer-events-none group-hover:translate-x-full transition-transform duration-1000 bg-linear-to-r from-transparent via-white/20 to-transparent" />
            )}
          </div>
        </div>
      )}

      {/* Main headline with accent gradient */}
      <h1
        className={`text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight leading-[1.12] break-words transition-all duration-700 delay-100 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
        style={{ color: effectiveTextColor }}
        role="banner"
        aria-label="Main heading"
      >
        {renderFormattedTitle(sectionData.title)}
      </h1>

      {/* Subtitle */}
      <p
        className={`text-base sm:text-lg md:text-xl leading-relaxed font-normal break-words transition-all duration-700 delay-200 ease-out ${isCentered ? 'mx-auto max-w-2xl' : 'max-w-xl'} ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
        style={{ color: effectiveSubtitleColor }}
      >
        {sectionData.subtitle || t('Create and manage multiple online stores with our powerful e-commerce platform and sell effortlessly on WhatsApp.')}
      </p>

      {/* Action buttons matching reference screenshot */}
      <div className={`flex flex-wrap items-center gap-3.5 pt-1 transition-all duration-700 delay-300 ease-out ${isCentered ? 'justify-center' : 'justify-center lg:justify-start'} ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
        {/* Primary CTA (e.g. Start Free Trial) */}
        {isUserRegistrationEnabled() && primaryLink && (
          isPrimaryExternal ? (
            <a
              href={primaryLink}
              className="group relative inline-flex items-center justify-center gap-2.5 px-7 sm:px-9 py-3.5 sm:py-4 rounded-full font-semibold text-sm sm:text-base transition-all duration-300 border cursor-pointer active:scale-95 select-none overflow-hidden shadow-lg hover:shadow-xl"
              style={getPrimaryButtonStyle(hoveredPrimary)}
              onMouseEnter={() => setHoveredPrimary(true)}
              onMouseLeave={() => setHoveredPrimary(false)}
              aria-label={sectionData.primary_button_text || t('Start Free Trial')}
              target={primaryLink.startsWith('#') ? undefined : '_blank'}
              rel={primaryLink.startsWith('#') ? undefined : 'noopener noreferrer'}
            >
              <span>{sectionData.primary_button_text || t('Start Free Trial')}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
            </a>
          ) : (
            <Link
              href={primaryLink}
              className="group relative inline-flex items-center justify-center gap-2.5 px-7 sm:px-9 py-3.5 sm:py-4 rounded-full font-semibold text-sm sm:text-base transition-all duration-300 border cursor-pointer active:scale-95 select-none overflow-hidden shadow-lg hover:shadow-xl"
              style={getPrimaryButtonStyle(hoveredPrimary)}
              onMouseEnter={() => setHoveredPrimary(true)}
              onMouseLeave={() => setHoveredPrimary(false)}
              aria-label={sectionData.primary_button_text || t('Start Free Trial')}
            >
              <span>{sectionData.primary_button_text || t('Start Free Trial')}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
            </Link>
          )
        )}

        {/* Secondary CTA: Rounded-full button with Play icon badge and Login text */}
        {secondaryLink && (
          isSecondaryExternal ? (
            <a
              href={secondaryLink}
              className={`group inline-flex items-center justify-center gap-2.5 px-6 sm:px-8 py-3.5 sm:py-4 rounded-full font-semibold text-sm sm:text-base transition-all duration-300 border cursor-pointer active:scale-95 select-none backdrop-blur-md ${isDark
                  ? 'border-gray-700/80 bg-gray-800/60 hover:bg-gray-800 text-gray-100 shadow-xs'
                  : 'border-gray-200/90 bg-white/85 hover:bg-white text-gray-700 shadow-xs hover:border-gray-300'
                }`}
              aria-label={sectionData.secondary_button_text || t('Login')}
              target={secondaryLink.startsWith('#') ? undefined : '_blank'}
              rel={secondaryLink.startsWith('#') ? undefined : 'noopener noreferrer'}
            >
              <div
                className="h-6 w-6 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110"
                style={{ backgroundColor: hexToRgba(primaryColor, 0.15) }}
              >
                <Play className="h-3 w-3 fill-current ms-0.5" style={{ color: primaryColor }} />
              </div>
              <span>{sectionData.secondary_button_text || t('Login')}</span>
            </a>
          ) : (
            <Link
              href={secondaryLink}
              className={`group inline-flex items-center justify-center gap-2.5 px-6 sm:px-8 py-3.5 sm:py-4 rounded-full font-semibold text-sm sm:text-base transition-all duration-300 border cursor-pointer active:scale-95 select-none backdrop-blur-md ${isDark
                  ? 'border-gray-700/80 bg-gray-800/60 hover:bg-gray-800 text-gray-100 shadow-xs'
                  : 'border-gray-200/90 bg-white/85 hover:bg-white text-gray-700 shadow-xs hover:border-gray-300'
                }`}
              aria-label={sectionData.secondary_button_text || t('Login')}
            >
              <div
                className="h-6 w-6 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110"
                style={{ backgroundColor: hexToRgba(primaryColor, 0.15) }}
              >
                <Play className="h-3 w-3 fill-current ms-0.5" style={{ color: primaryColor }} />
              </div>
              <span>{sectionData.secondary_button_text || t('Login')}</span>
            </Link>
          )
        )}
      </div>
    </div>
  );

  // Modern browser showcase frame with interactive preview tabs & macOS window styling
  const renderMockup = () => (
    <div className={`w-full max-w-5xl mx-auto transition-all duration-1000 delay-300 ease-out ${isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-[0.98]'}`}>
      {/* Interactive Preview Images Tab bar with active downward triangle indicator */}
      {showPreviewTabs && previewTabs.length > 0 && (
        <div className={`relative z-10 w-full flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-8 sm:mb-10 select-none no-scrollbar transition-all duration-700 delay-200 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          {previewTabs.map((tab: any, idx: number) => {
            const isActive = (activeTabIndex >= previewTabs.length ? 0 : activeTabIndex) === idx;
            const tabTitle = (tab.title && tab.title.trim()) || `${t('Tab')} ${idx + 1}`;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveTabIndex(idx)}
                className={`relative px-5 sm:px-6 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 cursor-pointer ${isActive
                    ? 'text-white shadow-md scale-105'
                    : isDark
                      ? 'border border-gray-700/80 bg-gray-800/80 text-gray-300 hover:text-white hover:bg-gray-700/80 shadow-2xs'
                      : 'border border-gray-200/90 bg-white/90 text-gray-700 hover:text-gray-900 hover:bg-white shadow-2xs'
                  }`}
                style={isActive ? { backgroundColor: primaryColor } : {}}
              >
                <span>{tabTitle}</span>
                {isActive && (
                  <span
                    className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-0 h-0 border-x-[5px] border-x-transparent border-t-[6px] border-b-0"
                    style={{ borderTopColor: primaryColor }}
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Mockup Frame Container with Floating Badges & Glow */}
      <div className="relative group w-full">
        {/* Ambient Multi-Layer Radial Glow */}
        {bgType === 'gradient' && (
          <div
            className="absolute -inset-4 sm:-inset-10 rounded-3xl opacity-35 dark:opacity-30 blur-3xl -z-10 pointer-events-none"
            style={{
              background: `radial-gradient(circle, ${hexToRgba(primaryColor, 0.45)} 0%, ${hexToRgba(secondaryColor, 0.25)} 40%, transparent 70%)`,
              animation: 'hero-glow-pulse 6s ease-in-out infinite',
            }}
          />
        )}

        {/* Browser Window Frame */}
        <div className={`relative rounded-2xl sm:rounded-3xl border overflow-hidden transition-all duration-500 shadow-2xl backdrop-blur-sm ${isDark
            ? 'border-gray-800/90 bg-gray-900/90 shadow-black/80'
            : 'border-gray-200/90 bg-white/95 shadow-gray-400/20'
          }`}>
          {/* Browser Top Navigation Bar */}
          <div className={`flex items-center justify-between px-4 py-2.5 sm:py-3.5 border-b select-none ${isDark ? 'border-gray-800/80 bg-gray-900/90' : 'border-gray-100 bg-gray-50/90'
            }`}>
            {/* macOS window control buttons */}
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-red-400 transition-transform duration-150 hover:scale-110" />
              <span className="h-3 w-3 rounded-full bg-amber-400 transition-transform duration-150 hover:scale-110" />
              <span className="h-3 w-3 rounded-full bg-emerald-400 transition-transform duration-150 hover:scale-110" />
            </div>

            {/* Faux browser search bar with SSL lock */}
            <div className={`hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs border max-w-sm w-full justify-center select-none ${isDark ? 'border-gray-700/80 bg-gray-800/80 text-gray-400' : 'border-gray-200 bg-white text-gray-500 shadow-2xs'
              }`}>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span className="truncate font-mono text-[11px]">{activeTabHeaderUrl}</span>
            </div>

            {/* Spacer to maintain center alignment */}
            <div className="w-10 sm:w-12 hidden sm:block" />
          </div>

          {/* Main Screenshot Image */}
          <div className="relative overflow-hidden aspect-16/10 sm:aspect-16/9 bg-gray-100 dark:bg-gray-800">
            <img
              key={currentDisplayImage}
              src={currentDisplayImage}
              alt={activeTab?.title || "WhatsStore Dashboard Preview"}
              className="w-full h-full object-cover object-top transition-all duration-500 hover:scale-[1.015]"
              onError={(e) => {
                if (defaultImage && e.currentTarget.src !== defaultImage) {
                  e.currentTarget.src = defaultImage;
                }
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );

  // Modern Stat Counters Strip with Fluid Hover Physics, Glowing Borders & Staggered Floating Animations
  const renderStats = () => {
    const statsList = (sectionData.stats && sectionData.stats.length > 0) ? sectionData.stats : [
      { value: '25,000+', label: t('Active Stores') },
      { value: '150+', label: t('Countries') },
      { value: '$45M+', label: t('GMV Processed') },
      { value: '99.9%', label: t('Uptime SLA') },
    ];

    const statIcons = [
      <Users key="users" className="h-5 w-5" />,
      <Globe key="globe" className="h-5 w-5" />,
      <Award key="award" className="h-5 w-5" />,
      <Sparkles key="sparkles" className="h-5 w-5" />,
    ];

    const statColors = [primaryColor, secondaryColor, accentColor, primaryColor];

    const count = statsList.length;
    const gridCols = count === 2 ? 'sm:grid-cols-2 max-w-2xl' : count === 4 ? 'grid-cols-2 lg:grid-cols-4 max-w-6xl' : 'grid-cols-2 md:grid-cols-3 max-w-5xl';

    return (
      <div className={`pt-10 sm:pt-16 w-full select-none transition-all duration-700 delay-400 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        <div className={`grid gap-3.5 sm:gap-6 mx-auto ${gridCols}`}>
          {statsList.map((stat: any, index: number) => {
            const icon = statIcons[index % statIcons.length];
            const currentStatColor = bgType === 'solid' ? primaryColor : statColors[index % statColors.length];

            return (
              <div
                key={index}
                className={`group relative overflow-hidden rounded-2xl sm:rounded-3xl p-5 sm:p-6 border transition-all duration-700 ease-out hover:-translate-y-2 cursor-pointer ${
                  isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                } ${isDark
                    ? 'border-gray-800 bg-gray-900/95 shadow-lg shadow-black/40 hover:border-gray-700'
                    : 'border-gray-200 bg-white/95 shadow-sm hover:shadow-xl hover:border-gray-300'
                  }`}
                style={{
                  transitionDelay: `${450 + index * 100}ms`,
                  animation: `hero-stat-float 6s ease-in-out infinite ${index * 1.2}s`,
                }}
              >
                {/* Ambient Soft Glow on Hover (gradient mode only) */}
                {bgType === 'gradient' && (
                  <div
                    className="absolute inset-0 rounded-2xl sm:rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none -z-10 blur-xl"
                    style={{
                      background: `radial-gradient(circle at center, ${hexToRgba(currentStatColor, 0.25)} 0%, transparent 70%)`,
                    }}
                  />
                )}

                {/* Shimmer Light Sweep (gradient mode only) */}
                {bgType === 'gradient' && (
                  <div
                    className="absolute inset-0 pointer-events-none overflow-hidden"
                    aria-hidden="true"
                  >
                    <div
                      className="w-1/2 h-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-linear-to-r from-transparent via-white/20 dark:via-white/10 to-transparent skew-x-12"
                      style={{ animation: `hero-shimmer-sweep 3s ease-in-out infinite ${index * 0.8}s` }}
                    />
                  </div>
                )}

                {/* Top Row: Icon Badge */}
                <div className="flex items-center justify-between mb-4 sm:mb-5">
                  <div
                    className="p-2.5 rounded-xl sm:rounded-2xl transition-transform duration-300 group-hover:scale-110"
                    style={{
                      backgroundColor: hexToRgba(currentStatColor, isDark ? 0.2 : 0.12),
                      color: currentStatColor,
                    }}
                  >
                    {icon}
                  </div>
                </div>

                {/* Value & Label */}
                <div className="space-y-1 sm:space-y-1.5 text-start">
                  <div className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-none">
                    {bgType === 'solid' ? (
                      <span
                        className="inline-block transition-transform duration-300 group-hover:scale-105 origin-left rtl:origin-right"
                        style={{ color: primaryColor }}
                      >
                        {stat.value}
                      </span>
                    ) : (
                      <span
                        className="bg-clip-text text-transparent inline-block transition-transform duration-300 group-hover:scale-105 origin-left rtl:origin-right"
                        style={{
                          backgroundImage: `linear-gradient(135deg, ${currentStatColor}, ${isDark ? '#ffffff' : '#0f172a'})`,
                        }}
                      >
                        {stat.value}
                      </span>
                    )}
                  </div>
                  <div className="text-xs sm:text-sm font-semibold tracking-wide truncate block text-gray-600 dark:text-gray-300">
                    {stat.label}
                  </div>
                </div>

                {/* Interactive Dynamic Micro Progress Bar */}
                <div className="mt-3.5 sm:mt-4 h-1 w-12 sm:w-16 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800">
                  <div
                    className="h-full rounded-full transition-all duration-700 group-hover:w-full w-3/5 origin-left rtl:origin-right"
                    style={{ backgroundColor: currentStatColor }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Render hero content according to the selected layout variant
  const renderMainContent = () => {
    // 1. Centered Showcase: Centered heading + CTAs, full mockup showcase container below
    if (rawLayout === 'centered' || rawLayout === 'full-width') {
      return (
        <div className="flex flex-col items-center gap-12 sm:gap-16">
          {renderTextContent()}
          <div className="w-full">{renderMockup()}</div>
          {renderStats()}
        </div>
      );
    }

    // 2. Minimalist Clean: Pure typography with ambient glow and stat cards
    if (isMinimalGradient) {
      return (
        <div className="flex flex-col items-center gap-10 sm:gap-14 text-center max-w-4xl mx-auto">
          {renderTextContent()}
          {renderStats()}
        </div>
      );
    }

    // 3. Image Left: Mockup on left, text on right
    if (isImageLeft) {
      return (
        <div className="space-y-12 sm:space-y-16">
          <div className="grid lg:grid-cols-2 gap-10 sm:gap-14 lg:gap-16 items-center">
            {renderMockup()}
            {renderTextContent()}
          </div>
          {renderStats()}
        </div>
      );
    }

    // 4. Background Media: Centered typography + CTAs and stats over full-bleed cover image
    if (isBackgroundMedia) {
      return (
        <div className="flex flex-col items-center gap-10 sm:gap-14 text-center max-w-4xl mx-auto relative z-10">
          {renderTextContent()}
          {renderStats()}
        </div>
      );
    }

    // 5. Default Split Showcase: Text on left, Mockup on right
    return (
      <div className="space-y-12 sm:space-y-16">
        <div className="grid lg:grid-cols-2 gap-10 sm:gap-14 lg:gap-16 items-center">
          {renderTextContent()}
          {renderMockup()}
        </div>
        {renderStats()}
      </div>
    );
  };

  return (
    <section
      id="hero"
      ref={ref}
      className="relative flex items-center justify-center overflow-hidden pt-20 sm:pt-24 lg:pt-28 pb-12 sm:pb-16 lg:pb-20 bg-transparent"
      style={{
        minHeight,
      }}
    >
      {/* Keyframe animations & Scrollbar hiding */}
      <style>{`
        @keyframes hero-glow-pulse {
          0%, 100% { transform: scale(1); opacity: 0.35; }
          50% { transform: scale(1.08); opacity: 0.55; }
        }
        @keyframes hero-float-slow {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        @keyframes hero-float-reverse {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(10px); }
        }
        @keyframes hero-stat-float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-7px); }
        }
        @keyframes hero-shimmer-sweep {
          0% { transform: translateX(-150%); }
          50%, 100% { transform: translateX(250%); }
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none !important;
          width: 0 !important;
          height: 0 !important;
        }
        .no-scrollbar {
          -ms-overflow-style: none !important;
          scrollbar-width: none !important;
        }
      `}</style>

      {/* Background cover image when background-media layout is selected */}
      {isBackgroundMedia && currentDisplayImage && (
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none">
          <img
            src={currentDisplayImage}
            alt={sectionData.title || "Hero Background"}
            className="w-full h-full object-cover object-center"
          />
          {/* Readability scrim & ambient overlay */}
          <div
            className="absolute inset-0"
            style={{
              backgroundColor: hasOverlay && overlayColor
                ? overlayColor
                : (isDark
                    ? 'rgba(15, 23, 42, 0.78)'
                    : 'rgba(255, 255, 255, 0.84)'),
              backdropFilter: 'blur(1px)',
            }}
          />
        </div>
      )}

      {/* Fallback dark overlay when background-media is selected but no image is loaded */}
      {hasOverlay && isBackgroundMedia && !currentDisplayImage && (
        <div
          className="absolute inset-0 z-0 pointer-events-none"
          style={{ backgroundColor: overlayColor }}
        />
      )}

      {/* Main container */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {renderMainContent()}
      </div>
    </section>
  );
}
