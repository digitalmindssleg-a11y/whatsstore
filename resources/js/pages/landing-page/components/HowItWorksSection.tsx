import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePage } from '@inertiajs/react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  DollarSign,
  ExternalLink,
  Globe,
  Link2,
  Lock,
  Mail,
  MessageSquare,
  Palette,
  Package,
  Pause,
  Play,
  QrCode,
  Rocket,
  RotateCcw,
  Settings,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Tag,
  User,
  UserPlus,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getStoreThemes } from '@/data/storeThemes';
import { useScrollAnimation } from '../../../hooks/useScrollAnimation';
import { getCookie, isDemoMode } from '@/utils/helpers';

interface HowItWorksSectionProps {
  settings: any;
  sectionData?: {
    badge_text?: string;
    title?: string;
    subtitle?: string;
  };
  brandColor?: string;
}

const WORKFLOW_STEPS = [
  {
    title: 'Register Account',
    description: 'Create your merchant account in seconds to get started.',
    icon: 'user-plus',
  },
  {
    title: 'Select Plan',
    description: 'Choose a subscription plan tailored to your business needs.',
    icon: 'credit-card',
  },
  {
    title: 'Create Store',
    description: 'Enter your store details, pick a theme name, and create your store.',
    icon: 'store',
  },
  {
    title: 'Create Product',
    description: 'Add your product name, SKU, pricing, stock, and description.',
    icon: 'package',
  },
  {
    title: 'Settings',
    description: 'Configure system, brand, currency, payment, and notification settings.',
    icon: 'settings',
  },
  {
    title: 'Publish & Go Live',
    description: 'Publish your store and copy your live storefront link to share.',
    icon: 'rocket',
  },
];

interface TypewriterTextProps {
  text: string;
  active: boolean;
  forceComplete?: boolean;
  placeholder?: string;
  speedMs?: number;
  startDelayMs?: number;
  isPlaying?: boolean;
  caretColor?: string;
}

function TypewriterText({
  text,
  active,
  forceComplete = false,
  placeholder = '',
  speedMs = 28,
  startDelayMs = 0,
  isPlaying = true,
  caretColor = '#10b77f',
}: TypewriterTextProps) {
  const [displayedLen, setDisplayedLen] = useState(0);
  const [delayDone, setDelayDone] = useState(startDelayMs === 0);

  useEffect(() => {
    if (!active) {
      setDisplayedLen(0);
      setDelayDone(startDelayMs === 0);
      return;
    }
    if (forceComplete) {
      setDelayDone(true);
      setDisplayedLen(text.length);
      return;
    }
    if (startDelayMs === 0) {
      setDelayDone(true);
      return;
    }
    if (delayDone || !isPlaying) return;

    const delayTimer = setTimeout(() => {
      setDelayDone(true);
    }, startDelayMs);

    return () => clearTimeout(delayTimer);
  }, [active, forceComplete, text.length, startDelayMs, delayDone, isPlaying]);

  useEffect(() => {
    if (!active || !delayDone || forceComplete) return;
    if (displayedLen >= text.length) return;
    if (!isPlaying) return;

    const timer = setTimeout(() => {
      setDisplayedLen((prev) => Math.min(text.length, prev + 1));
    }, speedMs);

    return () => clearTimeout(timer);
  }, [active, delayDone, forceComplete, displayedLen, text, speedMs, isPlaying]);

  if (!active || (!delayDone && !forceComplete)) {
    return (
      <span className="inline-flex items-center h-4 leading-4 min-w-0 max-w-full whitespace-nowrap overflow-hidden opacity-45">
        <span className="truncate">{placeholder}</span>
      </span>
    );
  }

  const shownText = forceComplete ? text : text.slice(0, displayedLen);
  const isTyping = !forceComplete && displayedLen < text.length;

  return (
    <span className="inline-flex items-center h-4 leading-4 min-w-0 max-w-full whitespace-nowrap overflow-hidden">
      <span className="truncate">{shownText}</span>
      {isTyping && (
        <span
          className="inline-block w-[1.5px] h-3.5 ms-0.5 shrink-0 animate-pulse"
          style={{ backgroundColor: caretColor }}
        />
      )}
    </span>
  );
}

