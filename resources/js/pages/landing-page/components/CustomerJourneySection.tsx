import React, { useCallback, useEffect, useRef, useState } from 'react';
import { usePage } from '@inertiajs/react';
import {
  ArrowRight,
  BellRing,
  Check,
  CheckCheck,
  CheckCircle2,
  CreditCard,
  Download,
  Globe,
  Headphones,
  Keyboard,
  Lock,
  LogIn,
  MessageCircle,
  MousePointerClick,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Usb,
  UserCheck,
  Watch,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useScrollAnimation } from '../../../hooks/useScrollAnimation';
import { getCookie, isDemoMode } from '@/utils/helpers';

interface CustomerJourneySectionProps {
  settings: any;
  sectionData?: {
    badge_text?: string;
    title?: string;
    subtitle?: string;
    store_name?: string;
    store_url?: string;
  };
  brandColor?: string;
}

type PaymentMethodType = 'whatsapp' | 'stripe' | 'paypal';

const BASE_JOURNEY_STEPS = [
  { title: 'Browse & Add to Cart', icon: 'shopping-bag' },
  { title: 'Login / Register', icon: 'log-in' },
  { title: 'Cart Drawer', icon: 'shopping-cart' },
  { title: 'Checkout Info', icon: 'user-check' },
  { title: 'Payment Method', icon: 'credit-card' },
  { title: 'Order Received', icon: 'message-circle' },
];

