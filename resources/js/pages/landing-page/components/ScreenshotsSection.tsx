import React, { useState, useEffect, useRef } from 'react';
import { usePage } from '@inertiajs/react';
import { Monitor, Sparkles, ArrowRight, Eye, X, ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useScrollAnimation } from '../../../hooks/useScrollAnimation';
import { getImagePath, isDemoMode, getCookie } from '@/utils/helpers';

interface ScreenshotItem {
  src: string;
  alt: string;
  title: string;
  description: string;
}

interface ScreenshotsSectionProps {
  brandColor?: string;
  settings?: any;
  globalSettings?: any;
  sectionData?: {
    title?: string;
    subtitle?: string;
    screenshots_list?: ScreenshotItem[];
    bg_type?: 'solid' | 'gradient' | string;
    gradient_direction?: 'vertical' | 'horizontal' | string;
    bg_shape?: 'none' | 'square' | 'circle' | 'pentagon' | 'dots' | 'strips' | string;
    [key: string]: any;
  };
}

export default function ScreenshotsSection({
  brandColor = '#10b77f',
  settings,
  globalSettings,
  sectionData,
}: ScreenshotsSectionProps) {
  const { t } = useTranslation();
  const { ref, isVisible } = useScrollAnimation(0.08);
  const [selectedScreenshot, setSelectedScreenshot] = useState<ScreenshotItem | null>(null);

  // Prevent background scrolling when screenshot modal is open
  useEffect(() => {
    if (!selectedScreenshot) return;

    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedScreenshot(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedScreenshot]);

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
  const isSolid = !isGradient;
  const bgType = isGradient ? 'gradient' : 'solid';
  const gradientDirection = themeConfig.gradient_direction || sectionData?.gradient_direction || 'vertical';
  const bgShape = themeConfig.bg_shape || sectionData?.bg_shape || 'none';
  const isFeaturesEnabled = settings?.config_sections?.section_visibility?.features !== false;

  // Helper to get full URL for images
  const getImageUrl = (path: string) => {
    if (!path) return null;
    return getImagePath(path);
  };

  const screenshotPath = '/storage/placeholder/landing-page/';

  const defaultScreenshots: ScreenshotItem[] = [
    {
      src: `${screenshotPath}dashboard.png`,
      alt: t('WhatsStore Dashboard Overview'),
      title: t('Dashboard Overview'),
      description: t('Comprehensive dashboard showing all your stores, sales analytics, and key performance metrics in one place.'),
    },
    {
      src: `${screenshotPath}stores.png`,
      alt: t('Multi-Store Builder Interface'),
      title: t('Store Builder'),
      description: t('Intuitive multi-store builder with professional themes, domain mapping, and store customization.'),
    },
    {
      src: `${screenshotPath}products.png`,
      alt: t('Product Management System'),
      title: t('Product Catalog'),
      description: t('Easily add, edit, and organize products across multiple stores with variants, inventory, and media.'),
    },
    {
      src: `${screenshotPath}orders.png`,
      alt: t('WhatsApp Order Management'),
      title: t('WhatsApp Orders'),
      description: t('Track and process orders with automated WhatsApp receipts, customer details, and real-time statuses.'),
    },
    {
      src: `${screenshotPath}analytics.png`,
      alt: t('Merchant Analytics & Reports'),
      title: t('Sales & Analytics'),
      description: t('Detailed sales reports, customer insights, order summaries, and financial performance.'),
    },
    {
      src: `${screenshotPath}themes.png`,
      alt: t('Storefront Themes'),
      title: t('Storefront Themes'),
      description: t('Choose from 7+ responsive eCommerce storefront themes tailored for different retail niches.'),
    },
  ];

  let rawScreenshotsList = sectionData?.screenshots_list;
  if (typeof rawScreenshotsList === 'string') {
    try {
      rawScreenshotsList = JSON.parse(rawScreenshotsList);
    } catch {
      rawScreenshotsList = null;
    }
  }

  const screenshots = (Array.isArray(rawScreenshotsList) && rawScreenshotsList.length > 0)
    ? rawScreenshotsList.map((item) => ({
        ...item,
        src: getImageUrl(item.src) || '',
      })).filter((item) => item.src)
    : defaultScreenshots.map((item) => ({
        ...item,
        src: getImageUrl(item.src) || '',
      })).filter((item) => item.src);

  const rawLayout = sectionData?.layout || sectionData?.variant || 'grid';
  const layout = String(rawLayout).toLowerCase();

  // Slider state & controls
  const [activeSlide, setActiveSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const thumbnailRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const thumbnailRailRef = useRef<HTMLDivElement>(null);
  const touchStartXRef = useRef<number | null>(null);

  // RTL detection (reactive to DOM direction and language changes)
  const [isRtl, setIsRtl] = useState(false);

  useEffect(() => {
    const checkRtl = () => {
      const domRtl =
        typeof document !== 'undefined' &&
        (document.documentElement.dir === 'rtl' || document.body.dir === 'rtl');
      const isRtlSetting = (globalSettings as any)?.layoutDirection === 'right';
      setIsRtl(domRtl || isRtlSetting);
    };

    checkRtl();

    const observer = new MutationObserver(checkRtl);
    if (typeof document !== 'undefined') {
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['dir'] });
      observer.observe(document.body, { attributes: true, attributeFilter: ['dir'] });
    }

    return () => observer.disconnect();
  }, [globalSettings]);

  // Scroll variant state & pinned progress calculation
  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    if (layout !== 'scroll') return;

    let ticking = false;
    const updateProgress = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          if (scrollTrackRef.current) {
            const rect = scrollTrackRef.current.getBoundingClientRect();
            const totalDistance = scrollTrackRef.current.offsetHeight - window.innerHeight;
            if (totalDistance > 0) {
              const current = -rect.top;
              const p = Math.min(1, Math.max(0, current / totalDistance));
              setScrollProgress(p);
            }
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    updateProgress();

    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, [layout, screenshots.length]);

  const totalScrollSteps = Math.max(1, screenshots.length - 1);

  const handleScrollToCard = (targetIndex: number) => {
    if (!scrollTrackRef.current) return;
    const rect = scrollTrackRef.current.getBoundingClientRect();
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const trackTop = scrollTop + rect.top;
    const totalDistance = scrollTrackRef.current.offsetHeight - window.innerHeight;
    const targetProgress = Math.min(1, Math.max(0, targetIndex / totalScrollSteps));
    window.scrollTo({
      top: trackTop + targetProgress * totalDistance + 2,
      behavior: 'smooth',
    });
  };

  // Auto-advance slider one by one every 4 seconds (controlled by isAutoPlaying toggle)
  useEffect(() => {
    if (layout !== 'slider' || screenshots.length <= 1 || !isAutoPlaying) return;
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % screenshots.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [layout, screenshots.length, isAutoPlaying]);

  // Keep active thumbnail visible in preview rail smoothly centered across both LTR & RTL
  useEffect(() => {
    if (layout !== 'slider') return;
    const container = thumbnailRailRef.current;
    const thumb = thumbnailRefs.current[activeSlide];
    if (container && thumb) {
      const containerRect = container.getBoundingClientRect();
      const thumbRect = thumb.getBoundingClientRect();
      const containerCenter = containerRect.left + containerRect.width / 2;
      const thumbCenter = thumbRect.left + thumbRect.width / 2;
      const diff = thumbCenter - containerCenter;

      if (Math.abs(diff) > 4) {
        container.scrollBy({
          left: diff,
          behavior: 'smooth',
        });
      }
    }
  }, [activeSlide, layout, isRtl]);

  const handlePrevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + screenshots.length) % screenshots.length);
  };

  const handleNextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % screenshots.length);
  };

  // Touch swipe support with proper RTL natural direction
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartXRef.current - touchEndX;
    if (Math.abs(diff) > 40) {
      if (isRtl) {
        if (diff > 0) handlePrevSlide();
        else handleNextSlide();
      } else {
        if (diff > 0) handleNextSlide();
        else handlePrevSlide();
      }
    }
    touchStartXRef.current = null;
  };

  // Keyboard arrow keys navigation for slider
  useEffect(() => {
    if (layout !== 'slider' || screenshots.length <= 1) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedScreenshot) return;
      const activeTag = (document.activeElement?.tagName || '').toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea') return;

      if (e.key === 'ArrowLeft') {
        if (isRtl) handleNextSlide();
        else handlePrevSlide();
      } else if (e.key === 'ArrowRight') {
        if (isRtl) handlePrevSlide();
        else handleNextSlide();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [layout, isRtl, selectedScreenshot, screenshots.length]);

  const renderFormattedTitle = (rawTitle?: string) => {
    const defaultText = t('See WhatsStore in Action');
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

  const getBackgroundStyle = () => {
    if (sectionData?.background_color && sectionData.background_color !== '#ffffff') {
      return { backgroundColor: sectionData.background_color };
    }
    return undefined;
  };

  const cardColors = [
    primaryColor,
    secondaryColor,
    accentColor
  ];

  const renderLightboxModal = () => {
    if (!selectedScreenshot) return null;
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-black/80 backdrop-blur-md transition-opacity duration-300"
        onClick={() => setSelectedScreenshot(null)}
      >
        <div
          className="relative max-w-5xl w-full bg-white dark:bg-gray-900 rounded-2xl sm:rounded-3xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-2xl transition-all duration-300"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-800">
            <div className="text-start min-w-0 pr-4">
              <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-gray-100 truncate">
                {selectedScreenshot.title}
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                {selectedScreenshot.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedScreenshot(null)}
              className="p-2 rounded-xl text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors shrink-0 cursor-pointer"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Modal Image */}
          <div className="relative aspect-16/10 max-h-[75vh] overflow-hidden bg-gray-100 dark:bg-gray-950 flex items-center justify-center p-2">
            <img
              src={selectedScreenshot.src}
              alt={selectedScreenshot.alt || selectedScreenshot.title}
              className="max-h-full max-w-full object-contain rounded-lg"
            />
          </div>
        </div>
      </div>
    );
  };

  if (layout === 'scroll' && screenshots.length > 0) {
    const totalIntervals = Math.max(1, screenshots.length - 1);
    const currentStep = scrollProgress * totalIntervals;
    const activeScrollIndex = Math.min(
      screenshots.length - 1,
      Math.max(0, Math.round(currentStep))
    );
    const activeItemColor = isSolid ? primaryColor : cardColors[activeScrollIndex % cardColors.length];

    // Dwell ratio: 45% of each scroll step keeps the card completely resting and visible
    const DWELL_RATIO = 0.45;

    return (
      <section
        id="screenshots"
        ref={scrollTrackRef}
        className="relative select-none bg-transparent overflow-visible"
        style={{
          ...getBackgroundStyle(),
          height: screenshots.length > 1 ? `${Math.max(2, screenshots.length * 1.5 + 0.5) * 100}vh` : 'auto',
        }}
      >
        {/* Pinned Sticky Viewport Area */}
        <div className="sticky top-0 h-screen w-full flex flex-col justify-between pt-12 sm:pt-16 pb-4 sm:pb-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">

          {/* Section Header */}
          <div className="text-center mb-3 sm:mb-4 shrink-0">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black tracking-tight leading-tight text-gray-900 dark:text-gray-100">
              {renderFormattedTitle(sectionData?.title)}
            </h2>
            <p className="text-xs sm:text-sm md:text-base text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mt-1 line-clamp-1 sm:line-clamp-2">
              {sectionData?.subtitle || t('Discover how our modern multi-store eCommerce platform helps you manage stores, catalogs, orders, and WhatsApp sales — all in one place.')}
            </p>
          </div>

          {/* Card Deck Stage with Ambient Aura */}
          <div className="relative flex-1 w-full max-w-5xl mx-auto flex items-center justify-center min-h-0 py-2 sm:py-3">
            {/* Ambient Dynamic Glow Halo behind active card */}
            <div
              className="absolute -inset-6 sm:-inset-10 rounded-3xl opacity-60 dark:opacity-40 transition-all duration-700 pointer-events-none blur-3xl -z-10"
              style={{
                background: `radial-gradient(circle at 50% 50%, ${hexToRgba(activeItemColor, 0.35)} 0%, transparent 70%)`,
              }}
            />

            <div className="relative w-full h-full max-h-[66vh] sm:max-h-[72vh] flex items-center justify-center">
              {screenshots.map((screenshot, index) => {
                const itemColor = isSolid ? primaryColor : cardColors[index % cardColors.length];

                let cardTransform = '';
                let cardOpacity = 1;
                let cardPointerEvents: 'auto' | 'none' = 'auto';
                const cardZIndex = 10 + index;

                if (index === 0) {
                  if (currentStep <= DWELL_RATIO) {
                    cardTransform = 'translate3d(0, 0, 0) scale(1)';
                    cardOpacity = 1;
                    cardPointerEvents = 'auto';
                  } else {
                    const rawT = (currentStep - DWELL_RATIO) / (1 - DWELL_RATIO);
                    const t = Math.min(1, Math.max(0, rawT));
                    const ease = 1 - Math.pow(1 - t, 3);
                    const scale = 1 - ease * 0.05;
                    const translateY = -ease * 18;
                    const opacity = 1 - ease * 0.35;
                    cardTransform = `translate3d(0, ${translateY}px, 0) scale(${scale})`;
                    cardOpacity = opacity;
                    cardPointerEvents = currentStep >= 1 ? 'none' : 'auto';
                  }
                } else {
                  const enterStart = index - 1 + DWELL_RATIO;
                  const enterEnd = index;

                  if (currentStep < enterStart) {
                    cardTransform = 'translate3d(0, 105vh, 0) scale(0.98)';
                    cardOpacity = 0;
                    cardPointerEvents = 'none';
                  } else if (currentStep < enterEnd) {
                    const rawT = (currentStep - enterStart) / (enterEnd - enterStart);
                    const t = Math.min(1, Math.max(0, rawT));
                    const ease = 1 - Math.pow(1 - t, 3);
                    const translateY = (1 - ease) * 105;
                    const scale = 0.96 + ease * 0.04;
                    cardTransform = `translate3d(0, ${translateY}vh, 0) scale(${scale})`;
                    cardOpacity = Math.min(1, t * 1.5);
                    cardPointerEvents = 'auto';
                  } else if (currentStep < index + DWELL_RATIO) {
                    cardTransform = 'translate3d(0, 0, 0) scale(1)';
                    cardOpacity = 1;
                    cardPointerEvents = 'auto';
                  } else {
                    const nextEnterStart = index + DWELL_RATIO;
                    const rawT = (currentStep - nextEnterStart) / (1 - DWELL_RATIO);
                    const t = Math.min(1, Math.max(0, rawT));
                    const ease = 1 - Math.pow(1 - t, 3);
                    const scale = 1 - ease * 0.05;
                    const translateY = -ease * 18;
                    const opacity = 1 - ease * 0.35;
                    cardTransform = `translate3d(0, ${translateY}px, 0) scale(${scale})`;
                    cardOpacity = opacity;
                    cardPointerEvents = currentStep >= index + 1 ? 'none' : 'auto';
                  }
                }

                return (
                  <div
                    key={index}
                    className={`absolute inset-0 flex flex-col rounded-2xl sm:rounded-3xl border overflow-hidden shadow-2xl transition-all duration-200 ${
                      isDark
                        ? 'border-gray-800/90 bg-gray-900/98 shadow-black/80'
                        : 'border-gray-200/90 bg-white/98 shadow-2xl shadow-gray-400/40'
                    }`}
                    style={{
                      transform: cardTransform,
                      opacity: cardOpacity,
                      pointerEvents: cardPointerEvents,
                      zIndex: cardZIndex,
                      willChange: 'transform, opacity',
                    }}
                  >
                    {/* Screenshot Canvas with glare highlight */}
                    <div className="relative flex-1 min-h-0 overflow-hidden bg-gray-950/5 dark:bg-black/40">
                      {screenshot.src ? (
                        <img
                          src={screenshot.src}
                          alt={screenshot.alt || screenshot.title}
                          className="w-full h-full object-cover object-top transition-transform duration-700 ease-out"
                          loading={index === 0 ? 'eager' : 'lazy'}
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 dark:text-gray-600 gap-2 p-8">
                          <Monitor className="w-12 h-12" />
                          <span className="text-xs font-medium text-gray-400">{t('Preview Available in App')}</span>
                        </div>
                      )}
                      {/* Luxury subtle glare highlight */}
                      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/10 dark:from-transparent dark:via-white/2 dark:to-white/5 pointer-events-none" />
                    </div>

                    {/* Card Footer Details */}
                    <div className="p-4 sm:p-5 bg-white dark:bg-gray-900 border-t border-gray-200/80 dark:border-gray-800 flex items-center justify-between gap-4 shrink-0">
                      <div className="text-start min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full inline-block shrink-0 shadow-xs"
                            style={{ backgroundColor: itemColor }}
                          />
                          <h3 className="text-base sm:text-lg font-bold tracking-tight text-gray-900 dark:text-gray-100 truncate">
                            {screenshot.title}
                          </h3>
                        </div>
                        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed font-normal line-clamp-1 sm:line-clamp-2 mt-1">
                          {screenshot.description}
                        </p>
                      </div>

                      <span
                        className="text-[11px] sm:text-xs font-bold px-3 py-1 rounded-full text-white shadow-xs shrink-0"
                        style={{ backgroundColor: itemColor }}
                      >
                        {String(index + 1).padStart(2, '0')} / {String(screenshots.length).padStart(2, '0')}
                      </span>
                    </div>

                    {/* Bottom Accent Glow Stripe */}
                    <div
                      className="absolute bottom-0 start-0 h-1 w-full transition-all duration-500 rounded-b-2xl sm:rounded-b-3xl"
                      style={{ backgroundColor: itemColor }}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Floating Deck Progress Bar & Interactive Navigation */}
          {screenshots.length > 1 && (
            <div className="shrink-0 pt-2 pb-1 z-30 flex items-center justify-center">
              <div className="flex items-center gap-2 sm:gap-3 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full border border-gray-200/90 dark:border-gray-800/90 shadow-lg shadow-black/5">
                <button
                  type="button"
                  onClick={() => handleScrollToCard(Math.max(0, activeScrollIndex - 1))}
                  disabled={activeScrollIndex === 0}
                  aria-label="Previous screenshot"
                  className="p-1 rounded-full text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                <div className="flex items-center gap-1.5">
                  {screenshots.map((_, i) => {
                    const isActive = i === activeScrollIndex;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleScrollToCard(i)}
                        aria-label={`Jump to screenshot ${i + 1}`}
                        className={`transition-all duration-300 rounded-full cursor-pointer ${
                          isActive ? 'w-7 sm:w-8 h-2 shadow-xs' : 'w-2 h-2 bg-gray-300 dark:bg-gray-700 hover:bg-gray-400'
                        }`}
                        style={isActive ? { backgroundColor: primaryColor } : undefined}
                      />
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => handleScrollToCard(Math.min(screenshots.length - 1, activeScrollIndex + 1))}
                  disabled={activeScrollIndex === screenshots.length - 1}
                  aria-label="Next screenshot"
                  className="p-1 rounded-full text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>

                <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 border-s border-gray-200 dark:border-gray-700 ps-2.5">
                  {activeScrollIndex + 1} / {screenshots.length}
                </span>
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      id="screenshots"
      className={`relative py-16 sm:py-20 lg:py-28 select-none bg-transparent ${layout === 'scroll' ? 'overflow-visible' : 'overflow-hidden'}`}
      style={getBackgroundStyle()}
      ref={ref}
    >
      {/* Keyframe animations */}
      <style>{`
        @keyframes screenshot-shimmer-sweep {
          0% { transform: translateX(-150%); }
          50%, 100% { transform: translateX(250%); }
        }
      `}</style>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className={`text-center mb-12 sm:mb-16 lg:mb-20 transition-all duration-700 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>

          <h2
            className={`text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-[1.15] mb-4 sm:mb-5 text-gray-900 dark:text-gray-100 transition-all duration-700 delay-100 ease-out ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
            }`}
          >
            {renderFormattedTitle(sectionData?.title)}
          </h2>

          <p
            className={`text-base sm:text-lg md:text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto leading-relaxed font-normal transition-all duration-700 delay-200 ease-out ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
            }`}
          >
            {sectionData?.subtitle || t('Discover how our modern multi-store eCommerce platform helps you manage stores, catalogs, orders, and WhatsApp sales — all in one place.')}
          </p>
        </div>

        {/* Screenshots Showcase Layouts */}
        {screenshots.length > 0 ? (
          <>
            {/* 1. Grid Variant */}
            {layout === 'grid' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {screenshots.map((screenshot, index) => {
                  const itemColor = isSolid ? primaryColor : cardColors[index % cardColors.length];

                  return (
                    <div
                      key={index}
                      onClick={() => setSelectedScreenshot(screenshot)}
                      className={`group relative flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl border transition-all duration-500 ease-out hover:-translate-y-2 hover:shadow-2xl cursor-pointer ${
                        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                      } ${
                        isDark
                          ? 'border-gray-800 bg-gray-900/95 hover:border-gray-700 shadow-lg shadow-black/40'
                          : 'border-gray-200/90 bg-white/95 hover:border-gray-300 shadow-sm'
                      }`}
                      style={{
                        transitionDelay: `${150 + index * 80}ms`,
                      }}
                    >
                      {/* Ambient Soft Glow on Hover (gradient mode only) */}
                      {bgType === 'gradient' && (
                        <div
                          className="absolute inset-0 rounded-2xl sm:rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none -z-10 blur-xl"
                          style={{
                            background: `radial-gradient(circle at 50% 20%, ${hexToRgba(itemColor, 0.22)} 0%, transparent 70%)`,
                          }}
                        />
                      )}

                      {/* Screenshot Canvas with Inner Elevation */}
                      <div className="relative p-3.5 sm:p-4 pb-0">
                        <div className="relative aspect-16/10 overflow-hidden rounded-xl sm:rounded-2xl border border-gray-200/70 dark:border-gray-800/80 bg-gray-100 dark:bg-gray-800/50 shadow-inner">
                          {screenshot.src ? (
                            <img
                              src={screenshot.src}
                              alt={screenshot.alt || screenshot.title}
                              className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                              loading="lazy"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                                if (fallback) fallback.style.display = 'flex';
                              }}
                            />
                          ) : null}
                          <div
                            className="w-full h-full flex flex-col items-center justify-center text-gray-400 dark:text-gray-600 gap-2 p-6"
                            style={{ display: screenshot.src ? 'none' : 'flex' }}
                          >
                            <Monitor className="w-10 h-10" />
                            <span className="text-xs font-medium text-gray-400">{t('Preview Available in App')}</span>
                          </div>

                          {/* Hover Overlay with Quick View Pill */}
                          <div className="absolute inset-0 bg-gray-950/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px]">
                            <span
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-white shadow-lg transition-transform duration-300 group-hover:scale-105"
                              style={{ backgroundColor: itemColor }}
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span>{t('View Full Screen')}</span>
                            </span>
                          </div>

                          {/* Shimmer light sweep (gradient mode only) */}
                          {bgType === 'gradient' && (
                            <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
                              <div
                                className="w-1/2 h-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-linear-to-r from-transparent via-white/20 dark:via-white/10 to-transparent skew-x-12"
                                style={{ animation: `screenshot-shimmer-sweep 3s ease-in-out infinite ${index * 0.6}s` }}
                              />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Content Details Block */}
                      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between text-start">
                        <div>
                          <h3 className="text-base sm:text-lg font-bold tracking-tight text-gray-900 dark:text-gray-100 mb-1.5 transition-colors line-clamp-1">
                            {screenshot.title}
                          </h3>

                          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed font-normal line-clamp-2">
                            {screenshot.description}
                          </p>
                        </div>
                      </div>

                      {/* Bottom Accent Glow Stripe */}
                      <div
                        className="absolute bottom-0 start-0 h-1 w-0 group-hover:w-full transition-all duration-500 rounded-full"
                        style={{ backgroundColor: itemColor }}
                      />
                    </div>
                  );
                })}
              </div>
            )}

            {/* 2. Slider Variant */}
            {layout === 'slider' && (
              <div className={`relative max-w-5xl md:max-w-6xl mx-auto md:px-16 transition-all duration-700 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                <div className="relative">
                  {/* Mockup Frame / Application Window */}
                  <div
                    className={`relative rounded-2xl sm:rounded-3xl border overflow-hidden shadow-2xl transition-all duration-700 ease-out ${
                      isDark
                        ? 'border-gray-800 bg-gray-900/95 shadow-black/60'
                        : 'border-gray-200/90 bg-white/95 shadow-xl'
                    }`}
                  >
                    {/* Active Showcase Image Canvas with Smooth Slide Animation & Touch Swipe Support */}
                    <div
                      className="group relative aspect-16/10 sm:aspect-16/9 overflow-hidden bg-gray-950/5 dark:bg-black/30"
                      onTouchStart={handleTouchStart}
                      onTouchEnd={handleTouchEnd}
                    >
                      {/* Carousel sliding track */}
                      <div
                        className="flex w-full h-full transition-transform duration-500 ease-out"
                        style={{
                          transform: `translateX(${isRtl ? activeSlide * 100 : -(activeSlide * 100)}%)`,
                        }}
                      >
                        {screenshots.map((item, idx) => (
                          <div
                            key={idx}
                            className="w-full h-full shrink-0 relative overflow-hidden"
                          >
                            {item.src ? (
                              <img
                                src={item.src}
                                alt={item.alt || item.title}
                                className="w-full h-full object-cover object-top transition-transform duration-700 ease-out"
                                loading={idx === 0 ? 'eager' : 'lazy'}
                              />
                            ) : (
                              <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 dark:text-gray-600 gap-2 p-12">
                                <Monitor className="w-14 h-14" />
                                <span className="text-sm font-medium text-gray-400">{t('Preview Available in App')}</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Slide Details Bar */}
                    <div className="p-5 sm:p-6 bg-white dark:bg-gray-900 border-t border-gray-200/80 dark:border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="text-start min-w-0 flex-1">
                        <div className="flex items-center gap-2.5">
                          <h3 className="text-lg sm:text-xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
                            {screenshots[activeSlide]?.title}
                          </h3>
                          <span
                            dir="ltr"
                            className="text-xs font-semibold px-2 py-0.5 rounded-full bg-gray-200/80 dark:bg-gray-700/80 text-gray-700 dark:text-gray-300 inline-block"
                          >
                            {activeSlide + 1} / {screenshots.length}
                          </span>
                        </div>
                      <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed font-normal mt-1 max-w-2xl">
                        {screenshots[activeSlide]?.description}
                      </p>
                    </div>

                    {/* Slide Indicators Dots & Auto Change Image Control */}
                    <div className="flex items-center gap-2.5 sm:gap-3 self-center sm:self-auto shrink-0">
                      {screenshots.length > 1 && (
                        <button
                          type="button"
                          onClick={handlePrevSlide}
                          aria-label={t('Previous slide')}
                          title={t('Previous slide')}
                          tabIndex={-1}
                          className="inline-flex md:hidden items-center justify-center h-8 w-8 rounded-full border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-all duration-200 shadow-2xs hover:scale-105 active:scale-95 cursor-pointer"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                      )}

                      {/* Stop / Start Auto Change Image Control */}
                      <button
                        type="button"
                        onClick={() => setIsAutoPlaying((prev) => !prev)}
                        aria-label={isAutoPlaying ? t('Stop auto play') : t('Start auto play')}
                        title={isAutoPlaying ? t('Stop auto play') : t('Start auto play')}
                        tabIndex={-1}
                        className="inline-flex items-center justify-center h-8 w-8 rounded-full border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-all duration-200 shadow-2xs hover:scale-105 active:scale-95 cursor-pointer"
                      >
                        {isAutoPlaying ? (
                          <Pause className="h-3.5 w-3.5 fill-current" />
                        ) : (
                          <Play className="h-3.5 w-3.5 fill-current translate-x-0.5 rtl:-translate-x-0.5" />
                        )}
                      </button>

                      {/* Attached Dots Section */}
                      <div className="flex items-center gap-1.5">
                        {screenshots.map((_, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setActiveSlide(i)}
                            aria-label={`Slide ${i + 1}`}
                            tabIndex={-1}
                            className={`transition-all duration-300 rounded-full cursor-pointer ${
                              i === activeSlide
                                ? 'h-2.5 w-7 shadow-xs'
                                : 'h-2.5 w-2.5 bg-gray-300 dark:bg-gray-700 hover:bg-gray-400'
                            }`}
                            style={i === activeSlide ? { backgroundColor: primaryColor } : undefined}
                          />
                        ))}
                      </div>

                      {screenshots.length > 1 && (
                        <button
                          type="button"
                          onClick={handleNextSlide}
                          aria-label={t('Next slide')}
                          title={t('Next slide')}
                          tabIndex={-1}
                          className="inline-flex md:hidden items-center justify-center h-8 w-8 rounded-full border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-all duration-200 shadow-2xs hover:scale-105 active:scale-95 cursor-pointer"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                  {/* Desktop Prev / Next Buttons Outside Frame (>= md) */}
                  {screenshots.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePrevSlide();
                        }}
                        aria-label={t('Previous slide')}
                        tabIndex={-1}
                        className="hidden md:inline-flex items-center justify-center absolute -start-14 rtl:left-auto rtl:-right-14 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/95 dark:bg-gray-900/95 hover:bg-white dark:hover:bg-gray-900 text-gray-800 dark:text-gray-200 shadow-xl border border-gray-200 dark:border-gray-700 backdrop-blur-md transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer z-10"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleNextSlide();
                        }}
                        aria-label={t('Next slide')}
                        tabIndex={-1}
                        className="hidden md:inline-flex items-center justify-center absolute -end-14 rtl:right-auto rtl:-left-14 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/95 dark:bg-gray-900/95 hover:bg-white dark:hover:bg-gray-900 text-gray-800 dark:text-gray-200 shadow-xl border border-gray-200 dark:border-gray-700 backdrop-blur-md transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer z-10"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </>
                  )}
                </div>

                {/* Thumbnail Navigation Rail Below */}
                {screenshots.length > 1 && (
                  <div
                    ref={thumbnailRailRef}
                    className="mt-6 sm:mt-8 overflow-x-auto py-3 px-4 sm:px-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
                  >
                    <div className="flex items-center gap-3 sm:gap-3.5 mx-auto min-w-max">
                      {screenshots.map((item, idx) => (
                        <button
                          key={idx}
                          ref={(el) => {
                            thumbnailRefs.current[idx] = el;
                          }}
                          type="button"
                          tabIndex={-1}
                          onClick={() => setActiveSlide(idx)}
                          className={`relative shrink-0 rounded-xl sm:rounded-2xl overflow-hidden border-2 transition-all duration-300 w-20 sm:w-24 md:w-28 aspect-16/10 cursor-pointer ${
                            idx === activeSlide
                              ? 'scale-105 shadow-lg'
                              : 'opacity-50 hover:opacity-90 border-gray-200 dark:border-gray-800'
                          }`}
                          style={{
                            borderColor: idx === activeSlide ? primaryColor : undefined,
                            boxShadow: idx === activeSlide ? `0 4px 14px 0 ${hexToRgba(primaryColor, 0.35)}` : undefined,
                          }}
                        >
                          {item.src ? (
                            <img
                              src={item.src}
                              alt={item.title}
                              className="w-full h-full object-cover object-top"
                            />
                          ) : (
                            <div className="w-full h-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                              <span className="text-[10px] font-bold text-gray-400">{idx + 1}</span>
                            </div>
                          )}
                          {idx === activeSlide && (
                            <div
                              className="absolute inset-0 border-2 rounded-xl sm:rounded-2xl pointer-events-none"
                              style={{ borderColor: secondaryColor }}
                            />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        ) : (
          <div className={`text-center py-16 transition-all duration-700 delay-200 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <div
              className="h-16 w-16 rounded-2xl flex items-center justify-center mx-auto mb-4 border"
              style={{
                borderColor: hexToRgba(primaryColor, 0.3),
                backgroundColor: hexToRgba(primaryColor, 0.1),
                color: primaryColor,
              }}
            >
              <Monitor className="w-8 h-8" />
            </div>
            <p className="text-base text-gray-500 dark:text-gray-400 font-medium">
              {t('No screenshots configured yet. Add some in the admin settings.')}
            </p>
          </div>
        )}

        {/* Bottom CTA Pill - displayed only when features section is enabled */}
        {isFeaturesEnabled && (
          <div className={`text-center mt-12 sm:mt-16 transition-all duration-700 delay-400 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <a
              href="#features"
              className="group inline-flex items-center gap-2.5 px-6 sm:px-8 py-3 sm:py-3.5 rounded-full text-xs sm:text-sm font-semibold border transition-all duration-300 shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-95 cursor-pointer backdrop-blur-md"
              style={{
                borderColor: hexToRgba(primaryColor, isDark ? 0.4 : 0.25),
                backgroundColor: hexToRgba(primaryColor, isDark ? 0.15 : 0.08),
                color: primaryColor,
              }}
            >
              <Sparkles className="h-4 w-4 transition-transform duration-300 group-hover:rotate-12" />
              <span>{t('And many more features to discover')}</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
            </a>
          </div>
        )}
      </div>

      {/* Interactive Full Screen Lightbox Modal */}
      {renderLightboxModal()}
    </section>
  );
}