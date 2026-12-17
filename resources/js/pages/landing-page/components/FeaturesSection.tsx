import React from 'react';
import { usePage } from '@inertiajs/react';
import {
  QrCode,
  Smartphone,
  Share2,
  BarChart3,
  Globe,
  Shield,
  Star,
  Zap,
  Users,
  Lock,
  Wifi,
  Heart,
  DollarSign,
  Clock,
  UserPlus,
  Award,
  BarChart2,
  Briefcase,
  Calendar,
  TrendingUp,
  CheckCircle2,
  FileText,
  Sparkles,
  ShieldCheck,
  Layers,
  Activity,
  ChevronRight,
  Cpu,
  MessageSquare,
  MessageCircle,
  Store,
  Palette,
  CreditCard,
  ShoppingBag,
  ShoppingCart,
  Truck,
  Tag,
  Gift,
  Package,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useScrollAnimation } from '../../../hooks/useScrollAnimation';
import { getCookie, getImagePath, isDemoMode } from '@/utils/helpers';

interface Feature {
  title: string;
  description: string;
  icon: string;
}

interface FeaturesSectionProps {
  brandColor?: string;
  settings: any;
  sectionData: {
    title?: string;
    description?: string;
    features_list?: Feature[];
    background_color?: string;
    columns?: number;
    layout?: 'grid' | 'cards' | 'list' | 'alternating' | 'ecosystem' | string;
    show_icons?: boolean;
    image?: string;
    bg_type?: 'solid' | 'gradient' | string;
    gradient_direction?: 'vertical' | 'horizontal' | string;
    gradient_start?: string;
    gradient_end?: string;
    bg_shape?: 'none' | 'square' | 'circle' | 'pentagon' | 'dots' | 'strips' | string;
  };
}

// Comprehensive icon mapping for dynamic icons
const iconMap: Record<string, React.ComponentType<any>> = {
  'message-circle': MessageCircle,
  'message-square': MessageSquare,
  'chat': MessageCircle,
  'store': Store,
  'palette': Palette,
  'credit-card': CreditCard,
  'package': Package,
  'shopping-bag': ShoppingBag,
  'shopping-cart': ShoppingCart,
  'truck': Truck,
  'tag': Tag,
  'gift': Gift,
  'qr-code': QrCode,
  'smartphone': Smartphone,
  'share': Share2,
  'bar-chart': BarChart3,
  'bar-chart-2': BarChart2,
  'bar-chart-3': BarChart3,
  'globe': Globe,
  'shield': Shield,
  'star': Star,
  'zap': Zap,
  'users': Users,
  'lock': Lock,
  'wifi': Wifi,
  'heart': Heart,
  'dollar-sign': DollarSign,
  'clock': Clock,
  'user-plus': UserPlus,
  'award': Award,
  'briefcase': Briefcase,
  'calendar': Calendar,
  'trending-up': TrendingUp,
  'check-circle': CheckCircle2,
  'check': CheckCircle2,
  'file-text': FileText,
  'sparkles': Sparkles,
  'shield-check': ShieldCheck,
  'layers': Layers,
  'activity': Activity,
  'cpu': Cpu,
};