export default function CustomerJourneySection({
  settings,
  sectionData,
  brandColor = '#10b77f',
}: CustomerJourneySectionProps) {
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
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number } | null>(null);
  const [isRtl, setIsRtl] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethodType | null>(null);
  const [showPaymentHint, setShowPaymentHint] = useState(true);
  const [ownerTypedCount, setOwnerTypedCount] = useState(0);
  const [ownerSendClicked, setOwnerSendClicked] = useState(false);

  const JOURNEY_STEPS = BASE_JOURNEY_STEPS.map((step, idx) =>
    idx === 5
      ? {
          title: selectedPaymentMethod === 'whatsapp' ? 'Order Received' : 'Order Confirmed',
          icon: selectedPaymentMethod === 'whatsapp' ? 'message-circle' : 'check-circle',
        }
      : step
  );

  const browserScreenRef = useRef<HTMLDivElement | null>(null);
  const targetRefs = useRef<Record<string, HTMLElement | null>>({});
  const setTargetRef = useCallback(
    (key: string) => (el: HTMLElement | null) => {
      targetRefs.current[key] = el;
    },
    []
  );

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

  const totalSteps = JOURNEY_STEPS.length;
  const isFinished = activeStep >= totalSteps - 1 && subPhase >= 3;
  const hasStartedRef = useRef(false);
  const isFinishedRef = useRef(false);
  const wasInViewRef = useRef(false);
  hasStartedRef.current = hasStarted;
  isFinishedRef.current = isFinished;

  // Start on scroll into view (and restart if finished and user scrolls back into section)
  useEffect(() => {
    const sectionEl = ref.current;
    if (!sectionEl || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          if (!hasStartedRef.current || (!wasInViewRef.current && isFinishedRef.current)) {
            setSelectedPaymentMethod(null);
            setShowPaymentHint(true);
            setActiveStep(0);
            setSubPhase(0);
            setHasStarted(true);
            setIsPlaying(true);
          }
          wasInViewRef.current = true;
        } else {
          wasInViewRef.current = false;
        }
      },
      { threshold: 0.15, rootMargin: '0px' }
    );

    observer.observe(sectionEl);
    return () => observer.disconnect();
  }, [ref]);

  useEffect(() => {
    if (!hasStarted || !isPlaying) return;
    if (activeStep === 4 && !selectedPaymentMethod) {
      setIsPlaying(false);
      return;
    }
    if (activeStep >= totalSteps - 1 && subPhase >= 3) {
      setIsPlaying(false);
      return;
    }
    const delay =
      activeStep === 5 && selectedPaymentMethod === 'whatsapp' && subPhase === 2
        ? 2600
        : subPhase === 3
        ? 1700
        : 1250;
    const timer = setTimeout(() => {
      if (subPhase < 3) {
        setSubPhase((prev) => prev + 1);
      } else if (activeStep < totalSteps - 1) {
        const nextStep = activeStep + 1;
        if (nextStep === 4) {
          setSelectedPaymentMethod(null);
          setShowPaymentHint(true);
          setIsPlaying(false);
        }
        setActiveStep(nextStep);
        setSubPhase(0);
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [hasStarted, isPlaying, activeStep, subPhase, totalSteps, selectedPaymentMethod]);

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

  const renderGradientTitle = (rawTitle: string | undefined, defaultText: string) => {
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

  const getStepIcon = (iconName?: string) => {
    const map: Record<string, any> = {
      'shopping-bag': ShoppingBag,
      'log-in': LogIn,
      'shopping-cart': ShoppingCart,
      'user-check': UserCheck,
      'credit-card': CreditCard,
      'message-circle': MessageCircle,
      'check-circle': CheckCircle2,
      sparkles: Sparkles,
    };
    return map[iconName || 'sparkles'] || Sparkles;
  };

  const headingColor = isDark ? '#f8fafc' : '#0f172a';
  const subtitleColor = isDark ? '#94a3b8' : '#475569';
  const whatsappGreen = '#25D366';

  const safeStep = activeStep % totalSteps;
  const isWhatsAppStage = safeStep === 5 && selectedPaymentMethod === 'whatsapp';
  const phoneNotified = isWhatsAppStage && subPhase >= 2;
  const ownerReplyText = t('Order #WS-1042 received! Thank you Sarah, we are preparing your order.');

  useEffect(() => {
    if (!isWhatsAppStage || subPhase < 2) {
      setOwnerTypedCount(0);
      setOwnerSendClicked(false);
      return;
    }

    if (subPhase === 2) {
      setOwnerSendClicked(false);
      setOwnerTypedCount(0);
      let interval: ReturnType<typeof setInterval> | null = null;
      const startDelay = setTimeout(() => {
        interval = setInterval(() => {
          setOwnerTypedCount((prev) => {
            if (prev >= ownerReplyText.length) {
              if (interval) clearInterval(interval);
              return prev;
            }
            return prev + 1;
          });
        }, 22);
      }, 800);
      return () => {
        clearTimeout(startDelay);
        if (interval) clearInterval(interval);
      };
    }

    if (subPhase >= 3) {
      setOwnerTypedCount(ownerReplyText.length);
      const sendTimer = setTimeout(() => {
        setOwnerSendClicked(true);
      }, 380);
      return () => clearTimeout(sendTimer);
    }
  }, [isWhatsAppStage, subPhase, ownerReplyText]);

  const customStoreUrl = (sectionData?.store_url || '').trim();
  const storeName = (sectionData?.store_name || '').trim() || 'Urban Gadgets';
  const demoStoreUrl = customStoreUrl || 'store.urbangadgets.com';

  const handleReplay = () => {
    setSelectedPaymentMethod(null);
    setActiveStep(0);
    setSubPhase(0);
    setHasStarted(true);
    setIsPlaying(true);
    setShowPaymentHint(true);
  };

  const handleSelectPaymentMethod = (method: PaymentMethodType) => {
    setSelectedPaymentMethod(method);
    setShowPaymentHint(false);
    setActiveStep(4);
    setSubPhase(1);
    setHasStarted(true);
    setIsPlaying(true);
  };

  const handleTriggerPlaceOrder = () => {
    setShowPaymentHint(false);
    setActiveStep(5);
    setSubPhase(0);
    setHasStarted(true);
    setIsPlaying(true);
  };

  const isClicking =
    (safeStep === 0 && (subPhase === 1 || subPhase === 3)) ||
    (safeStep === 1 && (subPhase === 0 || subPhase === 3)) ||
    (safeStep === 2 && (subPhase === 1 || subPhase === 3)) ||
    (safeStep === 3 && subPhase === 3) ||
    (safeStep === 4 && (subPhase === 1 || subPhase === 3)) ||
    (safeStep === 5 &&
      (selectedPaymentMethod === 'whatsapp' ? subPhase === 1 : subPhase === 2));

  useEffect(() => {
    const updatePointer = () => {
      if (
        (safeStep === 4 && !selectedPaymentMethod) ||
        (safeStep === 5 &&
          (selectedPaymentMethod === 'whatsapp' ? subPhase >= 2 : subPhase >= 3))
      ) {
        setPointerPos(null);
        return;
      }
      const container = browserScreenRef.current;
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
    const timer = setTimeout(updatePointer, 320);
    const lateTimer = setTimeout(updatePointer, 750);
    window.addEventListener('resize', updatePointer);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      clearTimeout(lateTimer);
      window.removeEventListener('resize', updatePointer);
    };
  }, [safeStep, subPhase, isRtl, selectedPaymentMethod]);

  const renderHandPointer = () => {
    if (
      !pointerPos ||
      (safeStep === 4 && !selectedPaymentMethod) ||
      (safeStep === 5 &&
        (selectedPaymentMethod === 'whatsapp' ? subPhase >= 2 : subPhase >= 3))
    )
      return null;
    return (
      <div
        className="pointer-events-none absolute z-30 transition-all duration-500 ease-out"
        style={{
          top: `${pointerPos.y}px`,
          left: `${pointerPos.x}px`,
          transform: `translate(-28%, -12%) scale(${isClicking ? 0.85 : 1})`,
        }}
      >
        {isClicking && (
          <span
            key={`cj-hand-ripple-${safeStep}-${subPhase}`}
            className="absolute -inset-2.5 rounded-full pointer-events-none"
            style={{
              backgroundColor: primaryColor,
              animation: 'cjHandClickRipple 0.6s ease-out 1 forwards',
            }}
          />
        )}
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" className="drop-shadow-lg">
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

  const storefrontProducts = [
    {
      name: 'Wireless Studio Headphones',
      sku: 'WSH-001',
      price: '$129.00',
      original: '$149.00',
      discount: '-13%',
      icon: Headphones,
    },
    {
      name: 'Smart Watch Pro',
      sku: 'SWP-009',
      price: '$199.00',
      original: '$229.00',
      discount: '-13%',
      icon: Watch,
    },
    {
      name: 'USB-C Fast Hub',
      sku: 'UFH-012',
      price: '$49.00',
      original: null,
      discount: null,
      icon: Usb,
    },
    {
      name: 'Mechanical Keycap Set',
      sku: 'MRK-024',
      price: '$79.00',
      original: '$96.00',
      discount: '-18%',
      icon: Keyboard,
    },
  ];

  return (
    <section
      id="customer_journey"
      ref={ref as any}
      className="relative z-10 py-16 md:py-24 overflow-hidden bg-transparent transition-colors"
    >
      <style>{`
        @keyframes cjHandClickRipple {
          0% { transform: scale(0.4); opacity: 0.75; }
          100% { transform: scale(2.1); opacity: 0; }
        }
        @keyframes cjPillFill {
          0% { width: 0%; }
          100% { width: 100%; }
        }
        @keyframes cjPhoneShake {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
          10% { transform: translate3d(-2.5px, -1px, 0) rotate(-1.1deg); }
          20% { transform: translate3d(2.5px, 1px, 0) rotate(1.1deg); }
          30% { transform: translate3d(-2.5px, 0.5px, 0) rotate(-1deg); }
          40% { transform: translate3d(2.5px, -0.5px, 0) rotate(1deg); }
          50% { transform: translate3d(-2px, 0.5px, 0) rotate(-0.8deg); }
          60% { transform: translate3d(2px, -0.5px, 0) rotate(0.8deg); }
          75% { transform: translate3d(-1.5px, 0, 0) rotate(-0.5deg); }
          88% { transform: translate3d(1px, 0, 0) rotate(0.3deg); }
        }
        @keyframes cjSignalPulse {
          0% { opacity: 0; transform: scale(0.7); }
          30% { opacity: 1; transform: scale(1); }
          70% { opacity: 0.9; transform: scale(1.08); }
          100% { opacity: 0; transform: scale(1.18); }
        }
        @keyframes cjNotifPop {
          0% { opacity: 0; transform: scale(0.3) translateY(6px); }
          60% { opacity: 1; transform: scale(1.18) translateY(-2px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        .cj-phone-shake {
          animation: cjPhoneShake 0.75s cubic-bezier(0.36, 0.07, 0.19, 0.97) 1;
        }
        .cj-signal-pulse {
          animation: cjSignalPulse 1.1s ease-out 2 forwards;
        }
        .cj-notif-pop {
          animation: cjNotifPop 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards;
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
              <span>{sectionData?.badge_text || t('Customer Journey')}</span>
            </div>
          )}

          {sectionData?.title !== null && (
            <h2
              className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight"
              style={{ color: headingColor }}
            >
              {renderGradientTitle(sectionData?.title, t('Effortless Store Checkout'))}
            </h2>
          )}

          {sectionData?.subtitle !== null && (
            <p
              className="mt-4 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto"
              style={{ color: subtitleColor }}
            >
              {sectionData?.subtitle ||
                t('Browse products, sign in, and pay seamlessly via Stripe, PayPal, or WhatsApp.')}
            </p>
          )}
        </div>

        {/* Compact Segmented Pill Stepper + Play/Replay Controls */}
        <div
          className={`mt-10 flex flex-col lg:flex-row items-center justify-between gap-3 max-w-6xl mx-auto transition-all duration-700 delay-150 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="flex flex-wrap items-center justify-center gap-2">
            {JOURNEY_STEPS.map((step, idx) => {
              const IconComp = getStepIcon(step.icon);
              const isActive = idx === safeStep;
              const isCompleted = idx < safeStep || (idx === safeStep && isFinished);
              const accent = primaryColor;
              const stepDuration = idx === totalSteps - 1 ? '3.75s' : '5.45s';

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (idx === 4) {
                      setSelectedPaymentMethod(null);
                      setShowPaymentHint(true);
                      setIsPlaying(false);
                    } else if (idx === 5 && !selectedPaymentMethod) {
                      setSelectedPaymentMethod('whatsapp');
                    }
                    setActiveStep(idx);
                    setSubPhase(0);
                    setHasStarted(true);
                  }}
                  className={`relative overflow-hidden inline-flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-semibold transition-all duration-300 cursor-pointer whitespace-nowrap ${
                    isActive
                      ? isDark
                        ? 'bg-slate-900 shadow-md text-white'
                        : 'bg-white shadow-md text-gray-900'
                      : isDark
                      ? 'bg-slate-900/50 border-slate-800 text-gray-400 hover:text-gray-200'
                      : 'bg-white/80 border-gray-200 text-gray-600 hover:text-gray-900'
                  }`}
                  style={isActive ? { borderColor: accent } : undefined}
                >
                  {isActive && (
                    <span
                      key={`cj-pill-fill-${safeStep}`}
                      className="absolute inset-y-0 start-0 opacity-15 pointer-events-none transition-all duration-300"
                      style={
                        isFinished
                          ? { width: '100%', backgroundColor: accent }
                          : {
                              backgroundColor: accent,
                              animation: `cjPillFill ${stepDuration} linear forwards`,
                              animationPlayState: isPlaying ? 'running' : 'paused',
                            }
                      }
                    />
                  )}
                  <span
                    className="relative z-10 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0"
                    style={{
                      backgroundColor: isActive || isCompleted ? accent : hexToRgba(accent, 0.14),
                      color: isActive || isCompleted ? '#ffffff' : accent,
                    }}
                  >
                    {isCompleted ? <Check className="w-3 h-3" /> : <IconComp className="w-3 h-3" />}
                  </span>
                  <span className="relative z-10">{t(step.title)}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (!isPlaying && isFinished) {
                  handleReplay();
                } else {
                  setIsPlaying((prev) => !prev);
                }
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border cursor-pointer transition-colors whitespace-nowrap ${
                isDark
                  ? 'bg-slate-900 border-slate-700 text-gray-200 hover:bg-slate-800'
                  : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5 shrink-0" /> : <Play className="w-3.5 h-3.5 shrink-0" />}
              <span>{isPlaying ? t('Pause') : t('Play')}</span>
            </button>
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border cursor-pointer transition-all hover:shadow-sm whitespace-nowrap"
              style={{
                backgroundColor: hexToRgba(primaryColor, isDark ? 0.15 : 0.08),
                borderColor: hexToRgba(primaryColor, 0.3),
                color: primaryColor,
              }}
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>{t('Replay')}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Variation B Stage: Smooth Browser Width Transition + Slide-In Phone + Delayed Shake */}
        <div
          className={`mt-8 sm:mt-10 max-w-6xl mx-auto transition-all duration-700 delay-300 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          <div className="flex flex-col lg:flex-row items-center justify-center gap-6">
            {/* ADAPTIVE DEVICE MOCKUP: Mobile (<640px) -> Tablet (640-1023px) -> Laptop (1024px+) */}
            <div
              className={`w-full transition-all duration-700 ease-in-out ${
                isWhatsAppStage ? 'lg:w-[66%]' : 'lg:w-[76%] mx-auto'
              }`}
            >
              {/* Browser Frame (Mobile/Tablet Browser Card -> Desktop Laptop) */}
              <div
                className="relative mx-auto w-full rounded-2xl lg:rounded-t-[22px] lg:rounded-b-none p-1.5 sm:p-2.5 lg:p-3 lg:pb-2 bg-[#14171c] border-2 border-slate-700/70 shadow-2xl"
                style={{
                  boxShadow: `0 24px 60px -16px ${hexToRgba(primaryColor, isDark ? 0.34 : 0.22)}`,
                }}
              >
                {/* Laptop Camera Notch (Desktop >= 1024px) */}
                <div className="hidden lg:flex absolute top-0 left-1/2 -translate-x-1/2 w-20 h-3 bg-[#0c0e12] rounded-b-lg z-20 items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-700 ring-1 ring-slate-600" />
                </div>

                {/* Screen Inner */}
                <div
                  ref={browserScreenRef}
                  className={`relative rounded-xl border overflow-hidden transition-all duration-500 ${
                    isDark
                      ? 'bg-slate-950 border-slate-800'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  {renderHandPointer()}

                  {/* Browser / Address Bar */}
                  <div
                    className={`px-3 sm:px-4 py-2 sm:py-2.5 border-b flex items-center justify-between gap-2 ${
                      isDark ? 'bg-slate-900 border-slate-800' : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
                    </div>
                    <div
                      className={`px-2.5 sm:px-3 py-1 rounded-md text-[11px] font-mono flex items-center gap-1.5 truncate min-w-0 flex-1 sm:flex-initial sm:max-w-md mx-auto ${
                        isDark ? 'bg-slate-950 text-gray-300' : 'bg-white text-gray-600 border border-gray-200/80'
                      }`}
                    >
                      <Globe className="w-3 h-3 shrink-0" style={{ color: primaryColor }} />
                      <span className="truncate">{demoStoreUrl}</span>
                    </div>
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0"
                      style={{
                        backgroundColor: hexToRgba(primaryColor, isDark ? 0.2 : 0.12),
                        color: primaryColor,
                      }}
                    >
                      {t('Customer')}
                    </span>
                  </div>

                  {/* Fixed-Height Screen Content (never grows/shrinks across steps) */}
                  <div className="relative h-[460px] flex flex-col overflow-hidden">
                  {/* STOREFRONT BACKGROUND (Visible on Steps 1-5; Login, Cart Drawer & Checkout Modal overlay it!) */}
                  {safeStep <= 4 && (
                    <div
                      className={`p-4 sm:p-5 space-y-3.5 h-full animate-in fade-in duration-300 ${
                        safeStep === 0 ? 'overflow-y-auto' : 'overflow-hidden'
                      }`}
                    >
                      {/* Storefront Header (inside webpage, matching gadgets-store Header.tsx) */}
                      <div
                        className={`-mx-4 sm:-mx-5 -mt-4 sm:-mt-5 px-4 sm:px-5 py-3 border-b flex flex-wrap items-center justify-between gap-2.5 ${
                          isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-gray-100'
                        }`}
                      >
                        <div className="text-sm sm:text-base font-bold text-gray-900 dark:text-gray-100 shrink-0">
                          {storeName}
                        </div>

                        <div className={`hidden md:flex items-center gap-2 flex-1 max-w-xs px-3 py-1.5 rounded-full border text-xs ${
                          isDark ? 'bg-slate-950 border-slate-800 text-gray-400' : 'bg-gray-50 border-gray-200 text-gray-400'
                        }`}>
                          <Search className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{t('Search products...')}</span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            ref={setTargetRef('0-3')}
                            className="px-3 py-1 rounded-full text-white text-[11px] font-semibold shadow-xs whitespace-nowrap"
                            style={{ backgroundColor: primaryColor }}
                          >
                            {safeStep >= 2 || (safeStep === 1 && subPhase >= 3) ? t('Hi, Sarah') : t('Login')}
                          </span>
                          <div
                            className={`relative p-1.5 rounded-full border flex items-center gap-1 ${
                              isDark ? 'bg-slate-950 border-slate-800 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-700'
                            }`}
                          >
                            <ShoppingCart className="w-4 h-4" />
                            <span
                              className="w-4 h-4 rounded-full text-[10px] font-bold text-white flex items-center justify-center"
                              style={{ backgroundColor: (safeStep === 0 && subPhase >= 1) || safeStep >= 1 ? primaryColor : '#94a3b8' }}
                            >
                              {(safeStep === 0 && subPhase >= 1) || safeStep >= 1 ? 1 : 0}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Category Filter Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                        <div className="text-xs font-semibold text-gray-600 dark:text-gray-300">{t('Featured Products')}</div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {[t('All'), t('Audio'), t('Wearables'), t('Accessories')].map((cat, idx) => (
                            <span
                              key={cat}
                              className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                                idx === 0
                                  ? 'text-white'
                                  : isDark
                                  ? 'bg-slate-900 text-gray-400 border border-slate-800'
                                  : 'bg-gray-100 text-gray-600'
                              }`}
                              style={idx === 0 ? { backgroundColor: primaryColor } : undefined}
                            >
                              {cat}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {storefrontProducts.map((prod, idx) => {
                          const isTarget = idx === 0;
                          const isAdded = isTarget && ((safeStep === 0 && subPhase >= 1) || safeStep >= 1);
                          const ProductIcon = prod.icon;
                          return (
                            <div
                              key={prod.sku}
                              ref={isTarget ? setTargetRef('0-0') : undefined}
                              className={`p-3 rounded-xl border transition-all flex flex-col justify-between ${
                                isAdded
                                  ? 'ring-2 shadow-md'
                                  : isDark
                                  ? 'bg-slate-900 border-slate-800'
                                  : 'bg-gray-50/70 border-gray-200'
                              }`}
                              style={isAdded ? { borderColor: primaryColor } : undefined}
                            >
                              <div>
                                <div
                                  className={`h-24 rounded-lg mb-2.5 relative flex items-center justify-center ${
                                    isAdded
                                      ? ''
                                      : isDark
                                      ? 'bg-slate-800/80'
                                      : 'bg-gray-100/90'
                                  }`}
                                  style={isAdded ? { backgroundColor: hexToRgba(primaryColor, isDark ? 0.18 : 0.1) } : undefined}
                                >
                                  <ProductIcon
                                    className="w-8 h-8 transition-colors"
                                    style={{ color: isAdded ? primaryColor : isDark ? '#94a3b8' : '#64748b' }}
                                  />
                                  {prod.discount && (
                                    <span className="absolute top-1.5 end-1.5 text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded-full font-semibold">
                                      {prod.discount}
                                    </span>
                                  )}
                                </div>
                                <div className="space-y-0.5">
                                  <div className="text-xs font-bold text-gray-900 dark:text-gray-100 truncate">
                                    {prod.name}
                                  </div>
                                  <div className="text-[10px] text-gray-500 dark:text-gray-400">
                                    {t('SKU')}: {prod.sku}
                                  </div>
                                </div>
                              </div>

                              <div className="mt-3 space-y-2">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-extrabold" style={{ color: primaryColor }}>
                                    {prod.price}
                                  </span>
                                  {prod.original && (
                                    <span className="text-[10px] text-gray-400 line-through">
                                      {prod.original}
                                    </span>
                                  )}
                                </div>
                                <div
                                  ref={
                                    isTarget
                                      ? (el) => {
                                          targetRefs.current['0-1'] = el;
                                          targetRefs.current['0-2'] = el;
                                        }
                                      : undefined
                                  }
                                  className="w-full py-1.5 px-2.5 rounded-lg text-white text-[11px] font-semibold text-center whitespace-nowrap"
                                  style={{ backgroundColor: primaryColor }}
                                >
                                  {isAdded ? t('Added to Cart ✓') : t('Add to Cart')}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* STEP 2: Login / Register Modal (matches LoginModal.tsx) */}
                  {safeStep === 1 && (
                    <div className="absolute inset-0 z-20 flex items-center justify-center p-3 sm:p-5 bg-black/45 backdrop-blur-[1px] animate-in fade-in duration-300">
                      <div
                        className={`w-full max-w-md max-h-full flex flex-col rounded-2xl border shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 ${
                          isDark ? 'bg-slate-950 border-slate-800' : 'bg-white border-gray-200'
                        }`}
                      >
                        <div className="px-4 py-3 border-b border-gray-200 dark:border-slate-800 flex items-center justify-between shrink-0">
                          <div className="flex items-center gap-2">
                            <div className="p-1.5 rounded-lg" style={{ backgroundColor: hexToRgba(primaryColor, 0.12), color: primaryColor }}>
                              <LogIn className="w-4 h-4" />
                            </div>
                            <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
                              {subPhase === 0 ? t('Register') : t('Login')}
                            </span>
                          </div>
                          <X className="w-4 h-4 text-gray-400" />
                        </div>

                        <div className="p-4 space-y-3 overflow-y-auto">
                          {/* Login / Register Toggle */}
                          <div className={`grid grid-cols-2 gap-1.5 p-1 rounded-xl ${isDark ? 'bg-slate-900' : 'bg-gray-100'}`}>
                            <div
                              ref={setTargetRef('1-0')}
                              className={`py-1.5 rounded-lg text-center text-xs font-semibold transition-all ${
                                subPhase >= 1
                                  ? 'text-white shadow-xs'
                                  : 'text-gray-600 dark:text-gray-400'
                              }`}
                              style={subPhase >= 1 ? { backgroundColor: primaryColor } : undefined}
                            >
                              {t('Login')}
                            </div>
                            <div
                              className={`py-1.5 rounded-lg text-center text-xs font-semibold transition-all ${
                                subPhase === 0
                                  ? 'text-white shadow-xs'
                                  : 'text-gray-600 dark:text-gray-400'
                              }`}
                              style={subPhase === 0 ? { backgroundColor: primaryColor } : undefined}
                            >
                              {t('Register')}
                            </div>
                          </div>

                          {subPhase === 0 ? (
                            <div className="grid grid-cols-2 gap-2.5">
                              <div>
                                <div className="text-[10px] font-medium text-gray-500 dark:text-gray-400 mb-1">
                                  {t('First Name')} <span className="text-red-500">*</span>
                                </div>
                                <div className={`px-2.5 py-1.5 rounded-lg border text-xs ${isDark ? 'bg-slate-900 border-slate-700 text-gray-200' : 'bg-white border-gray-300 text-gray-800'}`}>
                                  Sarah
                                </div>
                              </div>
                              <div>
                                <div className="text-[10px] font-medium text-gray-500 dark:text-gray-400 mb-1">
                                  {t('Last Name')} <span className="text-red-500">*</span>
                                </div>
                                <div className={`px-2.5 py-1.5 rounded-lg border text-xs ${isDark ? 'bg-slate-900 border-slate-700 text-gray-200' : 'bg-white border-gray-300 text-gray-800'}`}>
                                  Johnson
                                </div>
                              </div>
                            </div>
                          ) : null}

                          <div>
                            <div className="text-[10px] font-medium text-gray-500 dark:text-gray-400 mb-1">
                              {t('Email')} <span className="text-red-500">*</span>
                            </div>
                            <div
                              ref={setTargetRef('1-1')}
                              className={`px-2.5 py-1.5 rounded-lg border text-xs truncate ${isDark ? 'bg-slate-900 border-slate-700 text-gray-100' : 'bg-white border-gray-300 text-gray-900'}`}
                            >
                              {subPhase >= 1 ? 'sarah.johnson@example.com' : 'Enter your email'}
                            </div>
                          </div>

                          <div>
                            <div className="text-[10px] font-medium text-gray-500 dark:text-gray-400 mb-1">
                              {t('Password')} <span className="text-red-500">*</span>
                            </div>
                            <div
                              ref={setTargetRef('1-2')}
                              className={`px-2.5 py-1.5 rounded-lg border text-xs ${isDark ? 'bg-slate-900 border-slate-700 text-gray-100' : 'bg-white border-gray-300 text-gray-900'}`}
                            >
                              {subPhase >= 2 ? '••••••••••••' : 'Enter your password'}
                            </div>
                          </div>

                          <div
                            ref={setTargetRef('1-3')}
                            className="w-full py-2 px-4 rounded-lg text-white text-xs font-bold text-center shadow-sm"
                            style={{ backgroundColor: primaryColor }}
                          >
                            {subPhase >= 3 ? t('Signed In ✓') : subPhase === 0 ? t('Register') : t('Login')}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 3: Slide-Over Cart Sheet from Right-to-Left (matches CartDrawer.tsx) */}
                  {safeStep === 2 && (
                    <div className="absolute inset-0 z-10 flex justify-end bg-black/40 backdrop-blur-[1px] animate-in fade-in duration-300">
                      <div
                        className={`w-full sm:w-[350px] h-full overflow-y-auto shadow-2xl border-s flex flex-col justify-between p-4 sm:p-5 animate-in ltr:slide-in-from-right rtl:slide-in-from-left duration-300 ${
                          isDark ? 'bg-slate-950 border-slate-800' : 'bg-white border-gray-200'
                        }`}
                      >
                        <div className="space-y-3.5">
                          <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-slate-800">
                            <div className="flex items-center gap-2">
                              <ShoppingCart className="w-4 h-4" style={{ color: primaryColor }} />
                              <span className="text-sm font-bold text-gray-900 dark:text-gray-100">{t('Shopping Cart')} (1)</span>
                            </div>
                            <X className="w-4 h-4 text-gray-400" />
                          </div>

                          <div className={`p-3 rounded-xl border space-y-2.5 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-gray-50 border-gray-200'}`}>
                            <div className="flex items-center gap-3">
                              <div
                                className="w-12 h-12 rounded-xl shrink-0 flex items-center justify-center"
                                style={{ backgroundColor: hexToRgba(primaryColor, isDark ? 0.18 : 0.1) }}
                              >
                                <Headphones className="w-6 h-6" style={{ color: primaryColor }} />
                              </div>
                              <div className="min-w-0 flex-1 space-y-0.5">
                                <div className="text-xs font-bold text-gray-900 dark:text-gray-100 truncate">
                                  Wireless Studio Headphones
                                </div>
                                <div className="text-[11px] text-gray-500 dark:text-gray-400">
                                  {t('SKU')}: WSH-001 · <span className="font-semibold" style={{ color: primaryColor }}>$129.00</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center justify-end">
                              <div
                                ref={(el) => {
                                  targetRefs.current['2-0'] = el;
                                  targetRefs.current['2-1'] = el;
                                }}
                                className={`inline-flex items-center gap-2.5 rounded-lg p-1 ${isDark ? 'bg-slate-800' : 'bg-white border border-gray-200'}`}
                              >
                                <span className="w-6 h-6 flex items-center justify-center rounded-md bg-gray-400 text-white text-xs font-bold">−</span>
                                <span className="w-5 text-center text-xs font-semibold text-gray-900 dark:text-gray-100">1</span>
                                <span className="w-6 h-6 flex items-center justify-center rounded-md text-white text-xs font-bold" style={{ backgroundColor: primaryColor }}>+</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className={`p-3.5 rounded-2xl border space-y-2 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-gray-50 border-gray-200'}`}>
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-gray-500 dark:text-gray-400">{t('Subtotal')}</span>
                            <span className="font-semibold text-gray-900 dark:text-gray-100">$129.00</span>
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-slate-800">
                            <span className="text-xs font-bold text-gray-900 dark:text-gray-100">{t('Total')}</span>
                            <span className="text-base font-extrabold" style={{ color: primaryColor }}>$129.00</span>
                          </div>
                          <div className="pt-1.5">
                            <div
                              ref={(el) => {
                                targetRefs.current['2-2'] = el;
                                targetRefs.current['2-3'] = el;
                              }}
                              className="w-full py-2.5 px-4 rounded-xl text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md whitespace-nowrap"
                              style={{ backgroundColor: primaryColor }}
                            >
                              <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                              <span>{t('Proceed to Checkout')}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEPS 4 & 5: Centered Checkout Modal Popup (matches Checkout.tsx) */}
                  {(safeStep === 3 || safeStep === 4) && (
                    <div className="absolute inset-0 z-20 flex items-center justify-center p-3 sm:p-5 bg-black/45 backdrop-blur-[1px] animate-in fade-in duration-300">
                      <div
                        className={`w-full max-w-xl max-h-full flex flex-col rounded-2xl border shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 ${
                          isDark ? 'bg-slate-950 border-slate-800' : 'bg-white border-gray-200'
                        }`}
                      >
                        {/* Modal Header (no steps in header) */}
                        <div className="px-4 py-3 border-b border-gray-200 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
                          <div className="flex items-center gap-2">
                            <div className="p-1.5 rounded-lg" style={{ backgroundColor: hexToRgba(primaryColor, 0.12), color: primaryColor }}>
                              <ShoppingBag className="w-4 h-4" />
                            </div>
                            <span className="text-sm font-bold text-gray-900 dark:text-gray-100">{t('Checkout')}</span>
                          </div>
                          <X className="w-4 h-4 text-gray-400" />
                        </div>

                        {/* Modal Body */}
                        <div className="p-4 space-y-2.5 flex-1 overflow-y-auto">
                          {safeStep === 3 ? (
                            <>
                              <div className="text-xs font-semibold text-gray-800 dark:text-gray-200">
                                {t('Customer/Shipping Information')}
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                <div>
                                  <div className="text-[10px] font-medium text-gray-500 dark:text-gray-400 mb-1">
                                    {t('First Name')} <span className="text-red-500">*</span>
                                  </div>
                                  <div ref={setTargetRef('3-0')} className={`px-2.5 py-1.5 rounded-lg border text-xs ${isDark ? 'bg-slate-900 border-slate-700 text-gray-100' : 'bg-white border-gray-300 text-gray-900'}`}>
                                    Sarah
                                  </div>
                                </div>
                                <div>
                                  <div className="text-[10px] font-medium text-gray-500 dark:text-gray-400 mb-1">
                                    {t('Last Name')} <span className="text-red-500">*</span>
                                  </div>
                                  <div className={`px-2.5 py-1.5 rounded-lg border text-xs ${isDark ? 'bg-slate-900 border-slate-700 text-gray-100' : 'bg-white border-gray-300 text-gray-900'}`}>
                                    Johnson
                                  </div>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                <div>
                                  <div className="text-[10px] font-medium text-gray-500 dark:text-gray-400 mb-1">
                                    {t('Email')} <span className="text-red-500">*</span>
                                  </div>
                                  <div ref={setTargetRef('3-1')} className={`px-2.5 py-1.5 rounded-lg border text-xs truncate ${isDark ? 'bg-slate-900 border-slate-700 text-gray-200' : 'bg-white border-gray-300 text-gray-800'}`}>
                                    {subPhase >= 1 ? 'sarah.johnson@example.com' : 'Enter email'}
                                  </div>
                                </div>
                                <div>
                                  <div className="text-[10px] font-medium text-gray-500 dark:text-gray-400 mb-1">
                                    {t('Phone')} <span className="text-red-500">*</span>
                                  </div>
                                  <div ref={setTargetRef('3-2')} className={`px-2.5 py-1.5 rounded-lg border text-xs ${isDark ? 'bg-slate-900 border-slate-700 text-gray-200' : 'bg-white border-gray-300 text-gray-800'}`}>
                                    {subPhase >= 2 ? '+1 555 019 2834' : 'Enter phone number'}
                                  </div>
                                </div>
                              </div>

                              <div>
                                <div className="text-[10px] font-medium text-gray-500 dark:text-gray-400 mb-1">
                                  {t('Address')} <span className="text-red-500">*</span>
                                </div>
                                <div className={`px-2.5 py-1.5 rounded-lg border text-xs truncate ${isDark ? 'bg-slate-900 border-slate-700 text-gray-200' : 'bg-white border-gray-300 text-gray-800'}`}>
                                  {subPhase >= 2 ? '742 Evergreen Terrace, New York, NY 10001' : 'Enter shipping address'}
                                </div>
                              </div>

                              <div className="pt-1 flex justify-end">
                                <span
                                  ref={setTargetRef('3-3')}
                                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-white text-xs font-semibold shadow-sm whitespace-nowrap"
                                  style={{ backgroundColor: primaryColor }}
                                >
                                  <span>{t('Continue')}</span>
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </span>
                              </div>
                            </>
                          ) : (
                            <>
                              {/* Interactive Prompt / Hint Callout */}
                              {(showPaymentHint || !selectedPaymentMethod) && (
                                <div
                                  className={`px-3 py-2 rounded-lg border flex items-center justify-between gap-2 text-[11px] animate-in fade-in duration-300 ${
                                    isDark
                                      ? 'bg-indigo-950/50 border-indigo-700/60 text-indigo-200'
                                      : 'bg-indigo-50 border-indigo-200 text-indigo-700'
                                  }`}
                                >
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <MousePointerClick className="w-3.5 h-3.5 shrink-0 animate-bounce" />
                                    <span className="font-semibold">
                                      {!selectedPaymentMethod
                                        ? t('Select a payment method below to continue the checkout flow:')
                                        : t('Interactive: Click Stripe, PayPal, or WhatsApp to test its live checkout flow!')}
                                    </span>
                                  </div>
                                  {selectedPaymentMethod && (
                                    <button
                                      type="button"
                                      onClick={() => setShowPaymentHint(false)}
                                      className="text-current opacity-60 hover:opacity-100 cursor-pointer shrink-0"
                                      aria-label={t('Dismiss hint')}
                                    >
                                      <X className="w-3 h-3" />
                                    </button>
                                  )}
                                </div>
                              )}

                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                                {(
                                  [
                                    {
                                      id: 'stripe' as PaymentMethodType,
                                      label: 'Stripe',
                                      accent: '#635bff',
                                      icon: (
                                        <span className="w-6 h-6 rounded-md bg-[#635BFF]/15 flex items-center justify-center shrink-0">
                                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                            <path
                                              d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.591-7.305z"
                                              fill="#635BFF"
                                            />
                                          </svg>
                                        </span>
                                      ),
                                    },
                                    {
                                      id: 'paypal' as PaymentMethodType,
                                      label: 'PayPal',
                                      accent: '#0070ba',
                                      icon: (
                                        <span className="w-6 h-6 rounded-md bg-[#0079C1]/15 flex items-center justify-center shrink-0">
                                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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
                                      ),
                                    },
                                    {
                                      id: 'whatsapp' as PaymentMethodType,
                                      label: 'WhatsApp',
                                      accent: whatsappGreen,
                                      icon: (
                                        <span className="w-6 h-6 rounded-md bg-[#25D366]/15 flex items-center justify-center shrink-0">
                                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                            <path
                                              d="M12.031 2C6.506 2 2.028 6.477 2.028 12c0 1.763.46 3.485 1.335 5.002L2 22l5.121-1.342A9.96 9.96 0 0 0 12.031 22c5.524 0 10-4.477 10-10s-4.476-10-10-10zm5.819 14.122c-.244.688-1.425 1.314-1.976 1.396-.503.075-1.14.107-1.842-.116-.426-.135-.973-.316-1.676-.62-2.948-1.272-4.872-4.244-5.019-4.44-.147-.196-1.198-1.594-1.198-3.041 0-1.446.757-2.157 1.026-2.451.269-.294.587-.368.782-.368.196 0 .391.002.563.01.18.009.422-.068.66.505.245.588.831 2.034.905 2.181.073.147.122.318.024.514-.098.196-.147.319-.294.49-.147.171-.309.383-.441.514-.147.147-.3.306-.129.6.171.294.76 1.254 1.632 2.031 1.121.999 2.067 1.309 2.361 1.456.294.147.465.123.636-.073.171-.196.733-.857.929-1.151.196-.294.391-.245.66-.147.269.098 1.711.808 2.005.955.294.147.49.22.563.343.074.122.074.71-.171 1.398z"
                                              fill="#25D366"
                                            />
                                          </svg>
                                        </span>
                                      ),
                                    },
                                  ]
                                ).map((pm) => {
                                  const isSelected = selectedPaymentMethod === pm.id;
                                  return (
                                    <button
                                      key={pm.id}
                                      type="button"
                                      onClick={() => handleSelectPaymentMethod(pm.id)}
                                      ref={
                                        isSelected
                                          ? (el) => {
                                              targetRefs.current['4-0'] = el;
                                              targetRefs.current['4-1'] = el;
                                            }
                                          : undefined
                                      }
                                      className={`p-2.5 rounded-xl border-2 font-semibold transition-all cursor-pointer hover:shadow-sm flex items-center justify-center gap-1.5 ${
                                        isSelected
                                          ? ''
                                          : isDark
                                          ? 'bg-slate-900 border-slate-800 text-gray-300 hover:border-slate-700'
                                          : 'bg-gray-50 border-gray-200 text-gray-700 hover:border-gray-300'
                                      }`}
                                      style={
                                        isSelected
                                          ? {
                                              borderColor: pm.accent,
                                              backgroundColor: hexToRgba(pm.accent, 0.12),
                                              color: pm.accent,
                                            }
                                          : undefined
                                      }
                                    >
                                      {pm.icon}
                                      <span>{pm.label}</span>
                                    </button>
                                  );
                                })}
                              </div>

                              {!selectedPaymentMethod && (
                                <div
                                  className={`p-4 rounded-xl border border-dashed text-center text-xs ${
                                    isDark
                                      ? 'bg-slate-900/60 border-slate-700 text-gray-400'
                                      : 'bg-gray-50 border-gray-300 text-gray-500'
                                  }`}
                                >
                                  {t('Animation paused — click Stripe, PayPal, or WhatsApp above to see its payment flow.')}
                                </div>
                              )}

                              {selectedPaymentMethod === 'whatsapp' && (
                                <div className={`p-3 rounded-xl border ${isDark ? 'bg-emerald-950/30 border-emerald-800/60' : 'bg-green-50 border-green-200'}`}>
                                  <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300 mb-0.5">
                                    {t('WhatsApp Payment')}
                                  </div>
                                  <div className="text-[11px] text-emerald-700/80 dark:text-emerald-300/80 mb-2">
                                    {t('You will be redirected to WhatsApp to complete your payment.')}
                                  </div>
                                  <div className="text-[10px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                                    {t('WhatsApp Number')} <span className="text-red-500">*</span>
                                  </div>
                                  <div ref={setTargetRef('4-2')} className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium ${isDark ? 'bg-slate-900 border-slate-700 text-gray-200' : 'bg-white border-green-300 text-gray-800'}`}>
                                    +1 555 019 2834
                                  </div>
                                </div>
                              )}

                              {selectedPaymentMethod === 'stripe' && (
                                <div className={`p-3 rounded-xl border space-y-2 ${isDark ? 'bg-indigo-950/30 border-indigo-800/60' : 'bg-indigo-50/70 border-indigo-200'}`}>
                                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                                    <div className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
                                      {t('Stripe Card Payment')}
                                    </div>
                                    <span className="inline-flex items-center gap-1 text-[10px] text-indigo-600 dark:text-indigo-300 font-medium shrink-0">
                                      <Lock className="w-3 h-3" /> {t('256-bit SSL')}
                                    </span>
                                  </div>
                                  <div>
                                    <div className="text-[10px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                                      {t('Card Number')} <span className="text-red-500">*</span>
                                    </div>
                                    <div ref={setTargetRef('4-2')} className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono transition-colors ${isDark ? 'bg-slate-900 border-slate-700 text-gray-100' : 'bg-white border-indigo-200 text-gray-900'}`}>
                                      {subPhase >= 2 ? '4242 •••• •••• 4242' : <span className="text-gray-400">•••• •••• •••• ••••</span>}
                                    </div>
                                  </div>
                                  <div className="grid grid-cols-2 gap-2">
                                    <div className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono ${isDark ? 'bg-slate-900 border-slate-700 text-gray-200' : 'bg-white border-indigo-200 text-gray-800'}`}>
                                      {subPhase >= 2 ? '12 / 28' : <span className="text-gray-400">MM / YY</span>}
                                    </div>
                                    <div className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono ${isDark ? 'bg-slate-900 border-slate-700 text-gray-200' : 'bg-white border-indigo-200 text-gray-800'}`}>
                                      {subPhase >= 2 ? 'CVC: 842' : <span className="text-gray-400">CVC</span>}
                                    </div>
                                  </div>
                                </div>
                              )}

                              {selectedPaymentMethod === 'paypal' && (
                                <div className={`p-3 rounded-xl border space-y-2 ${isDark ? 'bg-sky-950/30 border-sky-800/60' : 'bg-sky-50 border-sky-200'}`}>
                                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                                    <div className="text-xs font-bold text-sky-700 dark:text-sky-300">
                                      {t('PayPal Express Checkout')}
                                    </div>
                                    <span className="inline-flex items-center gap-1 text-[10px] text-sky-600 dark:text-sky-300 font-medium shrink-0">
                                      <ShieldCheck className="w-3 h-3" /> {t('Buyer Protection')}
                                    </span>
                                  </div>
                                  <div className="text-[11px] text-sky-700/80 dark:text-sky-300/80">
                                    {t('You will be redirected to PayPal to authorize your $129.00 payment.')}
                                  </div>
                                  <div ref={setTargetRef('4-2')} className={`px-2.5 py-1.5 rounded-lg border text-xs flex items-center justify-between gap-2 min-w-0 ${isDark ? 'bg-slate-900 border-slate-700 text-gray-100' : 'bg-white border-sky-200 text-gray-900'}`}>
                                    <span className="min-w-0 flex-1 truncate">{subPhase >= 2 ? 'sarah.johnson@example.com' : t('Enter PayPal email...')}</span>
                                    {subPhase >= 2 && (
                                      <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 shrink-0 whitespace-nowrap">
                                        {t('Verified ✓')}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              )}

                              {selectedPaymentMethod && (
                                <div className="pt-1 flex justify-end">
                                  <button
                                    type="button"
                                    onClick={handleTriggerPlaceOrder}
                                    ref={setTargetRef('4-3')}
                                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-white text-xs font-bold shadow-sm whitespace-nowrap cursor-pointer transition-opacity hover:opacity-95"
                                    style={{
                                      backgroundColor:
                                        selectedPaymentMethod === 'whatsapp'
                                          ? whatsappGreen
                                          : selectedPaymentMethod === 'stripe'
                                          ? '#635bff'
                                          : '#0070ba',
                                    }}
                                  >
                                    {selectedPaymentMethod === 'whatsapp' ? (
                                      <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                                    ) : (
                                      <CreditCard className="w-3.5 h-3.5 shrink-0" />
                                    )}
                                    <span>
                                      {selectedPaymentMethod === 'whatsapp'
                                        ? t('Place Order')
                                        : selectedPaymentMethod === 'stripe'
                                        ? t('Pay $129.00 with Stripe')
                                        : t('Pay $129.00 with PayPal')}
                                    </span>
                                  </button>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 6A: Live WhatsApp Web Chat on Left Browser (Pre-filled order msg + Send click) */}
                  {safeStep === 5 && selectedPaymentMethod === 'whatsapp' && (
                    <div
                      className="h-full flex-1 flex flex-col justify-between animate-in fade-in duration-300 overflow-hidden"
                      style={{ backgroundColor: isDark ? '#0b141a' : '#efeae2' }}
                    >
                      {/* WhatsApp Web Header */}
                      <div
                        className="px-4 sm:px-5 py-3 flex items-center justify-between gap-2 text-white"
                        style={{ backgroundColor: isDark ? '#1f2c34' : '#075e54' }}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0"
                            style={{ backgroundColor: whatsappGreen }}
                          >
                            <MessageCircle className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold truncate">{storeName}</div>
                            <div className="text-[10px] text-emerald-200 flex items-center gap-1.5">
                              <span>+1 555 019 2834</span>
                              <span>· {t('Online')}</span>
                            </div>
                          </div>
                        </div>
                        <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-white/15 font-medium shrink-0">
                          {subPhase >= 2 ? t('Sent ✓') : t('WhatsApp Web')}
                        </span>
                      </div>

                      {/* WhatsApp Web Chat Messages */}
                      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-end gap-2.5 overflow-y-auto">
                        {subPhase >= 2 && (
                          <div className="self-center animate-in fade-in duration-200">
                            <span
                              className={`px-3 py-0.5 rounded-full text-[10px] font-medium shadow-xs ${
                                isDark ? 'bg-slate-800 text-gray-300' : 'bg-white/90 text-gray-600'
                              }`}
                            >
                              {t('Today')}
                            </span>
                          </div>
                        )}

                        {subPhase >= 2 && (
                          <div
                            className={`self-end max-w-[85%] rounded-2xl rounded-te-sm px-3.5 py-2.5 shadow-sm text-xs animate-in fade-in slide-in-from-bottom-2 duration-300 ${
                              isDark ? 'bg-[#005c4b] text-gray-100' : 'bg-[#d9fdd3] text-gray-800'
                            }`}
                          >
                            <div className="font-bold mb-1" style={{ color: isDark ? '#6ee7b7' : '#065f46' }}>
                              *{t('New Order')} #WS-1042*
                            </div>
                            <div className="space-y-1 text-[11px] opacity-90">
                              <div>{t('Customer')}: Sarah Johnson</div>
                              <div className="flex items-center gap-1.5">
                                <span>1x Wireless Studio Headphones</span>
                              </div>
                              <div className="font-semibold flex items-center gap-1.5">
                                <span>{t('Total')}: $129.00</span>
                              </div>
                              <div className="font-semibold">{t('Payment')}: WhatsApp</div>
                            </div>
                            <div className="mt-1 flex items-center justify-end gap-1 text-[10px] opacity-75">
                              <span>12:45 PM</span>
                              <CheckCheck className="w-3.5 h-3.5 text-sky-400" />
                            </div>
                          </div>
                        )}

                        {subPhase >= 3 && ownerSendClicked && (
                          <div
                            className={`self-start max-w-[82%] rounded-2xl rounded-ts-sm px-3.5 py-2.5 shadow-sm text-xs animate-in fade-in slide-in-from-bottom-2 duration-300 ${
                              isDark ? 'bg-[#1f2c34] text-gray-100' : 'bg-white text-gray-800'
                            }`}
                          >
                            <div className="font-medium">
                              {ownerReplyText}
                            </div>
                            <div className="mt-1 flex items-center justify-end text-[10px] opacity-60">
                              <span>12:45 PM</span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* WhatsApp Web Composer Bar (Pre-filled Order Text + Send Button) */}
                      <div
                        className={`px-3 sm:px-4 py-2.5 border-t flex items-center gap-2.5 ${
                          isDark ? 'bg-[#1f2c34] border-slate-800' : 'bg-[#f0f2f5] border-gray-200'
                        }`}
                      >
                        <div
                          className={`flex-1 px-3.5 py-2 rounded-xl text-xs leading-snug ${
                            isDark ? 'bg-[#2a3942] text-gray-100' : 'bg-white text-gray-800'
                          }`}
                        >
                          {subPhase < 2 ? (
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span>*{t('New Order')} #WS-1042* · {t('Customer')}: Sarah Johnson · 1x Wireless Studio Headphones ($129.00)</span>
                            </div>
                          ) : (
                            <span className="text-gray-400">{t('Type a message')}</span>
                          )}
                        </div>
                        <div
                          ref={(el) => {
                            targetRefs.current['5-0'] = el;
                            targetRefs.current['5-1'] = el;
                          }}
                          className="w-10 h-10 rounded-full flex items-center justify-center text-white shadow-md shrink-0"
                          style={{ backgroundColor: whatsappGreen }}
                        >
                          <Send className="w-4 h-4 rtl:-scale-x-100" />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 6B: Stripe / PayPal Gateway -> OrderSuccessModal -> Click "View Order Details" -> OrderDetailsModal */}
                  {safeStep === 5 && selectedPaymentMethod !== 'whatsapp' && (
                    <div className="h-full flex-1 flex flex-col justify-between animate-in fade-in duration-300 bg-gray-50 dark:bg-slate-950 p-4 sm:p-5 overflow-y-auto">
                      {subPhase === 0 && (
                        <div className="flex-1 flex flex-col items-center justify-center text-center space-y-3 py-6">
                          <div
                            ref={setTargetRef('5-0')}
                            className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg animate-pulse"
                            style={{ backgroundColor: selectedPaymentMethod === 'stripe' ? '#635bff' : '#0070ba' }}
                          >
                            <CreditCard className="w-7 h-7" />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-gray-900 dark:text-gray-100">
                              {selectedPaymentMethod === 'stripe'
                                ? t('Processing Stripe Payment...')
                                : t('Confirming PayPal Payment...')}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              {t('Authorizing $129.00 securely...')}
                            </div>
                          </div>
                        </div>
                      )}

                      {(subPhase === 1 || subPhase === 2) && (
                        <div className="flex-1 flex items-center justify-center">
                          <div
                            className={`w-full max-w-sm rounded-2xl border shadow-xl p-4 sm:p-5 text-center animate-in zoom-in-95 duration-300 ${
                              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-200'
                            }`}
                          >
                            <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-950/60 flex items-center justify-center mx-auto mb-3">
                              <Check className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div className="text-base font-bold text-gray-900 dark:text-gray-100">
                              {t('Order Placed Successfully!')}
                            </div>
                            <div className="text-[11px] text-gray-500 dark:text-gray-400 mt-1 mb-3">
                              {t("Thank you for your order. We'll process it shortly.")}
                            </div>

                            <div className={`rounded-lg p-2.5 mb-3 ${isDark ? 'bg-slate-950' : 'bg-gray-50'}`}>
                              <div className="text-[10px] text-gray-500 dark:text-gray-400">{t('Order Number')}</div>
                              <div className="text-sm font-bold text-gray-900 dark:text-gray-100">#WS-1042</div>
                            </div>

                            <div className={`rounded-lg p-2.5 mb-3 text-left ${isDark ? 'bg-blue-950/30 border border-blue-900/50' : 'bg-blue-50'}`}>
                              <div className="text-[10px] font-medium text-blue-600 dark:text-blue-400 mb-1">
                                {t('Order Invoice Link')}
                              </div>
                              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5">
                                <div className={`min-w-0 flex-1 px-2 py-1 rounded border text-[10px] truncate ${isDark ? 'bg-slate-900 border-slate-700 text-gray-300' : 'bg-white border-blue-200 text-gray-600'}`}>
                                  {demoStoreUrl}/order/WS-1042
                                </div>
                                <span className="px-2 py-1 rounded bg-blue-600 text-white text-[10px] font-medium text-center shrink-0">
                                  {t('Copy Link')}
                                </span>
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <div className="w-full py-2 px-3 rounded-xl bg-blue-600 text-white text-xs font-semibold">
                                {t('Continue Shopping')}
                              </div>
                              <button
                                type="button"
                                onClick={() => setSubPhase(3)}
                                ref={(el) => {
                                  targetRefs.current['5-1'] = el;
                                  targetRefs.current['5-2'] = el;
                                }}
                                className={`w-full py-2 px-3 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                                  isDark
                                    ? 'bg-slate-800 hover:bg-slate-700 text-gray-100'
                                    : 'bg-gray-100 hover:bg-gray-200 text-gray-800'
                                }`}
                              >
                                {t('View Order Details')}
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                      {subPhase >= 3 && (
                        <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
                          {/* Order Details Modal Header (matching OrderDetailsModal.tsx) */}
                          <div className={`p-3.5 rounded-xl border shadow-xs ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-200'}`}>
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                              <div>
                                <div className="text-sm font-bold text-gray-900 dark:text-gray-100">
                                  {t('Order Details')}
                                </div>
                                <div className="flex items-center gap-1.5 mt-1">
                                  <span className="text-[11px] text-gray-500 dark:text-gray-400">{t('Order')} #WS-1042</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className={`px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 ${isDark ? 'bg-slate-800 text-gray-300' : 'bg-gray-100 text-gray-700'}`}>
                                  <Printer className="w-3 h-3" /> {t('Print')}
                                </span>
                                <span
                                  className="px-2.5 py-1 rounded-lg text-[11px] font-medium text-white flex items-center gap-1"
                                  style={{ backgroundColor: primaryColor }}
                                >
                                  <Download className="w-3 h-3" /> {t('PDF')}
                                </span>
                              </div>
                            </div>

                            {/* Order Info Bar */}
                            <div className={`px-3 py-2 rounded-lg flex flex-wrap items-center justify-between gap-2 text-[11px] mb-3 ${isDark ? 'bg-slate-950' : 'bg-gray-50'}`}>
                              <div className="flex items-center gap-2">
                                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  {t('Paid')}
                                </span>
                                <span className="text-gray-500 dark:text-gray-400">
                                  · {selectedPaymentMethod === 'stripe' ? 'Stripe' : 'PayPal'}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-gray-600 dark:text-gray-300 font-semibold">{t('Order ID')}:</span>
                                <span className="font-bold text-gray-900 dark:text-gray-100">#WS-1042</span>
                              </div>
                            </div>

                            {/* Customer & Shipping Info */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                              <div>
                                <div className="font-semibold text-gray-900 dark:text-gray-100 mb-1.5">
                                  {t('Customer Information')}
                                </div>
                                <div className="space-y-0.5 text-gray-600 dark:text-gray-400">
                                  <div className="font-medium text-gray-800 dark:text-gray-200">Sarah Johnson</div>
                                  <div>sarah.johnson@example.com</div>
                                  <div>+1 555 019 2834</div>
                                </div>
                              </div>
                              <div>
                                <div className="font-semibold text-gray-900 dark:text-gray-100 mb-1.5">
                                  {t('Shipping Address')}
                                </div>
                                <div className="space-y-0.5 text-gray-600 dark:text-gray-400">
                                  <div className="font-medium text-gray-800 dark:text-gray-200">742 Evergreen Terrace, Apt 4B</div>
                                  <div>New York, NY 10001</div>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Order Items & Summary */}
                          <div className={`p-3.5 rounded-xl border shadow-xs ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-200'}`}>
                            <div className="text-xs font-semibold text-gray-900 dark:text-gray-100 mb-2">
                              {t('Order Items')}
                            </div>
                            <div className="flex items-center justify-between text-xs py-2 border-t border-gray-100 dark:border-slate-800">
                              <div className="space-y-0.5">
                                <div className="font-semibold text-gray-900 dark:text-gray-100">Wireless Studio Headphones</div>
                                <div className="text-[11px] text-gray-500 dark:text-gray-400">{t('Qty')}: 1 × $129.00</div>
                              </div>
                              <div className="font-bold text-gray-900 dark:text-gray-100">$129.00</div>
                            </div>
                            <div className="flex items-center justify-between text-xs pt-2 mt-1 border-t border-gray-100 dark:border-slate-800">
                              <span className="font-semibold text-gray-700 dark:text-gray-300">{t('Total')}</span>
                              <span className="text-sm font-extrabold" style={{ color: primaryColor }}>
                                $129.00
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  </div>

                </div>
              </div>

              {/* Laptop Base & Rubber Feet (>= 1024px) */}
              <div className="hidden lg:block relative mx-auto w-[112%] -ms-[6%]">
                {/* Main Space-Black Aluminum Base */}
                <div
                  className="relative z-10 mx-auto w-full h-[18px] rounded-b-[14px] rounded-t-[3px] flex justify-center items-start border-t border-slate-400/25"
                  style={{
                    background:
                      'linear-gradient(180deg, #3a414a 0%, #242930 24%, #181c22 68%, #0f1216 100%)',
                    boxShadow:
                      'inset 0 1px 0 rgba(255,255,255,0.12), inset 0 -2px 4px rgba(0,0,0,0.6), 0 10px 22px -6px rgba(0,0,0,0.42)',
                  }}
                >
                  {/* Centered Thumb Notch */}
                  <div className="w-28 h-[7px] rounded-b-md bg-[#0b0d10] border-x border-b border-white/[0.08] shadow-[inset_0_2px_4px_rgba(0,0,0,0.85)]" />
                </div>

                {/* Left & Right Rubber Feet */}
                <div className="relative z-0 mx-auto w-full flex justify-between px-[5%]">
                  <div className="w-11 h-[5px] rounded-b-md bg-[#0b0d10] shadow-md" />
                  <div className="w-11 h-[5px] rounded-b-md bg-[#0b0d10] shadow-md" />
                </div>

                {/* Subtle Ground Shadow */}
                <div className="mx-auto w-[94%] h-2 -mt-0.5 rounded-full bg-black/15 dark:bg-black/40 blur-[4px]" />
              </div>
            </div>

            {/* SLIDE-IN STORE OWNER PHONE (Shakes when Send button is clicked on Left Side) */}
            <div
              className={`transition-all duration-700 ease-in-out flex flex-col items-center justify-center ${
                isWhatsAppStage
                  ? 'w-full lg:w-[34%] opacity-100 translate-x-0 max-h-[650px]'
                  : 'w-0 max-h-0 lg:max-h-[650px] lg:w-0 opacity-0 ltr:translate-x-10 rtl:-translate-x-10 overflow-hidden pointer-events-none'
              }`}
            >
              <div className="mb-1.5 flex items-center justify-center">
                <span
                  className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold"
                  style={{
                    backgroundColor: 'rgba(37, 211, 102, 0.14)',
                    color: whatsappGreen,
                  }}
                >
                  {t('Store Owner')}
                </span>
              </div>
              <div className="relative py-3 px-4">
                {/* Top-Left Wi-Fi / Vibration Signal Arcs */}
                {phoneNotified && (
                  <svg
                    width="34"
                    height="34"
                    viewBox="0 0 34 34"
                    fill="none"
                    className="cj-signal-pulse pointer-events-none absolute -top-1 -left-1 z-30"
                  >
                    <path d="M22 10C15 10 10 15 10 22" stroke={whatsappGreen} strokeWidth="2.5" strokeLinecap="round" />
                    <path d="M24 4C12.5 4 4 12.5 4 24" stroke={whatsappGreen} strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
                  </svg>
                )}

                {/* Bottom-Right Wi-Fi / Vibration Signal Arcs */}
                {phoneNotified && (
                  <svg
                    width="34"
                    height="34"
                    viewBox="0 0 34 34"
                    fill="none"
                    className="cj-signal-pulse pointer-events-none absolute -bottom-1 -right-1 z-30"
                  >
                    <path d="M12 24C19 24 24 19 24 12" stroke={whatsappGreen} strokeWidth="2.5" strokeLinecap="round" />
                    <path d="M10 30C21.5 30 30 21.5 30 10" stroke={whatsappGreen} strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
                  </svg>
                )}

                {/* Top-Right "1" Notification Badge Popup (clears once message is read/replied) */}
                {phoneNotified && subPhase < 3 && (
                  <div
                    className="cj-notif-pop pointer-events-none absolute -top-1.5 -right-1.5 z-40 w-7 h-7 rounded-full bg-red-500 text-white text-xs font-extrabold flex items-center justify-center shadow-lg ring-2 ring-white dark:ring-slate-900"
                  >
                    1
                  </div>
                )}

                <div
                  key={`cj-shake-${phoneNotified ? 'active' : 'idle'}`}
                  className={`${phoneNotified ? 'cj-phone-shake' : ''} w-[280px] sm:w-[290px] rounded-[38px] p-2.5 border-[3px] shadow-2xl ${
                    isDark ? 'bg-[#0f172a] border-slate-700' : 'bg-slate-900 border-slate-800'
                  }`}
                  style={{
                    boxShadow: `0 24px 60px -14px ${hexToRgba(whatsappGreen, 0.38)}`,
                  }}
                >
                  <div
                    className="relative rounded-[28px] overflow-hidden min-h-[470px] flex flex-col justify-between"
                    style={{ backgroundColor: isDark ? '#0b141a' : '#efeae2' }}
                  >
                    {/* WhatsApp Header */}
                    <div
                      className="px-4 pt-3 pb-3 text-white"
                      style={{ backgroundColor: isDark ? '#1f2c34' : '#075e54' }}
                    >
                      <div className="flex items-center justify-between text-[10px] font-semibold opacity-80 mb-2.5">
                        <span>9:41</span>
                        <div className="w-20 h-4 rounded-full bg-black/90 flex items-center justify-end px-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-700" />
                        </div>
                        <span>5G</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0"
                            style={{ backgroundColor: whatsappGreen }}
                          >
                            <MessageCircle className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold truncate">Sarah Johnson</div>
                            <div className="text-[10px] text-emerald-200 truncate">
                              {phoneNotified ? t('Order Received') : t('Store Owner WhatsApp')}
                            </div>
                          </div>
                        </div>
                        {phoneNotified && (
                          <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-white/15 shrink-0">
                            <BellRing className="w-3 h-3 text-emerald-300" />
                            <span>{t('New')}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* WhatsApp Chat Body */}
                    <div className="p-3.5 flex-1 flex flex-col justify-end gap-2.5">
                      {phoneNotified && (
                        <>
                          <div className="self-center animate-in fade-in duration-200">
                            <span
                              className={`px-3 py-0.5 rounded-full text-[10px] font-medium shadow-xs ${
                                isDark ? 'bg-slate-800 text-gray-300' : 'bg-white/90 text-gray-600'
                              }`}
                            >
                              {t('Today')}
                            </span>
                          </div>

                          {/* Incoming Customer Order Message */}
                          <div
                            className={`self-start max-w-[92%] rounded-2xl rounded-ts-sm px-3.5 py-2.5 shadow-sm text-xs animate-in fade-in slide-in-from-bottom-2 duration-300 ${
                              isDark ? 'bg-[#1f2c34] text-gray-100' : 'bg-white text-gray-800'
                            }`}
                          >
                            <div className="font-bold mb-1" style={{ color: primaryColor }}>
                              *{t('New Order')} #WS-1042*
                            </div>
                            <div className="space-y-1 text-[11px] opacity-90">
                              <div>{t('Customer')}: Sarah Johnson</div>
                              <div className="flex items-center gap-1.5">
                                <span>1x Wireless Studio Headphones</span>
                              </div>
                              <div className="font-semibold flex items-center gap-1.5">
                                <span>{t('Total')}: $129.00</span>
                              </div>
                              <div className="text-emerald-500 font-semibold">{t('Payment')}: WhatsApp</div>
                            </div>
                            <div className="mt-1 flex items-center justify-end text-[10px] opacity-60">
                              <span>12:45 PM</span>
                            </div>
                          </div>

                          {/* Store Owner Reply (sent after Store Owner clicks Send) */}
                          {subPhase >= 3 && ownerSendClicked && (
                            <div
                              className={`self-end max-w-[88%] rounded-2xl rounded-te-sm px-3.5 py-2.5 shadow-sm text-xs animate-in fade-in slide-in-from-bottom-2 duration-300 ${
                                isDark ? 'bg-[#005c4b] text-gray-100' : 'bg-[#d9fdd3] text-gray-800'
                              }`}
                            >
                              <div className="font-medium">
                                {ownerReplyText}
                              </div>
                              <div className="mt-1 flex items-center justify-end gap-1 text-[10px] opacity-75">
                                <span>12:45 PM</span>
                                <CheckCheck className="w-3.5 h-3.5 text-sky-400" />
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    {/* Store Owner Composer Bar (Typewriter Reply + Send Button) */}
                    <div
                      className={`px-2.5 py-2 border-t flex items-center gap-2 ${
                        isDark ? 'bg-[#1f2c34] border-slate-800' : 'bg-[#f0f2f5] border-gray-200'
                      }`}
                    >
                      <div
                        className={`flex-1 px-3 py-1.5 rounded-xl text-[11px] leading-snug min-h-[30px] flex items-center ${
                          isDark ? 'bg-[#2a3942] text-gray-100' : 'bg-white text-gray-800'
                        }`}
                      >
                        {phoneNotified && !ownerSendClicked && ownerTypedCount > 0 ? (
                          <span className="line-clamp-2">
                            {ownerReplyText.slice(0, ownerTypedCount)}
                            <span className="inline-block w-0.5 h-3 bg-emerald-500 align-middle ms-0.5 animate-pulse" />
                          </span>
                        ) : (
                          <span className="text-gray-400">{t('Type a message')}</span>
                        )}
                      </div>
                      <div
                        className={`relative w-8 h-8 rounded-full flex items-center justify-center text-white shadow-sm shrink-0 transition-transform duration-150 ${
                          subPhase >= 3 && !ownerSendClicked ? 'scale-90' : 'scale-100'
                        }`}
                        style={{ backgroundColor: whatsappGreen }}
                      >
                        {subPhase >= 3 && !ownerSendClicked && (
                          <span
                            className="absolute -inset-1.5 rounded-full pointer-events-none"
                            style={{
                              backgroundColor: whatsappGreen,
                              animation: 'cjHandClickRipple 0.5s ease-out 1 forwards',
                            }}
                          />
                        )}
                        <Send className="w-3.5 h-3.5 rtl:-scale-x-100" />
                      </div>
                    </div>

                    {/* Home Indicator */}
                    <div className="pb-2.5 pt-1 flex justify-center">
                      <div className="w-24 h-1 rounded-full bg-gray-400/50" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
