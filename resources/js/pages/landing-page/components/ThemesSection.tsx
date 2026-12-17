import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { ArrowRight, ChevronLeft, ChevronRight, Layout, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getStoreThemes } from '@/data/storeThemes';
import { useScrollAnimation } from '../../../hooks/useScrollAnimation';
import { getCookie, isDemoMode } from '@/utils/helpers';

interface ThemesSectionProps {
  settings: any;
  sectionData: any;
  brandColor: string;
}

export default function ThemesSection({
  settings,
  sectionData,
  brandColor = '#10b77f',
}: ThemesSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [primaryHovered, setPrimaryHovered] = useState(false);
  const [secondaryHovered, setSecondaryHovered] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const touchStartX = useRef<number | null>(null);

  const { t } = useTranslation();
  const { ref, isVisible } = useScrollAnimation(0.08);
  const { props } = usePage();
  const globalSettings = (props as any).globalSettings || {};

  const isDemo = isDemoMode();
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

  useEffect(() => {
    const updateSize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const hexToRgba = (color: string, alpha: number) => {
    if (!color) return `rgba(16, 183, 127, ${alpha})`;
    if (color.startsWith('rgba')) return color.replace(/[\d.]+\)$/g, `${alpha})`);
    if (color.startsWith('rgb(')) return color.replace('rgb(', 'rgba(').replace(')', `, ${alpha})`);
    if (color.startsWith('#')) {
      let c = color.substring(1);
      if (c.length === 3) c = c.split('').map((x) => x + x).join('');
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
    const l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r:
          h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
          break;
        case g:
          h = ((b - r) / d + 2) / 6;
          break;
        case b:
          h = ((r - g) / d + 4) / 6;
          break;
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

  const themeConfig = settings?.config_sections?.theme || {};
  const configColors = settings?.config_sections?.colors || {};
  const primaryColor = themeConfig.primary_color || configColors.primary || brandColor || '#10b77f';
  const defaultSecondary = deriveHarmoniousColor(primaryColor, 25, 0.04);
  const secondaryColor =
    themeConfig.secondary_color && themeConfig.secondary_color !== '#8b5cf6'
      ? themeConfig.secondary_color
      : defaultSecondary;
  const isGradient = String(themeConfig.bg_type || '').toLowerCase() === 'gradient';
  const bgType = isGradient ? 'gradient' : 'solid';
  const heroSection = settings?.config_sections?.sections?.find((s: any) => s.key === 'hero') || {};
  const heroButtonStyle = heroSection.button_style || 'gradient';

  const getPrimaryButtonStyle = (isHovered: boolean = false): React.CSSProperties => {
    switch (heroButtonStyle) {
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
          ? {
              backgroundColor: hexToRgba(primaryColor, isDark ? 0.3 : 0.2),
              color: primaryColor,
              borderColor: hexToRgba(primaryColor, isDark ? 0.6 : 0.4),
            }
          : {
              backgroundColor: hexToRgba(primaryColor, isDark ? 0.18 : 0.1),
              color: primaryColor,
              borderColor: hexToRgba(primaryColor, isDark ? 0.35 : 0.2),
            };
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
              borderColor: 'transparent',
              boxShadow: `0 12px 28px -6px ${hexToRgba(primaryColor, 0.5)}`,
              transform: 'translateY(-2px)',
            }
          : {
              backgroundImage: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
              color: '#ffffff',
              borderColor: 'transparent',
              boxShadow: `0 8px 20px -6px ${hexToRgba(primaryColor, 0.38)}`,
            };
    }
  };

  const renderFormattedTitle = (rawTitle?: string) => {
    const defaultText = t('Choose Your Store Theme');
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

  const subtitle =
    sectionData?.subtitle ||
    'Select from our professionally designed themes to match your business style';
  const selectedThemes = sectionData?.selected_themes || ['gadgets', 'fashion', 'bakery'];

  // Get themes from centralized data and filter to only show selected ones
  const allThemes = getStoreThemes();
  const displayThemes = useMemo(
    () => allThemes.filter((theme) => selectedThemes.includes(theme.id)),
    [allThemes, selectedThemes]
  );

  // Ensure at least 7 items in the ring so wrap-around happens smoothly out of sight
  const ringThemes = useMemo(() => {
    if (displayThemes.length === 0) return [];
    if (displayThemes.length === 1) {
      return [{ ...displayThemes[0], uid: `${displayThemes[0].name}-0-0` }];
    }
    const result: Array<(typeof displayThemes)[number] & { uid: string }> = [];
    const repeats = displayThemes.length < 7 ? Math.ceil(7 / displayThemes.length) : 1;
    for (let r = 0; r < repeats; r++) {
      displayThemes.forEach((item, idx) => {
        result.push({ ...item, uid: `${item.id}-${r}-${idx}` });
      });
    }
    return result;
  }, [displayThemes]);

  const total = ringThemes.length;


  useEffect(() => {
    if (total > 0 && activeIndex >= total) {
      setActiveIndex(0);
    }
  }, [total, activeIndex]);

  // Clockwise progression: decrement activeIndex so cards travel Left -> Top -> Right one by one
  useEffect(() => {
    if (total <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev - 1 + total) % total);
    }, 10000);
    return () => clearInterval(timer);
  }, [total, activeIndex]);

  const handlePrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(diff) > 40) {
      diff > 0 ? handlePrev() : handleNext();
    }
    touchStartX.current = null;
  };

  if (total === 0) return null;

  const safeActive = ((activeIndex % total) + total) % total;
  const activeTheme = ringThemes[safeActive];

  const headingColor = isDark ? '#f8fafc' : '#0f172a';
  const subtitleColor = isDark ? '#94a3b8' : '#475569';

  const getSignedOffset = (index: number) => {
    let diff = index - safeActive;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  const getArcStyle = (offset: number): React.CSSProperties => {
    const xStep = isMobile ? 135 : 265;
    const xFar = isMobile ? 225 : 465;
    const xHidden = isMobile ? 290 : 590;

    if (offset === 0) {
      return {
        transform: 'translate3d(0px, 0px, 0px) rotate(0deg) scale(1)',
        zIndex: 30,
        opacity: 1,
      };
    }
    if (offset === -1 || offset === 1) {
      return {
        transform: `translate3d(${offset * xStep}px, ${isMobile ? 26 : 38}px, 0px) rotate(${offset * 8}deg) scale(0.88)`,
        zIndex: 20,
        opacity: 0.88,
      };
    }
    if (offset === -2 || offset === 2) {
      return {
        transform: `translate3d(${(offset > 0 ? 1 : -1) * xFar}px, ${isMobile ? 64 : 96}px, 0px) rotate(${offset * 8.5}deg) scale(0.75)`,
        zIndex: 10,
        opacity: 0.58,
      };
    }
    return {
      transform: `translate3d(${(offset > 0 ? 1 : -1) * xHidden}px, 150px, 0px) rotate(${offset > 0 ? 24 : -24}deg) scale(0.6)`,
      zIndex: 1,
      opacity: 0,
      pointerEvents: 'none',
    };
  };

  return (
    <section
      id="themes"
      ref={ref as any}
      className="relative z-10 py-16 md:py-24 overflow-hidden bg-transparent transition-colors"
    >
      <style>{`
        @keyframes whatsstore-active-scroll {
          0%, 8% {
            object-position: 50% 0%;
          }
          48%, 56% {
            object-position: 50% 100%;
          }
          92%, 100% {
            object-position: 50% 0%;
          }
        }
        .whatsstore-active-preview-scroll {
          animation: whatsstore-active-scroll 10s ease-in-out infinite;
        }
        .group:hover .whatsstore-active-preview-scroll {
          animation-play-state: paused;
        }
      `}</style>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div
          className={`mx-auto max-w-3xl text-center transition-all duration-700 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          {sectionData?.badge_text && (
            <div
              className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold mb-4 border"
              style={{
                backgroundColor: hexToRgba(primaryColor, isDark ? 0.14 : 0.08),
                borderColor: hexToRgba(primaryColor, isDark ? 0.3 : 0.2),
                color: primaryColor,
              }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{sectionData.badge_text}</span>
            </div>
          )}

          <h2
            className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight"
            style={{ color: headingColor }}
          >
            {renderFormattedTitle(sectionData?.title)}
          </h2>

          <p
            className="mt-4 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto"
            style={{ color: subtitleColor }}
          >
            {subtitle}
          </p>
        </div>

        {/* Clockwise Orbital Arc Stage */}
        <div
          dir="ltr"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className={`relative mt-12 sm:mt-16 mx-auto w-full max-w-6xl transition-all duration-700 delay-200 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          {/* Ambient Top Spotlight behind Active Card */}
          <div
            className="absolute top-6 left-1/2 -translate-x-1/2 w-72 h-72 sm:w-96 sm:h-96 rounded-full blur-3xl opacity-25 pointer-events-none transition-all duration-700"
            style={{
              background: isGradient
                ? `radial-gradient(circle, ${primaryColor}, ${secondaryColor})`
                : primaryColor,
            }}
          />

          {/* Arc Container */}
          <div className={`relative w-full flex items-start justify-center pt-2 ${
              total <= 1 ? 'h-[415px] sm:h-[475px]' : 'h-[470px] sm:h-[535px]'
            }`}
          >
            {total > 1 && (
              <>
                <div
                  className="pointer-events-none absolute left-1/2 top-2 z-50"
                  style={{
                    transform: `translate3d(calc(-50% - ${
                      isMobile ? 'min(348px, calc(50vw - 24px))' : 'min(636px, calc(50vw - 28px))'
                    }), ${isMobile ? 234 : 296}px, 0px) rotate(-17deg)`,
                  }}
                >
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label={t('Previous theme')}
                    className={`pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-md transition-transform duration-200 cursor-pointer hover:scale-110 active:scale-95 ${
                      isDark
                        ? 'bg-gray-900/90 text-gray-200 hover:text-white shadow-lg shadow-black/40'
                        : 'bg-white/95 text-gray-700 hover:text-gray-950 shadow-md'
                    }`}
                    style={{ borderColor: hexToRgba(primaryColor, 0.35) }}
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                </div>
                <div
                  className="pointer-events-none absolute left-1/2 top-2 z-50"
                  style={{
                    transform: `translate3d(calc(-50% + ${
                      isMobile ? 'min(348px, calc(50vw - 24px))' : 'min(636px, calc(50vw - 28px))'
                    }), ${isMobile ? 234 : 296}px, 0px) rotate(17deg)`,
                  }}
                >
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label={t('Next theme')}
                    className={`pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-md transition-transform duration-200 cursor-pointer hover:scale-110 active:scale-95 ${
                      isDark
                        ? 'bg-gray-900/90 text-gray-200 hover:text-white shadow-lg shadow-black/40'
                        : 'bg-white/95 text-gray-700 hover:text-gray-950 shadow-md'
                    }`}
                    style={{ borderColor: hexToRgba(primaryColor, 0.35) }}
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              </>
            )}

            {ringThemes.map((theme, idx) => {
              const offset = getSignedOffset(idx);
              const isActive = offset === 0;
              const arcStyle = getArcStyle(offset);
              const hasImgError = failedImages[theme.id];

              return (
                <div
                  key={theme.uid}
                  role="button"
                  tabIndex={Math.abs(offset) <= 2 ? 0 : -1}
                  onClick={() => setActiveIndex(idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveIndex(idx);
                    }
                  }}
                  style={{
                    ...arcStyle,
                    transition:
                      'transform 850ms cubic-bezier(0.22, 1, 0.36, 1), opacity 650ms ease, filter 650ms ease',
                  }}
                  className="group absolute top-2 w-[250px] sm:w-[300px] md:w-[320px] cursor-pointer focus:outline-none select-none will-change-transform"
                >
                  {/* Active Card Outer Glow */}
                  {isActive && (
                    <div
                      className="absolute -inset-2 rounded-[2.25rem] opacity-30 blur-xl transition-opacity duration-700 pointer-events-none"
                      style={{
                        background: isGradient
                          ? `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`
                          : primaryColor,
                      }}
                    />
                  )}

                  {/* Sleek Device Frame */}
                  <div
                    className={`relative overflow-hidden rounded-[2rem] p-2 transition-all duration-500 ${
                      isActive
                        ? isDark
                          ? 'bg-gray-900 ring-2 shadow-2xl shadow-black/60'
                          : 'bg-white ring-2 shadow-[0_24px_60px_-14px_rgba(15,23,42,0.28)]'
                        : isDark
                        ? 'bg-gray-900/90 ring-1 ring-white/10 shadow-xl shadow-black/40'
                        : 'bg-white/95 ring-1 ring-gray-900/[0.08] shadow-lg shadow-black/10'
                    }`}
                    style={
                      isActive
                        ? {
                            borderColor: primaryColor,
                            boxShadow: `0 24px 55px -12px ${hexToRgba(primaryColor, isDark ? 0.35 : 0.28)}`,
                          }
                        : undefined
                    }
                  >
                    {/* Top Accent Indicator on Active Card */}
                    {isActive && (
                      <div
                        className="absolute inset-x-0 top-0 z-20 h-1"
                        style={{
                          background: isGradient
                            ? `linear-gradient(90deg, ${primaryColor}, ${secondaryColor})`
                            : primaryColor,
                        }}
                      />
                    )}

                    {/* Theme Image with Vertical Full-Page Scroll */}
                    <div
                      className={`relative h-[385px] sm:h-[445px] w-full overflow-hidden rounded-[1.5rem] ${
                        isDark ? 'bg-gray-800' : 'bg-gray-100'
                      }`}
                    >
                      {!hasImgError && theme.thumbnail ? (
                        <img
                          src={theme.thumbnail}
                          alt={`${theme.name} theme preview`}
                          loading="lazy"
                          className={`h-full w-full object-cover object-top transition-transform duration-500 ${
                            isActive ? 'whatsstore-active-preview-scroll' : ''
                          }`}
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [theme.id]: true }))
                          }
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
                          <div
                            className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
                            style={{
                              backgroundColor: hexToRgba(primaryColor, 0.12),
                              color: primaryColor,
                            }}
                          >
                            <Layout className="w-6 h-6" />
                          </div>
                          <div className="font-bold text-gray-900 dark:text-gray-100 text-sm">
                            {theme.name}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-3">
                            {theme.description}
                          </div>
                        </div>
                      )}
                      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Active Theme Label (updates smoothly with active card) */}
          <div className="mt-2 flex flex-col items-center justify-center text-center min-h-[44px]">
            <div
              key={activeTheme.uid}
              className="inline-flex items-center gap-2.5 rounded-full px-4 py-1.5 border backdrop-blur-md animate-in fade-in slide-in-from-bottom-1 duration-300"
              style={{
                backgroundColor: isDark ? 'rgba(17, 24, 39, 0.75)' : 'rgba(255, 255, 255, 0.85)',
                borderColor: hexToRgba(primaryColor, 0.25),
              }}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: primaryColor }}
              />
              <span
                className="text-sm font-semibold"
                style={{ color: headingColor }}
              >
                {activeTheme.name}
              </span>
            </div>
            {activeTheme.description && (
              <p
                className="mt-2.5 text-xs sm:text-sm max-w-xl mx-auto line-clamp-2"
                style={{ color: subtitleColor }}
              >
                {activeTheme.description}
              </p>
            )}
          </div>
        </div>

        {/* Call to Action */}
        <div
          className={`mt-10 sm:mt-12 text-center transition-all duration-700 delay-300 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <div
            className={`rounded-2xl p-8 max-w-2xl mx-auto border backdrop-blur-md shadow-lg ${
              isDark
                ? 'bg-gray-900/75 border-white/10 shadow-black/30'
                : 'bg-white/90 border-gray-200/80 shadow-gray-200/50'
            }`}
          >
            <h3
              className="text-2xl font-bold mb-3"
              style={{ color: headingColor }}
            >
              {sectionData?.cta_title || 'Ready to Start Your Store?'}
            </h3>
            <p
              className="mb-6 text-sm sm:text-base leading-relaxed"
              style={{ color: subtitleColor }}
            >
              {sectionData?.cta_description ||
                'Choose your favorite theme and start building your online store today. You can always change themes later from your dashboard.'}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href={route('register')}
                onMouseEnter={() => setPrimaryHovered(true)}
                onMouseLeave={() => setPrimaryHovered(false)}
                className="group relative inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full font-semibold text-sm sm:text-base transition-all duration-300 border cursor-pointer active:scale-95 select-none shadow-md hover:shadow-lg"
                style={getPrimaryButtonStyle(primaryHovered)}
              >
                <span>{sectionData?.primary_button_text || 'Get Started Free'}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
              </Link>
              <a
                href="#features"
                onMouseEnter={() => setSecondaryHovered(true)}
                onMouseLeave={() => setSecondaryHovered(false)}
                className="inline-flex items-center justify-center px-7 py-3 rounded-full font-semibold text-sm sm:text-base transition-all duration-300 border cursor-pointer active:scale-95 select-none shadow-sm hover:shadow"
                style={
                  secondaryHovered
                    ? {
                        backgroundColor: primaryColor,
                        borderColor: primaryColor,
                        color: '#ffffff',
                      }
                    : {
                        backgroundColor: 'transparent',
                        borderColor: primaryColor,
                        color: primaryColor,
                      }
                }
              >
                {sectionData?.secondary_button_text || 'View All Features'}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
