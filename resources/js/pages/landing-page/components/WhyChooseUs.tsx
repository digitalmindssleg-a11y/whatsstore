import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
  Clock,
  Users,
  Zap,
  CheckCircle2,
  Star,
  Shield,
  Heart,
  Award,
  Layers,
  BarChart,
  Sparkles,
  TrendingUp,
  ArrowRight,
  Store,
  DollarSign,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useScrollAnimation } from '../../../hooks/useScrollAnimation';
import { isDemoMode, getCookie, isUserRegistrationEnabled } from '@/utils/helpers';

interface ReasonItem {
  title: string;
  description: string;
  icon: string;
}

interface StatItem {
  value: string;
  label: string;
  color?: string;
}

interface WhyChooseUsProps {
  brandColor?: string;
  settings: any;
  sectionData: {
    title?: string;
    subtitle?: string;
    reasons?: ReasonItem[];
    stats?: StatItem[];
    stats_title?: string;
    stats_subtitle?: string;
    cta_title?: string;
    cta_subtitle?: string;
    cta_button_text?: string;
    cta_button_link?: string;
    bg_type?: 'solid' | 'gradient' | string;
    gradient_direction?: 'vertical' | 'horizontal' | string;
    bg_shape?: 'none' | 'square' | 'circle' | 'pentagon' | 'dots' | 'strips' | string;
    [key: string]: any;
  };
}

// Icon mapping for dynamic icons
const iconMap: Record<string, React.ComponentType<any>> = {
  'clock': Clock,
  'users': Users,
  'zap': Zap,
  'check-circle': CheckCircle2,
  'check': CheckCircle2,
  'star': Star,
  'shield': Shield,
  'heart': Heart,
  'award': Award,
  'layers': Layers,
  'bar-chart': BarChart,
  'bar-chart-2': BarChart,
  'sparkles': Sparkles,
  'trending-up': TrendingUp,
  'store': Store,
  'stores': Store,
  'money': DollarSign,
  'dollar-sign': DollarSign,
  'shield-check': ShieldCheck,
  'smartphone': Smartphone,
};