export default function FeaturesSection({ settings, sectionData, brandColor = '#10b77f' }: FeaturesSectionProps) {
  const { t } = useTranslation();
  const { ref, isVisible } = useScrollAnimation();
  const { globalSettings } = usePage().props as any;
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
  const featureColors = [primaryColor, secondaryColor, accentColor];

  const isGradient = String(themeConfig.bg_type || '').toLowerCase() === 'gradient';
  const isSolid = !isGradient;
  const bgType = isGradient ? 'gradient' : 'solid';

  const sectionImage = sectionData?.image ? getImagePath(sectionData.image) : null;
  const columns = sectionData.columns || 3;
  const layout = sectionData.layout || 'ecosystem';
  const showIcons = sectionData.show_icons !== false;

  // Modern default features for WhatsStore eCommerce
  const defaultFeatures: Feature[] = [
    {
      icon: 'message-circle',
      title: t('WhatsApp Commerce'),
      description: t('Receive and manage customer orders directly on WhatsApp with instant notifications and receipt sharing.'),
    },
    {
      icon: 'store',
      title: t('Multi-Store Management'),
      description: t('Build and control multiple independent online stores with custom domains from one dashboard.'),
    },
    {
      icon: 'palette',
      title: t('Storefront Themes'),
      description: t('Choose from 7+ beautifully crafted responsive eCommerce themes tailored for modern shopping.'),
    },
    {
      icon: 'credit-card',
      title: t('30+ Payment Gateways'),
      description: t('Accept seamless payments via Stripe, PayPal, Razorpay, Bank Transfer, COD, and global gateways.'),
    },
    {
      icon: 'package',
      title: t('Inventory & Variants'),
      description: t('Effortlessly manage stock levels, product variants, categories, SKUs, and taxes with ease.'),
    },
    {
      icon: 'bar-chart-2',
      title: t('Merchant Analytics'),
      description: t('Track store visitors, conversion rates, order revenue, and sales trends with real-time analytics.'),
    },
  ];

  let parsedFeaturesList = sectionData?.features_list;
  if (typeof parsedFeaturesList === 'string') {
    try {
      parsedFeaturesList = JSON.parse(parsedFeaturesList);
    } catch {
      parsedFeaturesList = null;
    }
  }

  const features: Feature[] = (Array.isArray(parsedFeaturesList) && parsedFeaturesList.length > 0)
    ? parsedFeaturesList
    : defaultFeatures;

  const companyName = settings?.company_name || globalSettings?.company_name || 'WhatsStore';
  const logoPath = !isDark
    ? (globalSettings?.logoDark || settings?.dark_logo || '')
    : (globalSettings?.logoLight || settings?.logo || '');
  const hubLogoUrl = logoPath ? getImagePath(logoPath) : null;

  const isColorTooLight = (hex?: string): boolean => {
    if (!hex || typeof hex !== 'string') return true;
    let c = hex.replace('#', '').trim();
    if (c.length === 3) c = c.split('').map((x) => x + x).join('');
    if (c.length !== 6) return true;
    const num = parseInt(c, 16);
    if (isNaN(num)) return true;
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    return brightness > 200;
  };

  const safeSecondary = isColorTooLight(secondaryColor)
    ? deriveHarmoniousColor(primaryColor, 35, 0.05)
    : secondaryColor;
  const safeAccent = isColorTooLight(accentColor)
    ? deriveHarmoniousColor(primaryColor, -40, -0.05)
    : accentColor;

  const featurePalette = [
    primaryColor,
    safeSecondary,
    safeAccent
  ];

  // Fully dynamic radial node calculations for ecosystem layout
  const totalFeatures = features.length;
  const viewBoxSize = 720;
  const centerCoord = viewBoxSize / 2;
  const hubRadius = 90;
  const innerOrbitRadius = 165;
  const outerOrbitRadius = 270;

  const dynamicEcosystemNodes = features.map((feature, index) => {
    const angleRad = -Math.PI / 2 + (2 * Math.PI * index) / Math.max(1, totalFeatures);
    const cosAngle = Math.cos(angleRad);
    const sinAngle = Math.sin(angleRad);

    const rayStartX = Math.round(centerCoord + hubRadius * cosAngle);
    const rayStartY = Math.round(centerCoord + hubRadius * sinAngle);
    const rayEndX = Math.round(centerCoord + (outerOrbitRadius - 35) * cosAngle);
    const rayEndY = Math.round(centerCoord + (outerOrbitRadius - 35) * sinAngle);

    const nodeDotX = Math.round(centerCoord + innerOrbitRadius * cosAngle);
    const nodeDotY = Math.round(centerCoord + innerOrbitRadius * sinAngle);

    const cardPercentX = Number((50 + 37.5 * cosAngle).toFixed(2));
    const cardPercentY = Number((50 + 37.5 * sinAngle).toFixed(2));

    const itemColor = isSolid ? primaryColor : featurePalette[index % featurePalette.length];

    return {
      feature,
      index,
      rayStartX,
      rayStartY,
      rayEndX,
      rayEndY,
      nodeDotX,
      nodeDotY,
      cardPercentX,
      cardPercentY,
      itemColor,
    };
  });

  const renderFormattedTitle = (rawTitle?: string) => {
    const defaultText = t('Empowering Online Merchants with Smart eCommerce Tools');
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

  return (
    <section
      id="features"
      className="relative py-16 sm:py-20 lg:py-28 overflow-hidden select-none bg-transparent"
      style={getBackgroundStyle()}
      ref={ref}
    >
      {/* Keyframe animations */}
      <style>{`
        @keyframes feature-shimmer-sweep {
          0% { transform: translateX(-150%); }
          50%, 100% { transform: translateX(250%); }
        }
        @keyframes feature-card-fade {
          0% { opacity: 0; transform: translateY(18px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes feature-hub-breathe {
          0%, 100% {
            transform: scale(1);
            filter: drop-shadow(0 10px 25px ${hexToRgba(primaryColor, 0.35)});
          }
          50% {
            transform: scale(1.04);
            filter: drop-shadow(0 18px 40px ${hexToRgba(primaryColor, 0.55)});
          }
        }
        @keyframes feature-spoke-flow {
          0% { stroke-dashoffset: 0; }
          100% { stroke-dashoffset: -24; }
        }
        @keyframes feature-orbit-spin-slow {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes feature-orbit-spin-cw {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes feature-orbit-spin-ccw {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(-360deg); }
        }
        @keyframes feature-dash-spin-cw {
          0% { stroke-dashoffset: 0; }
          100% { stroke-dashoffset: -360; }
        }
        @keyframes feature-dash-spin-ccw {
          0% { stroke-dashoffset: 0; }
          100% { stroke-dashoffset: 360; }
        }
        @keyframes feature-card-bob-1 {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-7px); }
        }
        @keyframes feature-card-bob-2 {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-5px); }
        }
        @keyframes feature-card-bob-3 {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(6px); }
        }
        @keyframes feature-card-bob-4 {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(7px); }
        }
      `}</style>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className={`text-center mb-12 sm:mb-16 lg:mb-20 transition-all duration-700 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <h2
            className={`text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-[1.15] mb-4 sm:mb-5 text-gray-900 dark:text-gray-100 transition-all duration-700 delay-100 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
          >
            {renderFormattedTitle(sectionData.title)}
          </h2>

          <p className={`text-base sm:text-lg md:text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto leading-relaxed font-normal transition-all duration-700 delay-200 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
            {sectionData.description || t('All-in-one platform to launch, customize, and manage multiple online stores with automated WhatsApp ordering and integrated payments.')}
          </p>
        </div>

        {/* Section Image Banner if provided */}
        {sectionImage && (
          <div className={`mb-12 sm:mb-16 text-center transition-all duration-700 delay-200 ease-out ${isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-[0.98]'}`}>
            <div className="relative inline-block rounded-2xl sm:rounded-3xl overflow-hidden border border-gray-200/90 dark:border-gray-800/90 shadow-2xl backdrop-blur-sm">
              <img
                src={sectionImage}
                alt="Features Banner"
                className="max-w-full h-auto transition-transform duration-500 hover:scale-[1.01]"
              />
            </div>
          </div>
        )}

        {/* 1. Grid Layout (Bento Grid) */}
        {layout === 'grid' && (
          <div className={`grid grid-cols-1 ${columns >= 2 ? 'sm:grid-cols-2' : ''} ${columns >= 3 ? 'lg:grid-cols-3' : ''} ${columns >= 4 ? 'xl:grid-cols-4' : ''} gap-6 sm:gap-8 transition-all duration-700 delay-200 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            {features.map((feature, index) => {
              const IconComponent = iconMap[feature.icon] || Sparkles;
              const itemColor = isSolid ? primaryColor : featureColors[index % featureColors.length];
              return (
                <div
                  key={index}
                  className={`group relative overflow-hidden rounded-2xl sm:rounded-3xl p-6 sm:p-8 border transition-all duration-700 ease-out hover:-translate-y-2 hover:shadow-2xl ${
                    isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                  } ${isDark
                      ? 'border-gray-800 bg-gray-900/95 hover:border-gray-700 shadow-lg shadow-black/40'
                      : 'border-gray-200 bg-white/95 hover:border-gray-300 shadow-sm'
                    }`}
                  style={{
                    transitionDelay: `${150 + index * 80}ms`,
                    animation: `feature-card-fade 0.6s ease-out backwards ${index * 0.08}s`,
                  }}
                >
                  {/* Ambient soft glow on hover (gradient mode only) */}
                  {bgType === 'gradient' && (
                    <div
                      className="absolute inset-0 rounded-2xl sm:rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none -z-10 blur-xl"
                      style={{
                        background: `radial-gradient(circle at top right, ${hexToRgba(itemColor, 0.22)} 0%, transparent 70%)`,
                      }}
                    />
                  )}

                  {/* Shimmer light sweep (gradient mode only) */}
                  {bgType === 'gradient' && (
                    <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
                      <div
                        className="w-1/2 h-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-linear-to-r from-transparent via-white/20 dark:via-white/10 to-transparent skew-x-12"
                        style={{ animation: `feature-shimmer-sweep 3s ease-in-out infinite ${index * 0.6}s` }}
                      />
                    </div>
                  )}

                  {/* Top Row: Icon Container */}
                  <div className="flex items-center justify-between mb-5 sm:mb-6">
                    {showIcons && (
                      <div
                        className="relative h-13 w-13 rounded-2xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 shadow-xs"
                        style={{
                          backgroundColor: hexToRgba(itemColor, isDark ? 0.2 : 0.12),
                          color: itemColor,
                        }}
                      >
                        <IconComponent className="h-6 w-6 transition-transform duration-300 group-hover:scale-110" />
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <h3 className="text-lg sm:text-xl font-bold tracking-tight text-gray-900 dark:text-gray-100 mb-2.5 transition-colors duration-200 text-start">
                    {feature.title}
                  </h3>
                  <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed font-normal text-start">
                    {feature.description}
                  </p>

                  {/* Bottom accent glow strip */}
                  <div
                    className="absolute bottom-0 start-0 h-1 w-0 group-hover:w-full transition-all duration-500 rounded-full"
                    style={{ backgroundColor: itemColor }}
                  />
                </div>
              );
            })}
          </div>
        )}

        {/* 2. Elevated Cards Layout */}
        {layout === 'cards' && (
          <div className={`grid grid-cols-1 ${columns >= 2 ? 'sm:grid-cols-2' : ''} ${columns >= 3 ? 'lg:grid-cols-3' : ''} ${columns >= 4 ? 'xl:grid-cols-4' : ''} gap-6 sm:gap-8 transition-all duration-700 delay-200 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            {features.map((feature, index) => {
              const IconComponent = iconMap[feature.icon] || Sparkles;
              const itemColor = isSolid ? primaryColor : featureColors[index % featureColors.length];
              return (
                <div
                  key={index}
                  className={`group relative overflow-hidden rounded-2xl sm:rounded-3xl border transition-all duration-700 ease-out hover:-translate-y-2 hover:shadow-2xl ${
                    isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                  } ${isDark
                      ? 'border-gray-800 bg-gray-900/95 hover:border-gray-700 shadow-lg shadow-black/40'
                      : 'border-gray-200 bg-white/95 hover:border-gray-300 shadow-sm'
                    }`}
                  style={{
                    transitionDelay: `${150 + index * 80}ms`,
                    animation: `feature-card-fade 0.6s ease-out backwards ${index * 0.08}s`,
                  }}
                >
                  {/* Top Banner Stripe */}
                  <div
                    className="h-2 w-full transition-all duration-300 group-hover:h-2.5 rounded-t-2xl sm:rounded-t-3xl"
                    style={
                      isSolid
                        ? { backgroundColor: primaryColor }
                        : { backgroundImage: `linear-gradient(90deg, ${itemColor}, ${deriveHarmoniousColor(itemColor, 20, 0.05)})` }
                    }
                  />

                  <div className="p-6 sm:p-8">
                    {showIcons && (
                      <div
                        className="relative h-14 w-14 rounded-2xl flex items-center justify-center mb-6 shadow-xs transition-all duration-300 group-hover:scale-110 group-hover:rotate-6"
                        style={{
                          backgroundColor: hexToRgba(itemColor, isDark ? 0.2 : 0.12),
                          color: itemColor,
                        }}
                      >
                        <IconComponent className="h-7 w-7" />
                      </div>
                    )}

                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className="inline-flex h-2 w-2 rounded-full animate-ping opacity-75 shrink-0"
                        style={{ backgroundColor: itemColor }}
                      />
                      <h3 className="text-lg sm:text-xl font-bold tracking-tight text-gray-900 dark:text-gray-100 text-start">
                        {feature.title}
                      </h3>
                    </div>

                    <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed font-normal mt-2 text-start">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 3. List Layout (Horizontal Capability Strips) */}
        {layout === 'list' && (
          <div className={`space-y-4 max-w-5xl mx-auto transition-all duration-700 delay-200 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            {features.map((feature, index) => {
              const IconComponent = iconMap[feature.icon] || Sparkles;
              const itemColor = isSolid ? primaryColor : featureColors[index % featureColors.length];
              return (
                <div
                  key={index}
                  className={`group relative overflow-hidden rounded-2xl sm:rounded-3xl border p-5 sm:p-6 transition-all duration-700 ease-out hover:-translate-y-1 hover:shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-5 ${
                    isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                  } ${isDark
                      ? 'border-gray-800 bg-gray-900/95 hover:border-gray-700 shadow-md shadow-black/20'
                      : 'border-gray-200 bg-white/95 hover:border-gray-300 shadow-sm'
                    }`}
                  style={{
                    transitionDelay: `${150 + index * 70}ms`,
                    animation: `feature-card-fade 0.5s ease-out backwards ${index * 0.06}s`,
                  }}
                >
                  <div className="flex items-start sm:items-center gap-4 sm:gap-5 min-w-0 flex-1">
                    {showIcons && (
                      <div
                        className="h-13 w-13 rounded-2xl flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110 shadow-xs"
                        style={{
                          backgroundColor: hexToRgba(itemColor, isDark ? 0.2 : 0.12),
                          color: itemColor,
                        }}
                      >
                        <IconComponent className="h-6 w-6" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-base sm:text-lg font-bold tracking-tight text-gray-900 dark:text-gray-100 truncate text-start">
                          {feature.title}
                        </h3>
                      </div>
                      <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed font-normal text-start">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 4. Alternating Showcase Layout */}
        {layout === 'alternating' && (
          <div className={`space-y-6 sm:space-y-8 max-w-5xl mx-auto transition-all duration-700 delay-200 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            {features.map((feature, index) => {
              const IconComponent = iconMap[feature.icon] || Sparkles;
              const isEven = index % 2 === 0;
              const itemColor = isSolid ? primaryColor : featureColors[index % featureColors.length];
              return (
                <div
                  key={index}
                  className={`group relative overflow-hidden rounded-2xl sm:rounded-3xl border p-6 sm:p-10 transition-all duration-700 ease-out hover:shadow-2xl ${
                    isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                  } ${isDark
                      ? 'border-gray-800 bg-gray-900/95 hover:border-gray-700 shadow-lg shadow-black/40'
                      : 'border-gray-200 bg-white/95 hover:border-gray-300 shadow-sm'
                    }`}
                  style={{
                    transitionDelay: `${150 + index * 100}ms`,
                    animation: `feature-card-fade 0.6s ease-out backwards ${index * 0.1}s`,
                  }}
                >
                  <div className={`grid lg:grid-cols-12 gap-8 sm:gap-10 items-center ${!isEven ? 'lg:grid-flow-dense' : ''}`}>
                    <div className={`lg:col-span-7 space-y-4 text-start ${!isEven ? 'lg:col-start-6' : ''}`}>
                      <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-gray-900 dark:text-gray-100">
                        {feature.title}
                      </h3>
                      <p className="text-base sm:text-lg text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                        {feature.description}
                      </p>
                    </div>

                    <div className={`lg:col-span-5 ${!isEven ? 'lg:col-start-1' : ''}`}>
                      <div
                        className="relative overflow-hidden rounded-2xl p-6 sm:p-8 border shadow-lg flex flex-col items-center justify-center text-center backdrop-blur-md"
                        style={{
                          borderColor: hexToRgba(itemColor, isDark ? 0.3 : 0.2),
                          backgroundColor: hexToRgba(itemColor, isDark ? 0.12 : 0.05),
                        }}
                      >
                        {showIcons && (
                          <div
                            className="h-16 w-16 sm:h-20 sm:w-20 rounded-3xl flex items-center justify-center mb-4 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6 shadow-md"
                            style={{ backgroundColor: itemColor, color: '#ffffff' }}
                          >
                            <IconComponent className="h-8 w-8 sm:h-10 sm:w-10" />
                          </div>
                        )}
                        <div className="text-sm font-bold text-gray-900 dark:text-gray-100">
                          {feature.title}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 5. Ecosystem Hub Layout (Center Hub & Orbital Rotating Nodes) */}
        {layout === 'ecosystem' && (
          <div className={`transition-all duration-700 delay-200 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <div className="flex flex-col items-center justify-center">
              {/* Desktop Circular Orbital Diagram (lg+) */}
              <div className="hidden lg:flex relative w-full max-w-[760px] aspect-square items-center justify-center mx-auto select-none my-4 sm:my-8">
                {/* Concentric SVG Orbit Rings and Connecting Spoke Rays */}
                <svg
                  className={`absolute inset-0 w-full h-full pointer-events-none transition-all duration-1000 delay-300 ease-out ${
                    isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                  }`}
                  viewBox="0 0 720 720"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  {/* Outer Orbit Circle with Rotating Dashes */}
                  <g style={{ transformOrigin: '360px 360px', animation: 'feature-orbit-spin-cw 60s linear infinite' }}>
                    <circle
                      cx="360"
                      cy="360"
                      r="270"
                      className="text-primary/50"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeDasharray="4 6"
                      style={{ animation: 'feature-dash-spin-cw 40s linear infinite' }}
                    />
                  </g>

                  {/* Inner Orbit Circle with Counter-Rotating Dashes */}
                  <g style={{ transformOrigin: '360px 360px', animation: 'feature-orbit-spin-ccw 40s linear infinite' }}>
                    <circle
                      cx="360"
                      cy="360"
                      r="165"
                      className="text-primary/50"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeDasharray="3 5"
                      style={{ animation: 'feature-dash-spin-ccw 30s linear infinite' }}
                    />
                  </g>

                  {/* Orbiting Satellite Bubbles along Outer Ring */}
                  <g style={{ transformOrigin: '360px 360px', animation: 'feature-orbit-spin-cw 28s linear infinite' }}>
                    <circle cx="630" cy="360" r="7" fill={primaryColor} opacity="0.35" />
                    <circle cx="630" cy="360" r="3.5" fill={primaryColor} />
                    <circle cx="630" cy="360" r="1.5" fill="#ffffff" />
                    <circle cx="90" cy="360" r="6" fill={secondaryColor || primaryColor} opacity="0.3" />
                    <circle cx="90" cy="360" r="3" fill={secondaryColor || primaryColor} />
                    <circle cx="90" cy="360" r="1.2" fill="#ffffff" />
                  </g>

                  {/* Orbiting Satellite Bubbles along Inner Ring */}
                  <g style={{ transformOrigin: '360px 360px', animation: 'feature-orbit-spin-ccw 18s linear infinite' }}>
                    <circle cx="525" cy="360" r="6" fill={primaryColor} opacity="0.4" />
                    <circle cx="525" cy="360" r="3" fill={primaryColor} />
                    <circle cx="525" cy="360" r="1.2" fill="#ffffff" />
                    <circle cx="195" cy="360" r="5" fill={secondaryColor || primaryColor} opacity="0.3" />
                    <circle cx="195" cy="360" r="2.5" fill={secondaryColor || primaryColor} />
                  </g>

                  {/* Dynamic Spoke Rays Connecting Center Hub to Each Feature Pill */}
                  {dynamicEcosystemNodes.map((node) => (
                    <g key={node.index}>
                      <line
                        x1={node.rayStartX}
                        y1={node.rayStartY}
                        x2={node.rayEndX}
                        y2={node.rayEndY}
                        stroke={node.itemColor}
                        strokeWidth="2"
                        strokeDasharray="4 4"
                        style={{ animation: 'feature-spoke-flow 1.5s linear infinite' }}
                        opacity="0.85"
                      />
                      {/* Inner orbit node dot */}
                      <circle
                        cx={node.nodeDotX}
                        cy={node.nodeDotY}
                        r="4.5"
                        fill={node.itemColor}
                      />
                      {/* Outer spoke tip anchor dot */}
                      <circle
                        cx={node.rayEndX}
                        cy={node.rayEndY}
                        r="3"
                        fill={node.itemColor}
                        opacity="0.85"
                      />
                    </g>
                  ))}
                </svg>

                {/* Central Platform Hub Card with Breathing Animation */}
                <div
                  className={`relative z-20 w-38 h-38 sm:w-44 sm:h-44 md:w-48 md:h-48 rounded-full p-2 shadow-2xl transition-all duration-700 delay-300 ease-out hover:scale-105 ${
                    isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
                  }`}
                  style={{
                    background: isSolid
                      ? `linear-gradient(135deg, ${primaryColor}, ${deriveHarmoniousColor(primaryColor, 35, 0.05)})`
                      : `linear-gradient(135deg, ${primaryColor}, ${secondaryColor || deriveHarmoniousColor(primaryColor, 35, 0.05)})`,
                    boxShadow: `0 14px 35px -8px ${hexToRgba(primaryColor, 0.45)}`,
                    animation: 'feature-hub-breathe 4s ease-in-out infinite',
                  }}
                >
                  <div className="w-full h-full rounded-full bg-white dark:bg-gray-900 flex flex-col items-center justify-center p-3 text-center border-2 border-white/50 dark:border-gray-800 shadow-inner">
                    {hubLogoUrl ? (
                      <img
                        src={hubLogoUrl}
                        alt={companyName}
                        className="h-10 sm:h-12 w-auto max-w-[150px] object-contain transition-transform duration-300"
                      />
                    ) : (
                      <div
                        className="h-11 w-11 sm:h-12 sm:w-12 rounded-2xl flex items-center justify-center mb-1.5 text-white shadow-md"
                        style={{
                          background: `linear-gradient(135deg, ${primaryColor}, ${safeSecondary})`,
                        }}
                      >
                        <Sparkles className="h-6 w-6" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Dynamic Floating Orbiting Feature Capability Pills */}
                {dynamicEcosystemNodes.map((node) => {
                  const NodeIcon = iconMap[node.feature.icon] || Sparkles;
                  return (
                    <div
                      key={node.index}
                      className={`absolute z-20 group transition-all duration-700 ease-out w-[210px] xl:w-[240px] shrink-0 ${
                        isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
                      }`}
                      style={{
                        left: `${node.cardPercentX}%`,
                        top: `${node.cardPercentY}%`,
                        transform: 'translate(-50%, -50%)',
                        transitionDelay: `${350 + node.index * 90}ms`,
                      }}
                    >
                      <div
                        className={`w-full flex items-center gap-3 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-2xl border transition-all duration-300 hover:scale-105 hover:shadow-xl ${
                          isDark
                            ? 'bg-gray-900/95 border-gray-800 text-gray-100 shadow-lg shadow-black/30 hover:border-gray-700'
                            : 'bg-white/95 border-gray-200/90 text-gray-900 shadow-md hover:border-gray-300'
                        }`}
                        style={{
                          animation: `feature-card-bob-${(node.index % 4) + 1} ${5.5 + (node.index % 3) * 0.8}s ease-in-out infinite ${(node.index * 0.6).toFixed(1)}s`,
                        }}
                      >
                        {showIcons && (
                          <div
                            className="h-10 w-10 sm:h-11 sm:w-11 rounded-xl flex items-center justify-center shrink-0 shadow-2xs transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6"
                            style={{
                              backgroundColor: hexToRgba(node.itemColor, isDark ? 0.2 : 0.12),
                              color: node.itemColor,
                            }}
                          >
                            <NodeIcon className="h-5 w-5 sm:h-6 sm:w-6" />
                          </div>
                        )}
                        <div className="text-start min-w-0 flex-1">
                          <h4 className="text-xs sm:text-sm font-bold text-gray-900 dark:text-gray-100 leading-tight">
                            {node.feature.title}
                          </h4>
                          <p className="text-[11px] sm:text-xs text-gray-500 dark:text-gray-400 leading-snug mt-0.5 line-clamp-2">
                            {node.feature.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Mobile & Tablet Connected Stack (< lg) */}
              <div className={`lg:hidden w-full max-w-lg mx-auto space-y-6 sm:space-y-8 transition-all duration-700 delay-200 ease-out ${
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
              }`}>
                {/* Central Hub Card with Breathing Animation */}
                <div className="flex justify-center">
                  <div
                    className={`w-36 h-36 sm:w-40 sm:h-40 rounded-full p-2 shadow-xl transition-all duration-700 delay-300 ease-out ${
                      isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
                    }`}
                    style={{
                      background: isSolid
                        ? `linear-gradient(135deg, ${primaryColor}, ${deriveHarmoniousColor(primaryColor, 35, 0.05)})`
                        : `linear-gradient(135deg, ${primaryColor}, ${secondaryColor || deriveHarmoniousColor(primaryColor, 35, 0.05)})`,
                      boxShadow: `0 14px 35px -8px ${hexToRgba(primaryColor, 0.45)}`,
                      animation: 'feature-hub-breathe 4s ease-in-out infinite',
                    }}
                  >
                    <div className="w-full h-full rounded-full bg-white dark:bg-gray-900 flex flex-col items-center justify-center p-3 text-center border-2 border-white/50 dark:border-gray-800 shadow-inner">
                      {hubLogoUrl ? (
                        <img
                          src={hubLogoUrl}
                          alt={companyName}
                          className="h-9 sm:h-10 w-auto max-w-[90px] object-contain mb-1"
                        />
                      ) : (
                        <div
                          className="h-10 w-10 rounded-2xl flex items-center justify-center mb-1 text-white shadow-md"
                          style={{
                            background: `linear-gradient(135deg, ${primaryColor}, ${safeSecondary})`,
                          }}
                        >
                          <Sparkles className="h-5 w-5" />
                        </div>
                      )}
                      <div className="text-xs sm:text-sm font-black text-gray-900 dark:text-gray-100 leading-tight truncate max-w-[100px]">
                        {companyName}
                      </div>
                      <div className="text-[10px] text-gray-500 dark:text-gray-400 font-medium mt-0.5">
                        {t('One platform')}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Connected Grid of Capabilities */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  {dynamicEcosystemNodes.map((node) => {
                    const NodeIcon = iconMap[node.feature.icon] || Sparkles;
                    return (
                      <div
                        key={node.index}
                        className={`flex items-center gap-3 p-3.5 sm:p-4 rounded-2xl border transition-all duration-700 ease-out hover:shadow-md ${
                          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                        } ${
                          isDark
                            ? 'bg-gray-900/95 border-gray-800 text-gray-100 shadow-md shadow-black/20'
                            : 'bg-white/95 border-gray-200/90 text-gray-900 shadow-xs'
                        }`}
                        style={{
                          transitionDelay: `${300 + node.index * 70}ms`,
                        }}
                      >
                        {showIcons && (
                          <div
                            className="h-10 w-10 sm:h-11 sm:w-11 rounded-xl flex items-center justify-center shrink-0 shadow-2xs"
                            style={{
                              backgroundColor: hexToRgba(node.itemColor, isDark ? 0.2 : 0.12),
                              color: node.itemColor,
                            }}
                          >
                            <NodeIcon className="h-5 w-5 sm:h-6 sm:w-6" />
                          </div>
                        )}
                        <div className="text-start min-w-0 flex-1">
                          <h4 className="text-xs sm:text-sm font-bold text-gray-900 dark:text-gray-100 leading-tight">
                            {node.feature.title}
                          </h4>
                          <p className="text-[11px] sm:text-xs text-gray-500 dark:text-gray-400 leading-snug mt-0.5 line-clamp-2">
                            {node.feature.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