export default function HowItWorksSection({
  settings,
  sectionData,
  brandColor = '#10b77f',
}: HowItWorksSectionProps) {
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

  const [activeStep, setActiveStep] = useState(0);
  const [subPhase, setSubPhase] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [hasStarted, setHasStarted] = useState(false);
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number } | null>(null);
  const [isRtl, setIsRtl] = useState(false);

  useEffect(() => {
    const checkRtl = () => {
      if (typeof document === 'undefined') return;
      const htmlDir = document.documentElement.getAttribute('dir') || document.documentElement.dir;
      const bodyDir = document.body.getAttribute('dir') || document.body.dir;
      const currentLang = globalSettings?.defaultLanguage || (props as any)?.userLanguage || '';
      const isRtlLang = ['ar', 'he', 'fa', 'ur'].includes(currentLang);
      const isRtlSetting = globalSettings?.layoutDirection === 'right';
      setIsRtl(htmlDir === 'rtl' || bodyDir === 'rtl' || isRtlLang || isRtlSetting);
    };

    checkRtl();
    const observer = new MutationObserver(checkRtl);
    if (typeof document !== 'undefined') {
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['dir'] });
      observer.observe(document.body, { attributes: true, attributeFilter: ['dir'] });
    }
    return () => observer.disconnect();
  }, [globalSettings, props]);

  const adminContainerRef = useRef<HTMLDivElement | null>(null);
  const targetRefs = useRef<Record<string, HTMLElement | null>>({});
  const setTargetRef = useCallback(
    (key: string) => (el: HTMLElement | null) => {
      targetRefs.current[key] = el;
    },
    []
  );

  const allThemes = useMemo(() => getStoreThemes(), []);
  const previewThemes = useMemo(() => allThemes.slice(0, 4), [allThemes]);

  const totalSteps = WORKFLOW_STEPS.length;
  const isFinished = activeStep >= totalSteps - 1 && subPhase >= 3;
  const isFinishedRef = useRef(isFinished);
  const leftViewportRef = useRef(false);

  useEffect(() => {
    isFinishedRef.current = isFinished;
  }, [isFinished]);

  useEffect(() => {
    const el = (ref as React.RefObject<HTMLElement | null>)?.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          leftViewportRef.current = true;
        } else if (leftViewportRef.current) {
          leftViewportRef.current = false;
          if (isFinishedRef.current) {
            setActiveStep(0);
            setSubPhase(0);
            setHasStarted(true);
            setIsPlaying(true);
          }
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  useEffect(() => {
    if (isVisible && !hasStarted) {
      setHasStarted(true);
      setActiveStep(0);
      setSubPhase(0);
    }
  }, [isVisible, hasStarted]);

  useEffect(() => {
    if (!hasStarted || !isPlaying) return;
    if (activeStep >= totalSteps - 1 && subPhase >= 3) {
      setIsPlaying(false);
      return;
    }
    const delay = subPhase === 3 ? 1750 : 1400;
    const timer = setTimeout(() => {
      if (subPhase < 3) {
        setSubPhase((prev) => prev + 1);
      } else if (activeStep < totalSteps - 1) {
        setActiveStep((prev) => prev + 1);
        setSubPhase(0);
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [hasStarted, isPlaying, activeStep, subPhase, totalSteps]);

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
  const isSolid = !isGradient;

  const getStepIcon = (iconName?: string) => {
    const map: Record<string, any> = {
      'user-plus': UserPlus,
      'credit-card': CreditCard,
      store: Store,
      package: Package,
      settings: Settings,
      rocket: Rocket,
      'shopping-bag': ShoppingBag,
      sparkles: Sparkles,
    };
    return map[iconName || 'sparkles'] || Sparkles;
  };

  const headingColor = isDark ? '#f8fafc' : '#0f172a';
  const subtitleColor = isDark ? '#94a3b8' : '#475569';

  const renderFormattedTitle = (rawTitle?: string) => {
    const defaultText = t('Launch Your Online Store in 6 Simple Steps');
    const titleText = rawTitle || defaultText;
    const words = titleText.trim().split(' ');
    if (words.length <= 2) {
      if (isSolid) {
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
        {isSolid ? (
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

  const safeStep = activeStep % totalSteps;
  const currentStep = WORKFLOW_STEPS[safeStep] || WORKFLOW_STEPS[0];

  const activeThemeIdx = safeStep === 2 ? (subPhase >= 2 ? 0 : 1) : 0;
  const selectedTheme = previewThemes[activeThemeIdx] || previewThemes[0];

  const handleReplay = () => {
    setActiveStep(0);
    setSubPhase(0);
    setHasStarted(true);
    setIsPlaying(true);
  };

  useEffect(() => {
    const updatePointer = () => {
      const container = adminContainerRef.current;
      const targetKey = `${safeStep}-${subPhase}`;
      const target = targetRefs.current[targetKey];
      if (!container || !target) return;
      const cRect = container.getBoundingClientRect();
      const tRect = target.getBoundingClientRect();
      setPointerPos({
        x: tRect.left - cRect.left + tRect.width * 0.5,
        y: tRect.top - cRect.top + tRect.height * 0.5,
      });
    };

    const frame = requestAnimationFrame(updatePointer);
    window.addEventListener('resize', updatePointer);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', updatePointer);
    };
  }, [safeStep, subPhase, isRtl]);

  const renderHandPointer = () => {
    if (!pointerPos) return null;
    return (
      <div
        className="pointer-events-none absolute z-30 transition-all duration-500 ease-out"
        style={{
          top: `${pointerPos.y}px`,
          left: `${pointerPos.x}px`,
          transform: 'translate(-24%, -10%)',
        }}
      >
        <span
          key={`ws-hand-ripple-${safeStep}-${subPhase}`}
          className="absolute -inset-2.5 rounded-full pointer-events-none"
          style={{
            backgroundColor: primaryColor,
            animation: 'wsHandClickRipple 0.65s ease-out 1 forwards',
          }}
        />
        <svg
          key={`ws-hand-tap-${safeStep}-${subPhase}`}
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          className="drop-shadow-lg"
          style={{ animation: 'wsHandClickTap 0.35s ease-out 1' }}
        >
          <path
            d="M10 4.5C10 3.67 10.67 3 11.5 3C12.33 3 13 3.67 13 4.5V10.2C13.38 9.95 13.84 9.8 14.33 9.8C15.17 9.8 15.88 10.32 16.17 11.05C16.53 10.85 16.95 10.74 17.4 10.74C18.56 10.74 19.5 11.68 19.5 12.84V16.2C19.5 19.13 17.13 21.5 14.2 21.5H12.5C10.57 21.5 8.83 20.47 7.88 18.8L5.35 14.37C4.92 13.62 5.18 12.66 5.93 12.23C6.59 11.85 7.42 12.01 7.89 12.6L10 15.2V4.5Z"
            fill="#ffffff"
            stroke="#0f172a"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  };

  const appUrl =
    ((props as any)?.ziggy?.url as string | undefined) ||
    (typeof window !== 'undefined' ? window.location.origin : '');
  const cleanBaseUrl = appUrl.replace(/\/+$/, '');
  const cleanAppHost = appUrl.replace(/^https?:\/\//, '').replace(/\/+$/, '');
  const demoStoreUrl = cleanAppHost ? `${cleanAppHost}/store/urban-gadgets` : '/store/urban-gadgets';

  const getBrowserRoute = () => {
    const path =
      safeStep === 0
        ? '/register'
        : safeStep === 1
        ? '/plans'
        : safeStep === 2
        ? '/stores/create'
        : safeStep === 3
        ? '/products/create'
        : safeStep === 4
        ? '/settings'
        : '/stores';
    return cleanBaseUrl ? `${cleanBaseUrl}${path}` : path;
  };

  return (
    <section
      id="how_it_works"
      ref={ref as any}
      dir={isRtl ? 'rtl' : 'ltr'}
      className="relative z-10 py-16 md:py-24 overflow-hidden bg-transparent transition-colors"
    >
      <style>{`
        @keyframes wsHandClickRipple {
          0% { transform: scale(0.35); opacity: 0.8; }
          100% { transform: scale(2.2); opacity: 0; }
        }
        @keyframes wsHandClickTap {
          0% { transform: scale(1); }
          45% { transform: scale(0.82); }
          100% { transform: scale(1); }
        }
        @keyframes wsStepProgressFill {
          0% { width: 0%; }
          100% { width: 100%; }
        }
      `}</style>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div
          className={`mx-auto max-w-3xl text-center transition-all duration-700 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          {sectionData?.badge_text !== null && (
            <div
              className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold mb-4 border"
              style={{
                backgroundColor: hexToRgba(primaryColor, isDark ? 0.14 : 0.08),
                borderColor: hexToRgba(primaryColor, isDark ? 0.3 : 0.2),
                color: primaryColor,
              }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{sectionData?.badge_text || t('How WhatsStore Works')}</span>
            </div>
          )}

          {sectionData?.title !== null && (
            <h2
              className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight"
              style={{ color: headingColor }}
            >
              {renderFormattedTitle(sectionData?.title)}
            </h2>
          )}

          {sectionData?.subtitle !== null && (
            <p
              className="mt-4 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto"
              style={{ color: subtitleColor }}
            >
              {sectionData?.subtitle ||
                t('See the exact WhatsStore workflow from registering your account and choosing a plan to creating your store, adding products, configuring settings, and sharing your live store link.')}
            </p>
          )}
        </div>

        {/* Horizontal Interactive Step Timeline (6 Steps) */}
        <div
          className={`mt-10 sm:mt-12 transition-all duration-700 delay-150 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
            {WORKFLOW_STEPS.map((step, idx) => {
              const IconComp = getStepIcon(step.icon);
              const isActive = idx === safeStep;
              const isCompleted = idx < safeStep;

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setActiveStep(idx);
                    setSubPhase(0);
                    setHasStarted(true);
                  }}
                  className={`group relative text-start p-3.5 rounded-2xl border transition-all duration-300 cursor-pointer flex flex-col justify-between ${
                    isActive
                      ? isDark
                        ? 'bg-slate-900/95 shadow-xl'
                        : 'bg-white shadow-xl'
                      : isDark
                      ? 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
                      : 'bg-white/80 border-gray-200/80 hover:border-gray-300'
                  }`}
                  style={
                    isActive
                      ? {
                          borderColor: primaryColor,
                          boxShadow: `0 14px 28px -12px ${hexToRgba(primaryColor, 0.3)}`,
                        }
                      : undefined
                  }
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div
                        className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors"
                        style={{
                          backgroundColor: isActive
                            ? primaryColor
                            : hexToRgba(primaryColor, isDark ? 0.16 : 0.1),
                          color: isActive ? '#ffffff' : primaryColor,
                        }}
                      >
                        <IconComp className="w-4 h-4" />
                      </div>
                      <span
                        className="inline-flex items-center justify-center text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0"
                        style={{
                          backgroundColor: hexToRgba(primaryColor, isActive ? 0.2 : 0.1),
                          color: primaryColor,
                        }}
                      >
                        {isCompleted ? <Check className="w-3.5 h-3.5" /> : `0${idx + 1}`}
                      </span>
                    </div>
                    <h3 className={`text-sm font-bold ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                      {t(step.title)}
                    </h3>
                    <p className={`text-xs mt-1 leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                      {t(step.description)}
                    </p>
                  </div>
                  {isActive && (
                    <div className={`mt-2.5 h-1 w-full rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-gray-100'}`}>
                      <div
                        key={`ws-step-progress-${safeStep}`}
                        className="h-full rounded-full"
                        style={{
                          backgroundColor: primaryColor,
                          animation: 'wsStepProgressFill 5.95s linear forwards',
                          animationPlayState: isPlaying || isFinished ? 'running' : 'paused',
                        }}
                      />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Full-Width Interactive Stage (No Outer Background Card) */}
        <div
          className={`mt-8 sm:mt-10 transition-all duration-700 delay-300 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          {/* Top Control Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold shrink-0"
                style={{
                  backgroundColor: hexToRgba(primaryColor, isDark ? 0.2 : 0.1),
                  color: primaryColor,
                }}
              >
                <Zap className="w-3.5 h-3.5" />
                {t('Step')} 0{safeStep + 1} / 0{totalSteps}
              </span>
              <span className={`text-sm font-semibold truncate ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
                {t(currentStep.title)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (!isPlaying && isFinished) {
                    handleReplay();
                  } else {
                    setIsPlaying((prev) => !prev);
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                  isDark
                    ? 'bg-slate-800 border-slate-700 text-gray-200 hover:bg-slate-700'
                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? t('Pause') : t('Play')}</span>
              </button>
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-all hover:shadow-sm"
                style={{
                  backgroundColor: hexToRgba(primaryColor, isDark ? 0.15 : 0.08),
                  borderColor: hexToRgba(primaryColor, 0.3),
                  color: primaryColor,
                }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t('Replay')}</span>
              </button>
            </div>
          </div>

          {/* Full-Screen Browser Stage */}
          <div
            ref={adminContainerRef}
            className={`relative w-full rounded-2xl border overflow-hidden shadow-xl transition-all duration-500 ${
              isDark ? 'bg-slate-950 border-slate-800 shadow-black/40' : 'bg-gray-50/90 border-gray-200 shadow-gray-200/60'
            }`}
          >
            {renderHandPointer()}

            {/* Browser Top Bar */}
            <div
              className={`px-4 sm:px-5 py-3 border-b flex items-center justify-between gap-2 ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-200'
              }`}
            >
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
              </div>
              <div className="flex-1 min-w-0 px-2 text-center">
                <span
                  title={getBrowserRoute()}
                  className={`block max-w-full text-xs font-mono truncate ${isDark ? 'text-gray-400' : 'text-gray-500'}`}
                >
                  {getBrowserRoute()}
                </span>
              </div>
              <span
                className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0"
                style={{
                  backgroundColor: hexToRgba(primaryColor, 0.14),
                  color: primaryColor,
                }}
              >
                {safeStep <= 1 ? t('Onboarding') : safeStep === 5 ? t('Live Store') : t('Dashboard')}
              </span>
            </div>

            {/* Step Screens (Fixed Height on Desktop, Full-Page Filling) */}
            <div className="p-4 sm:p-6 lg:h-[510px] lg:overflow-y-auto flex flex-col justify-between">
              {/* STEP 1: Register Account (Visual Registration Mockup) */}
              {safeStep === 0 && (
                <div className="h-full flex items-center justify-center animate-in fade-in duration-300">
                  <div
                    className={`w-full max-w-2xl rounded-2xl border p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4 ${
                      isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-200/70 dark:border-slate-800">
                      <div className="flex items-center gap-3">
                        <span
                          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                          style={{ backgroundColor: hexToRgba(primaryColor, 0.14), color: primaryColor }}
                        >
                          <UserPlus className="w-4 h-4" />
                        </span>
                        <div>
                          <div className={`text-sm font-bold ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                            {t('Merchant Registration')}
                          </div>
                          <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                            {t('Set up your account credentials to launch your workspace')}
                          </div>
                        </div>
                      </div>
                      <span
                        className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0"
                        style={{ backgroundColor: hexToRgba(primaryColor, 0.14), color: primaryColor }}
                      >
                        {t('Account Setup')}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <div className={`text-[11px] font-semibold mb-1.5 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          {t('Full Name')}
                        </div>
                        <div
                          ref={setTargetRef('0-0')}
                          className={`px-3.5 py-2.5 rounded-xl border text-xs font-medium flex items-center gap-2.5 transition-colors ${
                            isDark ? 'bg-slate-950 border-slate-700 text-gray-100' : 'bg-gray-50 border-gray-200 text-gray-900'
                          }`}
                          style={subPhase === 0 ? { borderColor: primaryColor } : undefined}
                        >
                          <User className="w-4 h-4 shrink-0 text-gray-400" />
                          <TypewriterText
                            text="Sarah John"
                            active={subPhase >= 0}
                            forceComplete={subPhase > 0}
                            placeholder={t('Enter your full name')}
                            speedMs={30}
                            isPlaying={isPlaying}
                            caretColor={primaryColor}
                          />
                        </div>
                      </div>

                      <div>
                        <div className={`text-[11px] font-semibold mb-1.5 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          {t('Email Address')}
                        </div>
                        <div
                          ref={setTargetRef('0-1')}
                          className={`px-3.5 py-2.5 rounded-xl border text-xs font-medium flex items-center gap-2.5 transition-colors ${
                            isDark ? 'bg-slate-950 border-slate-700 text-gray-100' : 'bg-gray-50 border-gray-200 text-gray-900'
                          }`}
                          style={subPhase === 1 ? { borderColor: primaryColor } : undefined}
                        >
                          <Mail className="w-4 h-4 shrink-0 text-gray-400" />
                          <TypewriterText
                            text="alex@urbangadgets.com"
                            active={subPhase >= 1}
                            forceComplete={subPhase > 1}
                            placeholder="alex@urbangadgets.com"
                            speedMs={24}
                            isPlaying={isPlaying}
                            caretColor={primaryColor}
                          />
                        </div>
                      </div>

                      <div>
                        <div className={`text-[11px] font-semibold mb-1.5 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          {t('Password')}
                        </div>
                        <div
                          ref={setTargetRef('0-2')}
                          className={`px-3.5 py-2.5 rounded-xl border text-xs font-medium flex items-center gap-2.5 transition-colors ${
                            isDark ? 'bg-slate-950 border-slate-700 text-gray-100' : 'bg-gray-50 border-gray-200 text-gray-900'
                          }`}
                          style={subPhase === 2 ? { borderColor: primaryColor } : undefined}
                        >
                          <Lock className="w-4 h-4 shrink-0 text-gray-400" />
                          <TypewriterText
                            text="••••••••••••"
                            active={subPhase >= 2}
                            forceComplete={subPhase > 2}
                            placeholder="••••••••••••"
                            speedMs={25}
                            isPlaying={isPlaying}
                            caretColor={primaryColor}
                          />
                        </div>
                      </div>

                      <div>
                        <div className={`text-[11px] font-semibold mb-1.5 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          {t('Confirm Password')}
                        </div>
                        <div
                          className={`px-3.5 py-2.5 rounded-xl border text-xs font-medium flex items-center gap-2.5 ${
                            isDark ? 'bg-slate-950 border-slate-700 text-gray-100' : 'bg-gray-50 border-gray-200 text-gray-900'
                          }`}
                        >
                          <ShieldCheck className="w-4 h-4 shrink-0 text-gray-400" />
                          <TypewriterText
                            text="••••••••••••"
                            active={subPhase >= 2}
                            forceComplete={subPhase > 2}
                            placeholder="••••••••••••"
                            speedMs={25}
                            startDelayMs={360}
                            isPlaying={isPlaying}
                            caretColor={primaryColor}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-gray-200/70 dark:border-slate-800">
                      <div className="flex items-center gap-2 text-xs">
                        <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
                        <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>
                          {t('Instant workspace provisioning included')}
                        </span>
                      </div>

                      <div
                        ref={setTargetRef('0-3')}
                        className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-white text-xs font-bold shadow-sm transition-transform ${
                          subPhase === 3 ? 'scale-95' : ''
                        }`}
                        style={{ backgroundColor: primaryColor }}
                      >
                        <span>{t('Create Account')}</span>
                        <ArrowRight className={`w-3.5 h-3.5`} />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Select Plan (Single-Line Virtual Feature List, Recommended on Center Only, Monthly/Yearly) */}
              {safeStep === 1 && (() => {
                const isYearly = subPhase >= 1;
                const plansList = [
                  {
                    name: t('Starter'),
                    monthlyPrice: '$19',
                    yearlyPrice: '$190',
                    recommended: false,
                    features: [
                      { text: t('1 Store · 5 Users/Store'), enabled: true },
                      { text: t('50 Products/Store · 5 GB Storage'), enabled: true },
                      { text: t('3 Themes · Subdomain'), enabled: true },
                      { text: t('Shipping Method'), enabled: true },
                      { text: t('Custom Domain · PWA · AI Integration'), enabled: false },
                    ],
                  },
                  {
                    name: t('Growth Pro'),
                    monthlyPrice: '$49',
                    yearlyPrice: '$470',
                    recommended: true,
                    features: [
                      { text: t('50 Stores · 100 Users/Store'), enabled: true },
                      { text: t('5,000 Products/Store · 100 GB Storage'), enabled: true },
                      { text: t('6 Themes · Custom Domain'), enabled: true },
                      { text: t('Subdomain · PWA · Shipping Method'), enabled: true },
                      { text: t('AI Integration'), enabled: false },
                    ],
                  },
                  {
                    name: t('Enterprise Scale'),
                    monthlyPrice: '$99',
                    yearlyPrice: '$950',
                    recommended: false,
                    features: [
                      { text: t('200 Stores · 500 Users/Store'), enabled: true },
                      { text: t('10,000 Products/Store · 1 TB Storage'), enabled: true },
                      { text: t('7 Themes · Custom Domain'), enabled: true },
                      { text: t('Subdomain · PWA · Shipping Method'), enabled: true },
                      { text: t('AI Integration Included'), enabled: true },
                    ],
                  },
                ];

                return (
                  <div className="h-full flex flex-col justify-between gap-3 animate-in fade-in duration-300">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className={`text-sm font-bold ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                          {t('Select Your Subscription Plan')}
                        </div>
                        <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                          {t('Choose monthly or yearly billing and compare plan features')}
                        </div>
                      </div>

                      <div
                        ref={setTargetRef('1-0')}
                        className={`inline-flex items-center gap-1.5 p-1 rounded-full border text-xs font-semibold ${
                          isDark ? 'bg-slate-900 border-slate-800 text-gray-300' : 'bg-white border-gray-200 text-gray-700'
                        }`}
                      >
                        <span
                          className={`px-2.5 py-0.5 rounded-full transition-colors ${
                            !isYearly ? 'text-white' : isDark ? 'text-gray-400' : 'text-gray-600'
                          }`}
                          style={!isYearly ? { backgroundColor: primaryColor } : undefined}
                        >
                          {t('Monthly')}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full transition-colors ${
                            isYearly ? 'text-white' : isDark ? 'text-gray-400' : 'text-gray-600'
                          }`}
                          style={isYearly ? { backgroundColor: primaryColor } : undefined}
                        >
                          {t('Yearly -20%')}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1">
                      {plansList.map((plan, idx) => {
                        const isSelected = idx === 1 && subPhase >= 2;
                        const isButtonClicked = idx === 1 && subPhase === 3;
                        return (
                          <div
                            key={idx}
                            ref={idx === 0 ? setTargetRef('1-1') : idx === 1 ? setTargetRef('1-2') : undefined}
                            className={`rounded-2xl border-2 p-4 flex flex-col justify-between transition-all duration-300 ${
                              isSelected
                                ? isDark
                                  ? 'bg-slate-900 shadow-xl'
                                  : 'bg-white shadow-xl'
                                : isDark
                                ? 'bg-slate-900/60 border-slate-800'
                                : 'bg-white border-gray-200'
                            }`}
                            style={
                              isSelected
                                ? {
                                    borderColor: primaryColor,
                                    boxShadow: `0 12px 26px -12px ${hexToRgba(primaryColor, 0.35)}`,
                                  }
                                : undefined
                            }
                          >
                            <div className="space-y-3">
                              <div className="flex items-center justify-between gap-2">
                                <span className={`text-sm font-bold truncate ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                                  {plan.name}
                                </span>
                                {plan.recommended && (
                                  <span
                                    className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full shrink-0"
                                    style={{
                                      backgroundColor: hexToRgba(primaryColor, 0.14),
                                      color: primaryColor,
                                    }}
                                  >
                                    {t('Recommended')}
                                  </span>
                                )}
                              </div>

                              <div className="flex items-baseline gap-1">
                                <span
                                  className="text-2xl sm:text-3xl font-black"
                                  style={{ color: isSelected ? primaryColor : headingColor }}
                                >
                                  {isYearly ? plan.yearlyPrice : plan.monthlyPrice}
                                </span>
                                <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                  /{isYearly ? t('year') : t('month')}
                                </span>
                              </div>

                              {/* Single-Line Virtual Feature List */}
                              <div className="space-y-1.5 pt-2.5 border-t border-gray-200/70 dark:border-slate-800">
                                {plan.features.map((feat, fi) => (
                                  <div
                                    key={fi}
                                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium flex items-center gap-2 transition-all duration-300 ${
                                      feat.enabled
                                        ? isDark
                                          ? 'bg-slate-950/80 text-gray-200'
                                          : 'text-gray-700'
                                        : isDark
                                        ? 'bg-slate-950/30 text-gray-600'
                                        : 'bg-gray-50/50 text-gray-400'
                                    }`}
                                    style={
                                      isSelected && feat.enabled
                                        ? { backgroundColor: hexToRgba(primaryColor, isDark ? 0.12 : 0.08) }
                                        : undefined
                                    }
                                  >
                                    {feat.enabled ? (
                                      <Check className="w-3.5 h-3.5 shrink-0" style={{ color: primaryColor }} />
                                    ) : (
                                      <X className="w-3.5 h-3.5 shrink-0 opacity-50" />
                                    )}
                                    <span className="truncate">{feat.text}</span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div
                              ref={idx === 1 ? setTargetRef('1-3') : undefined}
                              className={`mt-3 py-2.5 rounded-xl text-center text-xs font-bold transition-all ${
                                isButtonClicked ? 'scale-95' : ''
                              } ${
                                isSelected
                                  ? 'text-white shadow-sm'
                                  : isDark
                                  ? 'bg-slate-800 text-gray-300'
                                  : 'bg-gray-100 text-gray-700'
                              }`}
                              style={isSelected ? { backgroundColor: primaryColor } : undefined}
                            >
                              {t('Choose Plan')}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* STEP 3: Create Store (Single Part: Store Details on Top + Theme Name Selector Below, No Images, Sequential Typewriter) */}
              {safeStep === 2 && (
                <div
                  className={`h-full rounded-2xl border p-4 sm:p-6 flex flex-col justify-between gap-4 animate-in fade-in duration-300 ${
                    isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-200'
                  }`}
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between pb-2 border-b border-gray-200/70 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <Store className="w-4 h-4" style={{ color: primaryColor }} />
                        <span className={`text-sm font-bold ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                          {t('Create New Store')}
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold" style={{ color: primaryColor }}>
                        {t('Store Details & Theme')}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <div className={`text-[11px] font-semibold mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          {t('Store Name')} <span className="text-red-500">*</span>
                        </div>
                        <div
                          ref={setTargetRef('2-0')}
                          className={`px-3 py-2 rounded-xl border text-xs font-medium ${
                            isDark ? 'bg-slate-950 border-slate-700 text-gray-100' : 'bg-gray-50 border-gray-200 text-gray-900'
                          }`}
                          style={subPhase === 0 ? { borderColor: primaryColor } : undefined}
                        >
                          <TypewriterText
                            text="Urban Gadgets"
                            active={subPhase >= 0}
                            forceComplete={subPhase > 0}
                            placeholder={t('Enter store name')}
                            speedMs={28}
                            isPlaying={isPlaying}
                            caretColor={primaryColor}
                          />
                        </div>
                      </div>

                      <div>
                        <div className={`text-[11px] font-semibold mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          {t('Store Slug')}
                        </div>
                        <div
                          className={`px-3 py-2 rounded-xl border text-xs ${
                            isDark ? 'bg-slate-950/70 border-slate-800 text-gray-300' : 'bg-gray-100 border-gray-200 text-gray-600'
                          }`}
                        >
                          <TypewriterText
                            text="urban-gadgets"
                            active={subPhase >= 0}
                            forceComplete={subPhase > 0}
                            placeholder="store-slug"
                            speedMs={24}
                            startDelayMs={420}
                            isPlaying={isPlaying}
                            caretColor={primaryColor}
                          />
                        </div>
                      </div>

                      <div>
                        <div className={`text-[11px] font-semibold mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          {t('Store Email')} <span className="text-red-500">*</span>
                        </div>
                        <div
                          ref={setTargetRef('2-1')}
                          className={`px-3 py-2 rounded-xl border text-xs ${
                            isDark ? 'bg-slate-950 border-slate-700 text-gray-100' : 'bg-gray-50 border-gray-200 text-gray-900'
                          }`}
                          style={subPhase === 1 ? { borderColor: primaryColor } : undefined}
                        >
                          <TypewriterText
                            text="hello@urbangadgets.com"
                            active={subPhase >= 1}
                            forceComplete={subPhase > 1}
                            placeholder="store@example.com"
                            speedMs={20}
                            isPlaying={isPlaying}
                            caretColor={primaryColor}
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className={`text-[11px] font-semibold mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                        {t('Store Description')}
                      </div>
                      <div
                        className={`px-3 py-2.5 rounded-xl border text-xs ${
                          isDark ? 'bg-slate-950 border-slate-700 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-800'
                        }`}
                      >
                        <TypewriterText
                          text="Mobile-first electronics & smart gadget store."
                          active={subPhase >= 1}
                          forceComplete={subPhase > 1}
                          placeholder={t('Describe what your store sells')}
                          speedMs={14}
                          startDelayMs={480}
                          isPlaying={isPlaying}
                          caretColor={primaryColor}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div
                        className={`px-3 py-2 rounded-xl border flex items-center justify-between gap-2 ${
                          isDark ? 'bg-slate-950 border-slate-800' : 'bg-gray-50 border-gray-200'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className={`text-[11px] font-bold truncate ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
                            {t('Custom Subdomain')}
                          </div>
                          <div className={`text-[10px] truncate ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                            subdomain.yourdomain.com
                          </div>
                        </div>
                        <span
                          className="w-8 h-4 rounded-full flex items-center justify-end px-0.5 shrink-0"
                          style={{ backgroundColor: primaryColor }}
                        >
                          <span className="w-3 h-3 rounded-full bg-white shadow-xs" />
                        </span>
                      </div>
                      <div
                        className={`px-3 py-2 rounded-xl border flex items-center justify-between gap-2 ${
                          isDark ? 'bg-slate-950 border-slate-800' : 'bg-gray-50 border-gray-200'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className={`text-[11px] font-bold truncate ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
                            {t('Enable PWA')}
                          </div>
                          <div className={`text-[10px] truncate ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                            {t('Standalone mobile storefront app')}
                          </div>
                        </div>
                        <span
                          className="w-8 h-4 rounded-full flex items-center justify-end px-0.5 shrink-0"
                          style={{ backgroundColor: primaryColor }}
                        >
                          <span className="w-3 h-3 rounded-full bg-white shadow-xs" />
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-gray-200/70 dark:border-slate-800 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs font-bold ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
                        {t('Select Store Theme')}
                      </span>
                      <span className="text-[11px] font-semibold" style={{ color: primaryColor }}>
                        {t('Selected')}: {selectedTheme?.name}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {previewThemes.map((th, i) => {
                        const isSelected = i === activeThemeIdx;
                        return (
                          <div
                            key={th.id}
                            ref={i === 0 ? setTargetRef('2-2') : undefined}
                            className={`px-3 py-3 rounded-xl border-2 flex items-center justify-between gap-2 transition-all duration-300 ${
                              isSelected
                                ? isDark
                                  ? 'bg-slate-950 shadow-md'
                                  : 'bg-emerald-50/40 shadow-md'
                                : isDark
                                ? 'bg-slate-950/60 border-slate-800'
                                : 'bg-gray-50 border-gray-200'
                            }`}
                            style={isSelected ? { borderColor: primaryColor } : undefined}
                          >
                            <span className={`text-xs font-bold truncate ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                              {th.name}
                            </span>
                            <span
                              className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                              style={{
                                backgroundColor: isSelected
                                  ? primaryColor
                                  : isDark
                                  ? '#1e293b'
                                  : '#e2e8f0',
                                color: isSelected ? '#ffffff' : 'transparent',
                              }}
                            >
                              <Check className="w-3 h-3" />
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    <span
                      ref={setTargetRef('2-3')}
                      className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-white text-xs font-bold shadow-sm transition-transform ${
                        subPhase === 3 ? 'scale-95' : ''
                      }`}
                      style={{ backgroundColor: primaryColor }}
                    >
                      <span>{t('Create Store')}</span>
                    </span>
                  </div>
                </div>
              )}

              {/* STEP 4: Create Product (Direct Create Product Screen, No Index, No Live Card Preview, Sequential Typewriter) */}
              {safeStep === 3 && (
                <div
                  className={`h-full rounded-2xl border p-4 sm:p-6 flex flex-col justify-between gap-4 animate-in fade-in duration-300 ${
                    isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-200'
                  }`}
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between pb-2 border-b border-gray-200/70 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4" style={{ color: primaryColor }} />
                        <span className={`text-sm font-bold ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                          {t('Create Product')}
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold" style={{ color: primaryColor }}>
                        {t('Catalog & Inventory')}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <div className={`text-[11px] font-semibold mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          {t('Product Name')} <span className="text-red-500">*</span>
                        </div>
                        <div
                          ref={setTargetRef('3-0')}
                          className={`px-3 py-2.5 rounded-xl border text-xs font-medium ${
                            isDark ? 'bg-slate-950 border-slate-700 text-gray-100' : 'bg-gray-50 border-gray-200 text-gray-900'
                          }`}
                          style={subPhase === 0 ? { borderColor: primaryColor } : undefined}
                        >
                          <TypewriterText
                            text="Wireless Studio Headphones"
                            active={subPhase >= 0}
                            forceComplete={subPhase > 0}
                            placeholder={t('Enter product name')}
                            speedMs={22}
                            isPlaying={isPlaying}
                            caretColor={primaryColor}
                          />
                        </div>
                      </div>

                      <div>
                        <div className={`text-[11px] font-semibold mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          {t('SKU')} <span className="text-red-500">*</span>
                        </div>
                        <div
                          className={`px-3 py-2.5 rounded-xl border text-xs font-medium ${
                            isDark ? 'bg-slate-950 border-slate-700 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-800'
                          }`}
                        >
                          <TypewriterText
                            text="WSH-001"
                            active={subPhase >= 0}
                            forceComplete={subPhase > 0}
                            placeholder="SKU-001"
                            speedMs={30}
                            startDelayMs={620}
                            isPlaying={isPlaying}
                            caretColor={primaryColor}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <div className={`text-[11px] font-semibold mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          {t('Category')} <span className="text-red-500">*</span>
                        </div>
                        <div
                          ref={setTargetRef('3-1')}
                          className={`px-3 py-2.5 rounded-xl border text-xs flex items-center gap-2 ${
                            isDark ? 'bg-slate-950 border-slate-700 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-800'
                          }`}
                          style={subPhase === 1 ? { borderColor: primaryColor } : undefined}
                        >
                          <Tag className="w-3.5 h-3.5 shrink-0 opacity-60" />
                          <TypewriterText
                            text="Audio & Tech"
                            active={subPhase >= 1}
                            forceComplete={subPhase > 1}
                            placeholder={t('Select category')}
                            speedMs={24}
                            isPlaying={isPlaying}
                            caretColor={primaryColor}
                          />
                        </div>
                      </div>

                      <div className="sm:col-span-2">
                        <div className={`text-[11px] font-semibold mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          {t('Product Description')}
                        </div>
                        <div
                          className={`px-3 py-2.5 rounded-xl border text-xs ${
                            isDark ? 'bg-slate-950 border-slate-700 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-800'
                          }`}
                        >
                          <TypewriterText
                            text="Noise-canceling wireless headphones with 40h battery."
                            active={subPhase >= 1}
                            forceComplete={subPhase > 1}
                            placeholder={t('Enter product details')}
                            speedMs={14}
                            startDelayMs={340}
                            isPlaying={isPlaying}
                            caretColor={primaryColor}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <div className={`text-[11px] font-semibold mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          {t('Regular Price')} ($) *
                        </div>
                        <div
                          className={`px-3 py-2.5 rounded-xl border text-xs font-medium ${
                            isDark ? 'bg-slate-950 border-slate-700 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-800'
                          }`}
                        >
                          <TypewriterText
                            text="149.00"
                            active={subPhase >= 2}
                            forceComplete={subPhase > 2}
                            placeholder="0.00"
                            speedMs={28}
                            isPlaying={isPlaying}
                            caretColor={primaryColor}
                          />
                        </div>
                      </div>

                      <div>
                        <div className={`text-[11px] font-semibold mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          {t('Sale Price')} ($) *
                        </div>
                        <div
                          ref={setTargetRef('3-2')}
                          className={`px-3 py-2.5 rounded-xl border text-xs font-bold ${
                            isDark ? 'bg-slate-950 border-slate-700 text-gray-100' : 'bg-gray-50 border-gray-200 text-gray-900'
                          }`}
                          style={subPhase === 2 ? { borderColor: primaryColor } : undefined}
                        >
                          <TypewriterText
                            text="129.00"
                            active={subPhase >= 2}
                            forceComplete={subPhase > 2}
                            placeholder="0.00"
                            speedMs={28}
                            startDelayMs={220}
                            isPlaying={isPlaying}
                            caretColor={primaryColor}
                          />
                        </div>
                      </div>

                      <div>
                        <div className={`text-[11px] font-semibold mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          {t('Stock Quantity')} *
                        </div>
                        <div
                          className={`px-3 py-2.5 rounded-xl border text-xs font-medium ${
                            isDark ? 'bg-slate-950 border-slate-700 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-800'
                          }`}
                        >
                          <TypewriterText
                            text="45"
                            active={subPhase >= 2}
                            forceComplete={subPhase > 2}
                            placeholder="0"
                            speedMs={35}
                            startDelayMs={440}
                            isPlaying={isPlaying}
                            caretColor={primaryColor}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <div className={`text-[11px] font-semibold mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          {t('Tax')}
                        </div>
                        <div
                          className={`px-3 py-2 rounded-xl border text-xs ${
                            isDark ? 'bg-slate-950 border-slate-700 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-800'
                          }`}
                        >
                          VAT (5%)
                        </div>
                      </div>
                      <div
                        className={`px-3 py-2 rounded-xl border flex items-center justify-between gap-2 ${
                          isDark ? 'bg-slate-950 border-slate-800' : 'bg-gray-50 border-gray-200'
                        }`}
                      >
                        <span className={`text-xs font-semibold ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
                          {t('Active')}
                        </span>
                        <span
                          className="w-8 h-4 rounded-full flex items-center justify-end px-0.5 shrink-0"
                          style={{ backgroundColor: primaryColor }}
                        >
                          <span className="w-3 h-3 rounded-full bg-white shadow-xs" />
                        </span>
                      </div>
                      <div
                        className={`px-3 py-2 rounded-xl border flex items-center justify-between gap-2 ${
                          isDark ? 'bg-slate-950 border-slate-800' : 'bg-gray-50 border-gray-200'
                        }`}
                      >
                        <span className={`text-xs font-semibold ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
                          {t('Downloadable')}
                        </span>
                        <span
                          className="w-8 h-4 rounded-full flex items-center justify-start px-0.5 shrink-0"
                          style={{ backgroundColor: isDark ? '#334155' : '#cbd5e1' }}
                        >
                          <span className="w-3 h-3 rounded-full bg-white shadow-xs" />
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gray-200/70 dark:border-slate-800">
                    <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                      {t('Product will appear immediately in your storefront catalog')}
                    </span>
                    <span
                      ref={setTargetRef('3-3')}
                      className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-white text-xs font-bold shadow-sm transition-transform ${
                        subPhase === 3 ? 'scale-95' : ''
                      }`}
                      style={{ backgroundColor: primaryColor }}
                    >
                      <span>{t('Create Product')}</span>
                    </span>
                  </div>
                </div>
              )}

              {/* STEP 5: Settings (Company User-Side Settings: System, Brand, Currency, Email Notification, Payment, Twilio) */}
              {safeStep === 4 && (
                <div className="h-full flex flex-col justify-between gap-4 animate-in fade-in duration-300">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className={`text-sm font-bold ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                        {t('Settings')}
                      </div>
                      <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                        {t('Manage your company system, brand, currency, payment, and notification settings')}
                      </div>
                    </div>
                    <span
                      ref={setTargetRef('4-3')}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-xs font-bold shadow-sm whitespace-nowrap shrink-0 transition-transform ${
                        subPhase === 3 ? 'scale-95' : ''
                      }`}
                      style={{ backgroundColor: primaryColor }}
                    >
                      <span>{t('Save Changes')}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1">
                    {/* Card 1: System Settings */}
                    <div
                      ref={setTargetRef('4-0')}
                      className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-3 ${
                        isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 pb-2 border-b border-gray-200/70 dark:border-slate-800">
                        <span
                          className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                          style={{ backgroundColor: hexToRgba(primaryColor, 0.14), color: primaryColor }}
                        >
                          <Globe className="w-4 h-4" />
                        </span>
                        <div>
                          <div className={`text-xs font-bold ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                            {t('System Settings')}
                          </div>
                          <div className={`text-[11px] ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                            {t('Regional & format defaults')}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2.5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className={`text-[10px] font-semibold mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                            {t('Default Language')}
                          </div>
                          <div
                            className={`px-3 py-2 rounded-xl border text-xs font-medium ${
                              isDark ? 'bg-slate-950 border-slate-700 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-800'
                            }`}
                          >
                            English (en)
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <div className={`text-[10px] font-semibold mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                              {t('Date Format')}
                            </div>
                            <div
                              className={`px-2.5 py-2 rounded-xl border text-xs font-medium truncate ${
                                isDark ? 'bg-slate-950 border-slate-700 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-800'
                              }`}
                            >
                              MM/DD/YYYY
                            </div>
                          </div>
                          <div>
                            <div className={`text-[10px] font-semibold mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                              {t('Time Format')}
                            </div>
                            <div
                              className={`px-2.5 py-2 rounded-xl border text-xs font-medium truncate ${
                                isDark ? 'bg-slate-950 border-slate-700 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-800'
                              }`}
                            >
                              12 Hour
                            </div>
                          </div>
                        </div>
                        <div>
                          <div className={`text-[10px] font-semibold mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                            {t('Default Timezone')}
                          </div>
                          <div
                            className={`px-3 py-2 rounded-xl border text-xs font-medium ${
                              isDark ? 'bg-slate-950 border-slate-700 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-800'
                            }`}
                          >
                            UTC (GMT+0)
                          </div>
                        </div>
                        <div>
                          <div className={`text-[10px] font-semibold mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                            {t('Calendar Start Day')}
                          </div>
                          <div
                            className={`px-3 py-2 rounded-xl border text-xs font-medium ${
                              isDark ? 'bg-slate-950 border-slate-700 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-800'
                            }`}
                          >
                            Sunday
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Card 2: Brand & Currency Settings */}
                    <div
                      className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-3 ${
                        isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 pb-2 border-b border-gray-200/70 dark:border-slate-800">
                        <span
                          className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                          style={{ backgroundColor: hexToRgba(primaryColor, 0.14), color: primaryColor }}
                        >
                          <Palette className="w-4 h-4" />
                        </span>
                        <div>
                          <div className={`text-xs font-bold ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                            {t('Brand & Currency Settings')}
                          </div>
                          <div className={`text-[11px] ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                            {t('Store branding & currency')}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2.5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className={`text-[10px] font-semibold mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                            {t('Title Text')}
                          </div>
                          <div
                            ref={setTargetRef('4-1')}
                            className={`px-3 py-2 rounded-xl border text-xs font-medium h-9 flex items-center ${
                              isDark ? 'bg-slate-950 border-slate-700 text-gray-100' : 'bg-gray-50 border-gray-200 text-gray-900'
                            }`}
                            style={subPhase === 1 ? { borderColor: primaryColor } : undefined}
                          >
                            <TypewriterText
                              text="Urban Gadgets"
                              active={subPhase >= 1}
                              forceComplete={subPhase > 1}
                              placeholder="WhatsStore"
                              speedMs={28}
                              isPlaying={isPlaying}
                              caretColor={primaryColor}
                            />
                          </div>
                        </div>

                        <div>
                          <div className={`text-[10px] font-semibold mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                            {t('Footer Text')}
                          </div>
                          <div
                            className={`px-3 py-2 rounded-xl border text-xs font-medium h-9 flex items-center ${
                              isDark ? 'bg-slate-950 border-slate-700 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-800'
                            }`}
                          >
                            <TypewriterText
                              text="© 2026 Urban Gadgets"
                              active={subPhase >= 1}
                              forceComplete={subPhase > 1}
                              placeholder="© 2026 Store"
                              speedMs={22}
                              startDelayMs={420}
                              isPlaying={isPlaying}
                              caretColor={primaryColor}
                            />
                          </div>
                        </div>

                        <div>
                          <div className={`text-[10px] font-semibold mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                            {t('Default Currency')}
                          </div>
                          <div
                            className={`px-3 py-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 ${
                              isDark ? 'bg-slate-950 border-slate-700 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-800'
                            }`}
                          >
                            <DollarSign className="w-3.5 h-3.5 opacity-60" />
                            <span>USD ($) · US Dollar</span>
                          </div>
                        </div>

                        <div>
                          <div className={`text-[10px] font-semibold mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                            {t('Theme Appearance')}
                          </div>
                          <div
                            className={`px-3 py-2 rounded-xl border text-xs font-medium ${
                              isDark ? 'bg-slate-950 border-slate-700 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-800'
                            }`}
                          >
                            {isDark ? t('Dark Mode') : t('Light Mode')}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Card 3: Payment Settings (With Payment Gateway Icons) */}
                    <div
                      className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-3 ${
                        isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 pb-2 border-b border-gray-200/70 dark:border-slate-800">
                        <span
                          className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                          style={{ backgroundColor: hexToRgba(primaryColor, 0.14), color: primaryColor }}
                        >
                          <CreditCard className="w-4 h-4" />
                        </span>
                        <div>
                          <div className={`text-xs font-bold ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                            {t('Payment Settings')}
                          </div>
                          <div className={`text-[11px] ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                            {t('Enable checkout gateways')}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2.5 flex-1 flex flex-col justify-between">
                        <div
                          className={`px-3 py-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                            isDark ? 'bg-slate-950 border-slate-800' : 'bg-gray-50 border-gray-200'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-7 h-7 rounded-lg bg-[#635BFF]/15 flex items-center justify-center shrink-0">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                <path
                                  d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.591-7.305z"
                                  fill="#635BFF"
                                />
                              </svg>
                            </span>
                            <span className={`text-xs font-semibold truncate ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
                              {t('Stripe')}
                            </span>
                          </div>
                          <span
                            className="w-8 h-4 rounded-full flex items-center justify-end px-0.5 shrink-0"
                            style={{ backgroundColor: primaryColor }}
                          >
                            <span className="w-3 h-3 rounded-full bg-white shadow-xs" />
                          </span>
                        </div>

                        <div
                          className={`px-3 py-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                            isDark ? 'bg-slate-950 border-slate-800' : 'bg-gray-50 border-gray-200'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-7 h-7 rounded-lg bg-[#0079C1]/15 flex items-center justify-center shrink-0">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                <path
                                  d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944 3.72a.77.77 0 0 1 .757-.65h6.722c2.226 0 3.76.506 4.557 1.506.37.465.588.99.654 1.576.07.62-.007 1.356-.23 2.208l-.013.055v.482l.375.213c.316.167.57.36.768.583.332.376.544.847.63 1.4.088.57.055 1.247-.096 2.012-.175.887-.458 1.658-.843 2.292a4.68 4.68 0 0 1-1.356 1.466c-.526.365-1.15.635-1.856.803-.685.163-1.456.245-2.295.245h-.547a1.15 1.15 0 0 0-1.136.972l-.04.222-.67 4.242-.031.16a.64.64 0 0 1-.632.54z"
                                  fill="#003087"
                                />
                                <path
                                  d="M18.926 8.634c-.022.14-.048.284-.078.431-.995 5.107-4.398 6.87-8.742 6.87H7.893a1.077 1.077 0 0 0-1.064.91l-1.13 7.163a.567.567 0 0 0 .56.655h3.93a.944.944 0 0 0 .933-.797l.038-.2.74-4.69.048-.26a.944.944 0 0 1 .932-.797h.588c3.802 0 6.778-1.544 7.648-6.012.364-1.868.175-3.428-.786-4.523a3.73 3.73 0 0 0-1.404-.75z"
                                  fill="#0079C1"
                                />
                              </svg>
                            </span>
                            <span className={`text-xs font-semibold truncate ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
                              {t('PayPal')}
                            </span>
                          </div>
                          <span
                            className="w-8 h-4 rounded-full flex items-center justify-end px-0.5 shrink-0"
                            style={{ backgroundColor: primaryColor }}
                          >
                            <span className="w-3 h-3 rounded-full bg-white shadow-xs" />
                          </span>
                        </div>

                        <div
                          ref={setTargetRef('4-2')}
                          className={`px-3 py-2.5 rounded-xl border flex items-center justify-between gap-2 transition-colors ${
                            isDark ? 'bg-slate-950 border-slate-800' : 'bg-gray-50 border-gray-200'
                          }`}
                          style={subPhase === 2 ? { borderColor: primaryColor } : undefined}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-7 h-7 rounded-lg bg-[#25D366]/15 flex items-center justify-center shrink-0">
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                <path
                                  d="M12.031 2C6.506 2 2.028 6.477 2.028 12c0 1.763.46 3.485 1.335 5.002L2 22l5.121-1.342A9.96 9.96 0 0 0 12.031 22c5.524 0 10-4.477 10-10s-4.476-10-10-10zm5.819 14.122c-.244.688-1.425 1.314-1.976 1.396-.503.075-1.14.107-1.842-.116-.426-.135-.973-.316-1.676-.62-2.948-1.272-4.872-4.244-5.019-4.44-.147-.196-1.198-1.594-1.198-3.041 0-1.446.757-2.157 1.026-2.451.269-.294.587-.368.782-.368.196 0 .391.002.563.01.18.009.422-.068.66.505.245.588.831 2.034.905 2.181.073.147.122.318.024.514-.098.196-.147.319-.294.49-.147.171-.309.383-.441.514-.147.147-.3.306-.129.6.171.294.76 1.254 1.632 2.031 1.121.999 2.067 1.309 2.361 1.456.294.147.465.123.636-.073.171-.196.733-.857.929-1.151.196-.294.391-.245.66-.147.269.098 1.711.808 2.005.955.294.147.49.22.563.343.074.122.074.71-.171 1.398z"
                                  fill="#25D366"
                                />
                              </svg>
                            </span>
                            <span className={`text-xs font-semibold truncate ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
                              {t('WhatsApp')}
                            </span>
                          </div>
                          <span
                            className="w-8 h-4 rounded-full flex items-center px-0.5 transition-all shrink-0"
                            style={{
                              backgroundColor: subPhase >= 2 ? primaryColor : isDark ? '#334155' : '#cbd5e1',
                              justifyContent: subPhase >= 2 ? 'flex-end' : 'flex-start',
                            }}
                          >
                            <span className="w-3 h-3 rounded-full bg-white shadow-xs" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 6: Publish & Go Live (Copy Link Only, No Visit Store, No Live Storefront Orders) */}
              {safeStep === 5 && (
                <div className="h-full flex flex-col justify-between gap-4 animate-in fade-in duration-300">
                  {/* Top Published URL & Copy Link Card */}
                  <div
                    ref={setTargetRef('5-0')}
                    className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${
                      isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-500">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          {t('Published & Live')}
                        </span>
                        <span className={`text-sm font-bold ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                          Urban Gadgets
                        </span>
                      </div>
                    </div>

                    <div
                      className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
                        isDark ? 'bg-slate-950 border-slate-800' : 'bg-gray-50 border-gray-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Link2 className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
                        <span className={`text-xs sm:text-sm font-mono truncate ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
                          {demoStoreUrl}
                        </span>
                      </div>

                      <span
                        ref={setTargetRef('5-1')}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-xs font-bold shadow-sm shrink-0 transition-transform ${
                          subPhase === 1 ? 'scale-95' : ''
                        }`}
                        style={{ backgroundColor: primaryColor }}
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{subPhase >= 1 ? t('Copied') : t('Copy Link')}</span>
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      {[t('SSL Security Active'), t('PWA Storefront Ready'), t('WhatsApp Checkout Enabled')].map((badge, bi) => (
                        <span
                          key={bi}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium ${
                            isDark ? 'bg-slate-950 text-gray-300 border border-slate-800' : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                          <span>{badge}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Bottom: Share & Launch Confirmation Cards (Fills Fixed Height, No Blank Space) */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1">
                    <div
                      ref={setTargetRef('5-2')}
                      className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-3 ${
                        isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-200'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                            style={{ backgroundColor: hexToRgba(primaryColor, 0.14), color: primaryColor }}
                          >
                            <Share2 className="w-4 h-4" />
                          </div>
                          <div className={`text-sm font-bold ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                            {t('Share on WhatsApp & Social')}
                          </div>
                        </div>
                        <div className={`text-xs leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                          {t('Paste your copied store link anywhere to start receiving orders immediately.')}
                        </div>
                        <div className="space-y-1.5 pt-1">
                          {[t('WhatsApp Status & Broadcast'), t('Instagram & Bio Link'), t('Facebook Catalog Share')].map((ch, ci) => (
                            <div
                              key={ci}
                              className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-medium flex items-center gap-2 ${
                                isDark ? 'bg-slate-950 border-slate-800 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-700'
                              }`}
                            >
                              <Check className="w-3 h-3 shrink-0" style={{ color: primaryColor }} />
                              <span>{ch}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div
                      className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-3 ${
                        isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-200'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                            style={{ backgroundColor: hexToRgba(primaryColor, 0.14), color: primaryColor }}
                          >
                            <QrCode className="w-4 h-4" />
                          </div>
                          <div className={`text-sm font-bold ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                            {t('Instant Store QR Code')}
                          </div>
                        </div>
                        <div className={`text-xs leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                          {t('Customers scan your store QR code to browse and order in seconds.')}
                        </div>
                      </div>

                      <div
                        className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 ${
                          isDark ? 'bg-slate-950 border-slate-800' : 'bg-gray-50 border-gray-200'
                        }`}
                      >
                        <div className="p-2 rounded-xl bg-white border border-gray-200 shadow-xs">
                          <svg width="72" height="72" viewBox="0 0 36 36" fill="none" aria-hidden="true">
                            <rect width="36" height="36" fill="#ffffff" />
                            <rect x="2" y="2" width="10" height="10" stroke="#0f172a" strokeWidth="2" />
                            <rect x="5" y="5" width="4" height="4" fill="#0f172a" />
                            <rect x="24" y="2" width="10" height="10" stroke="#0f172a" strokeWidth="2" />
                            <rect x="27" y="5" width="4" height="4" fill="#0f172a" />
                            <rect x="2" y="24" width="10" height="10" stroke="#0f172a" strokeWidth="2" />
                            <rect x="5" y="27" width="4" height="4" fill="#0f172a" />
                            <rect x="15" y="3" width="3" height="3" fill="#0f172a" />
                            <rect x="19" y="6" width="3" height="3" fill="#0f172a" />
                            <rect x="15" y="10" width="3" height="3" fill="#0f172a" />
                            <rect x="3" y="15" width="3" height="3" fill="#0f172a" />
                            <rect x="9" y="15" width="6" height="3" fill="#0f172a" />
                            <rect x="18" y="15" width="4" height="4" fill="#0f172a" />
                            <rect x="25" y="15" width="3" height="3" fill="#0f172a" />
                            <rect x="30" y="15" width="4" height="3" fill="#0f172a" />
                            <rect x="15" y="21" width="3" height="5" fill="#0f172a" />
                            <rect x="21" y="22" width="4" height="3" fill="#0f172a" />
                            <rect x="28" y="21" width="6" height="3" fill="#0f172a" />
                            <rect x="15" y="29" width="5" height="5" fill="#0f172a" />
                            <rect x="23" y="28" width="4" height="4" fill="#0f172a" />
                            <rect x="29" y="29" width="5" height="5" fill="#0f172a" />
                          </svg>
                        </div>
                        <span className={`text-[11px] font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                          {t('Scan to open storefront')}
                        </span>
                      </div>
                    </div>

                    <div
                      ref={setTargetRef('5-3')}
                      className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-3 ${
                        isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-200'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                            style={{ backgroundColor: hexToRgba(primaryColor, 0.14), color: primaryColor }}
                          >
                            <ExternalLink className="w-4 h-4" />
                          </div>
                          <div className={`text-sm font-bold ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                            {t('Visit Storefront')}
                          </div>
                        </div>
                        <div className={`text-xs leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                          {t('Open your published store in any browser to browse products and test WhatsApp checkout.')}
                        </div>
                        <div
                          className={`px-3 py-2 rounded-lg border text-[11px] font-mono truncate ${
                            isDark ? 'bg-slate-950 border-slate-800 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-700'
                          }`}
                        >
                          {demoStoreUrl}
                        </div>
                      </div>
                      <div
                        className="w-full py-2 rounded-xl text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
                        style={{ backgroundColor: primaryColor }}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>{t('Visit Store')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