export default function WhyChooseUs({ settings, sectionData, brandColor = '#10b77f' }: WhyChooseUsProps) {
  const { t } = useTranslation();
  const { ref, isVisible } = useScrollAnimation(0.08);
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
  const showGetStarted = isUserRegistrationEnabled();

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

  // Modern default reasons for WhatsStore SaaS
  const defaultReasons: ReasonItem[] = [
    {
      icon: 'layers',
      title: t('All-in-One Multi-Store Solution'),
      description: t('Manage multiple digital stores, product variants, inventory, and customer orders from a single intuitive dashboard with zero friction.'),
    },
    {
      icon: 'clock',
      title: t('Time-Saving WhatsApp Selling'),
      description: t('Turn WhatsApp into a high-converting automated sales channel with instant cart messaging and 1-click customer checkout.'),
    },
    {
      icon: 'bar-chart',
      title: t('Data-Driven eCommerce Insights'),
      description: t('Empower your business with real-time sales analytics, top-performing product trends, and revenue growth metrics.'),
    },
    {
      icon: 'shield',
      title: t('Secure & Enterprise-Grade'),
      description: t('Bank-grade payment security, 30+ global gateways, SSL encryption, and 99.9% uptime reliability.'),
    },
  ];

  const defaultStats: StatItem[] = [
    { value: '15K+', label: t('Active Stores Powered'), color: '#3b82f6' },
    { value: '120K+', label: t('Orders Processed'), color: '#10b981' },
    { value: '99%', label: t('Customer Satisfaction'), color: '#f59e0b' },
    { value: '3x', label: t('Faster Order Conversions'), color: '#8b5cf6' },
  ];

  const resolveStatColor = (color?: string, fallbackIndex: number = 0): string => {
    if (!color) return reasonPalette[fallbackIndex % reasonPalette.length];
    const trimmed = color.trim().toLowerCase();
    const colorMap: Record<string, string> = {
      blue: '#3b82f6',
      green: '#10b981',
      purple: '#8b5cf6',
      orange: '#f59e0b',
      red: '#ef4444',
      yellow: '#eab308',
      cyan: '#06b6d4',
      indigo: '#6366f1',
      pink: '#ec4899',
      emerald: '#10b77f',
    };
    if (colorMap[trimmed]) return colorMap[trimmed];
    if (trimmed.startsWith('#') || trimmed.startsWith('rgb')) return color;
    return reasonPalette[fallbackIndex % reasonPalette.length];
  };

  const reasons = (Array.isArray(sectionData?.reasons) && sectionData.reasons.length > 0)
    ? sectionData.reasons
    : defaultReasons;

  const stats = (Array.isArray(sectionData?.stats) && sectionData.stats.length > 0)
    ? sectionData.stats
    : defaultStats;

  const renderFormattedTitle = (rawTitle?: string) => {
    const defaultText = t('Why Choose WhatsStore ?');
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

  const reasonPalette = [
    primaryColor,
    secondaryColor,
    accentColor
  ];

  return (
    <section
      id="why-choose-us"
      className="relative py-16 sm:py-20 lg:py-28 overflow-hidden select-none bg-transparent"
      style={getBackgroundStyle()}
      ref={ref}
    >
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-10 sm:gap-14 lg:gap-16 items-center">
          {/* Left Column: Reasons Showcase */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-8 text-start">

            <h2
              className={`text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-[1.15] text-gray-900 dark:text-gray-100 transition-all duration-700 delay-100 ease-out ${
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
              }`}
            >
              {renderFormattedTitle(sectionData.title)}
            </h2>

            <p
              className={`text-base sm:text-lg md:text-xl text-gray-600 dark:text-gray-400 font-normal leading-relaxed max-w-2xl transition-all duration-700 delay-200 ease-out ${
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
              }`}
            >
              {sectionData.subtitle || t('Smart, simple, and powerful eCommerce solutions for every growing merchant. Transform how you sell online with seamless multi-store management and WhatsApp ordering.')}
            </p>

            {/* Reasons List */}
            <div className="space-y-4 sm:space-y-5 pt-2">
              {reasons.map((reason, index) => {
                const IconComponent = iconMap[reason.icon] || CheckCircle2;
                const itemColor = isSolid ? primaryColor : reasonPalette[index % reasonPalette.length];

                return (
                  <div
                    key={index}
                    className={`group relative overflow-hidden rounded-2xl p-4 sm:p-5 border transition-all duration-700 ease-out hover:-translate-y-1 hover:shadow-xl ${
                      isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                    } ${
                      isDark
                        ? 'border-gray-800 bg-gray-900/90 hover:border-gray-700 shadow-md shadow-black/20'
                        : 'border-gray-200/90 bg-white/90 hover:border-gray-300 shadow-xs'
                    }`}
                    style={{
                      transitionDelay: `${150 + index * 80}ms`,
                    }}
                  >
                    {/* Ambient Glow on Hover (gradient mode only) */}
                    {bgType === 'gradient' && (
                      <div
                        className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none -z-10 blur-lg"
                        style={{
                          background: `radial-gradient(circle at left, ${hexToRgba(itemColor, 0.18)} 0%, transparent 60%)`,
                        }}
                      />
                    )}

                    <div className="flex items-start gap-4">
                      {/* Icon Container */}
                      <div
                        className="h-11 w-11 sm:h-12 sm:w-12 rounded-xl flex items-center justify-center shrink-0 shadow-2xs transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6"
                        style={{
                          backgroundColor: hexToRgba(itemColor, isDark ? 0.2 : 0.12),
                          color: itemColor,
                        }}
                      >
                        <IconComponent className="h-5 w-5 sm:h-6 sm:w-6" />
                      </div>

                      {/* Content */}
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base sm:text-lg font-bold tracking-tight text-gray-900 dark:text-gray-100 mb-1">
                          {reason.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                          {reason.description}
                        </p>
                      </div>
                    </div>

                    {/* Bottom Accent Line */}
                    <div
                      className="absolute bottom-0 start-0 h-0.5 w-0 group-hover:w-full transition-all duration-500 rounded-full"
                      style={{ backgroundColor: itemColor }}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: High-Impact Metric Showcase & CTA */}
          <div className="lg:col-span-5 space-y-6">
            <div
              className={`relative overflow-hidden rounded-2xl sm:rounded-3xl border p-6 sm:p-8 backdrop-blur-md shadow-2xl transition-all duration-1000 delay-300 ease-out ${
                isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-[0.98]'
              } ${
                isDark
                  ? 'border-gray-800 bg-gray-900/95 shadow-black/60'
                  : 'border-gray-200/90 bg-white/95 shadow-gray-300/40'
              }`}
            >
              {/* Ambient Glow inside card (gradient mode) */}
              {bgType === 'gradient' && (
                <div
                  className="absolute -top-20 -right-20 w-64 h-64 rounded-full opacity-25 dark:opacity-20 blur-3xl pointer-events-none"
                  style={{
                    background: `radial-gradient(circle, ${primaryColor} 0%, transparent 70%)`,
                  }}
                />
              )}

              {/* Stats Header */}
              <div className="text-start mb-6 sm:mb-8">
                <h3 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-gray-100 tracking-tight">
                  {sectionData.stats_title || t('Trusted by Industry Leaders')}
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1 leading-relaxed font-normal">
                  {sectionData.stats_subtitle || t('Join thousands of growing merchants scaling their online stores effortlessly.')}
                </p>
              </div>

              {/* Stat Counters 2x2 Grid */}
              <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
                {stats.map((stat, index) => {
                  const statColor = resolveStatColor(stat.color, index);

                  return (
                    <div
                      key={index}
                      className={`group relative overflow-hidden rounded-xl sm:rounded-2xl p-4 sm:p-5 border transition-all duration-300 hover:-translate-y-1 hover:shadow-md text-start ${
                        isDark
                          ? 'border-gray-800 bg-gray-950/60 hover:border-gray-700'
                          : 'border-gray-200/80 bg-gray-50/70 hover:border-gray-300'
                      }`}
                    >
                      {/* Ambient Soft Glow on Hover */}
                      <div
                        className="absolute inset-0 rounded-xl sm:rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none -z-10 blur-md"
                        style={{
                          background: `radial-gradient(circle at top, ${hexToRgba(statColor, 0.15)} 0%, transparent 70%)`,
                        }}
                      />

                      <div className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-none mb-1.5">
                        <span
                          className="inline-block"
                          style={{ color: statColor }}
                        >
                          {stat.value}
                        </span>
                      </div>
                      <div className="text-xs sm:text-sm font-semibold text-gray-600 dark:text-gray-300 line-clamp-1">
                        {stat.label}
                      </div>

                      {/* Micro Progress Bar */}
                      <div className="mt-3 h-1 w-10 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-800">
                        <div
                          className="h-full rounded-full transition-all duration-500 group-hover:w-full w-3/5"
                          style={{ backgroundColor: statColor }}
                        />
                      </div>

                      {/* Bottom Accent Glow Stripe */}
                      <div
                        className="absolute bottom-0 start-0 h-0.5 w-0 group-hover:w-full transition-all duration-500 rounded-full"
                        style={{ backgroundColor: statColor }}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Integrated Call to Action Banner */}
              <div
                className="mt-6 sm:mt-8 p-5 sm:p-6 rounded-xl sm:rounded-2xl relative overflow-hidden text-start shadow-lg"
                style={{
                  background: isSolid
                    ? primaryColor
                    : `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
                  color: '#ffffff',
                }}
              >
                <div className="relative z-10 space-y-2">
                  <div className="text-base sm:text-lg font-bold leading-tight">
                    {sectionData.cta_title || t('Ready to get started?')}
                  </div>
                  <p className="text-xs sm:text-sm text-white/90 leading-relaxed font-normal">
                    {sectionData.cta_subtitle || t('Join thousands of satisfied merchants growing their sales with WhatsStore today.')}
                  </p>
                  {showGetStarted && (
                    <div className="pt-2">
                      <Link
                        href={route('register')}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold bg-white text-gray-900 shadow-md hover:bg-gray-100 transition-all duration-300 hover:scale-[1.02] active:scale-95 cursor-pointer"
                      >
                        <span>{sectionData.cta_button_text || t('Get Started Now')}</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 hover:translate-x-1 rtl:hover:-translate-x-1" />
                      </Link>
                    </div>
                  )}
                </div>

                {/* Ambient Shimmer Sweep on CTA */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
                  <div
                    className="w-1/2 h-full opacity-20 bg-linear-to-r from-transparent via-white to-transparent skew-x-12"
                    style={{ animation: 'why-shimmer-sweep 4s ease-in-out infinite' }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}