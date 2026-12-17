import React, { useRef, useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';
import {
  Target,
  Heart,
  Award,
  Lightbulb,
  Star,
  Shield,
  Users,
  Zap,
  Sparkles,
  CheckCircle2,
  TrendingUp,
  Globe,
  Clock,
  Compass,
  Smile,
  Layers,
  ShieldCheck,
  Briefcase,
  Activity,
  Cpu,
  Lock,
  ArrowUpRight,
  Check,
  ShoppingBag,
  Store,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useScrollAnimation } from '../../../hooks/useScrollAnimation';
import { getImagePath, isDemoMode, getCookie } from '@/utils/helpers';

interface StatItem {
  value: string;
  label: string;
  color?: string;
}

interface ValueItem {
  title: string;
  description: string;
  icon: string;
  color?: string;
}

interface AboutUsProps {
  brandColor?: string;
  settings: any;
  sectionData: {
    title?: string;
    description?: string;
    badge_text?: string;
    story_title?: string;
    story_highlight?: string;
    story_content?: string;
    layout?: 'image-left' | 'image-right' | 'centered' | 'bento' | string;
    image_position?: 'left' | 'right' | 'background' | string;
    image?: string;
    background_color?: string;
    stats?: StatItem[];
    values?: ValueItem[];
    values_title?: string;
    values_subtitle?: string;
    image_title?: string;
    image_subtitle?: string;
    image_icon?: string;
    parallax?: boolean;
    bg_type?: 'solid' | 'gradient' | string;
    gradient_direction?: 'vertical' | 'horizontal' | string;
    bg_shape?: 'none' | 'square' | 'circle' | 'pentagon' | 'dots' | 'strips' | string;
    [key: string]: any;
  };
}

// Icon mapping for dynamic icons
const iconMap: Record<string, React.ComponentType<any>> = {
  'target': Target,
  'heart': Heart,
  'award': Award,
  'lightbulb': Lightbulb,
  'star': Star,
  'shield': Shield,
  'users': Users,
  'zap': Zap,
  'sparkles': Sparkles,
  'check-circle': CheckCircle2,
  'trending-up': TrendingUp,
  'globe': Globe,
  'clock': Clock,
  'compass': Compass,
  'smile': Smile,
  'layers': Layers,
  'shield-check': ShieldCheck,
  'briefcase': Briefcase,
  'activity': Activity,
  'cpu': Cpu,
  'shopping-bag': ShoppingBag,
  'store': Store,
};

export default function AboutUs({ settings, sectionData, brandColor = '#10b77f' }: AboutUsProps) {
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

  const getImageUrl = (path?: string) => {
    if (!path) return null;
    return getImagePath(path);
  };

  const sectionImage = sectionData?.image ? getImageUrl(sectionData.image) : null;
  const layout = sectionData.layout || 'image-right';
  const isBackground = sectionData.is_background === true || sectionData.image_position === 'background';
  const imagePosition = isBackground ? 'background' : (sectionData.image_position || 'right');
  const parallax = sectionData.parallax === true;

  const parallaxRef = useRef<HTMLDivElement>(null);
  const [parallaxOffset, setParallaxOffset] = useState(0);

  useEffect(() => {
    if (!parallax || !sectionImage) return;
    const handleScroll = () => {
      if (!parallaxRef.current) return;
      const rect = parallaxRef.current.getBoundingClientRect();
      const center = rect.top + rect.height / 2 - window.innerHeight / 2;
      setParallaxOffset(center * 0.15);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [parallax, sectionImage]);

  const valuePalette = [
    primaryColor,
    secondaryColor,
    accentColor,
    '#3b82f6',
    '#10b981',
    '#f59e0b',
    '#8b5cf6',
    '#06b6d4',
  ];

  const defaultValues: ValueItem[] = [
    {
      icon: 'target',
      title: t('Our Mission'),
      description: t('To empower entrepreneurs and businesses with intuitive, multi-store eCommerce solutions seamlessly integrated with WhatsApp selling.'),
    },
    {
      icon: 'heart',
      title: t('Our Values'),
      description: t('We prioritize merchant success, user-friendly simplicity, and continuous innovation across every shopping touchpoint.'),
    },
    {
      icon: 'award',
      title: t('Our Commitment'),
      description: t('Providing high-uptime store infrastructure, fast mobile checkouts, and dedicated 24/7 support to help merchants scale.'),
    },
    {
      icon: 'lightbulb',
      title: t('Our Vision'),
      description: t('A future where every entrepreneur effortlessly launches multiple digital storefronts and sells via conversational commerce.'),
    },
  ];

  const defaultStats: StatItem[] = [
    { value: '5+ Years', label: t('eCommerce Experience'), color: '#10b77f' },
    { value: '15K+', label: t('Active Stores'), color: '#3b82f6' },
    { value: '120K+', label: t('Orders Processed'), color: '#8b5cf6' },
  ];

  const values = (Array.isArray(sectionData?.values) && sectionData.values.length > 0)
    ? sectionData.values
    : defaultValues;

  const stats = (Array.isArray(sectionData?.stats) && sectionData.stats.length > 0)
    ? sectionData.stats
    : defaultStats;

  const resolveStatColor = (color?: string, fallbackIndex: number = 0): string => {
    if (!color) return valuePalette[fallbackIndex % valuePalette.length];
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
    return valuePalette[fallbackIndex % valuePalette.length];
  };

  const renderFormattedTitle = (rawTitle?: string) => {
    const defaultText = t('About WhatsStore');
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
            backgroundImage: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
          }}
        >
          {titleText}
        </span>
      );
    }

    const highlightWords = words.slice(0, 2).join(' ');
    const remainingWords = words.slice(2).join(' ');

    return (
      <>
        {bgType === 'solid' ? (
          <span style={{ color: primaryColor }} className="inline-block">
            {highlightWords}
          </span>
        ) : (
          <span
            className="bg-clip-text text-transparent inline-block"
            style={{
              backgroundImage: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
            }}
          >
            {highlightWords}
          </span>
        )}{' '}
        <span className="text-gray-900 dark:text-gray-100">{remainingWords}</span>
      </>
    );
  };

  const getBackgroundStyle = () => {
    if (sectionData?.background_color && sectionData.background_color !== '#f9fafb' && sectionData.background_color !== '#ffffff') {
      return { backgroundColor: sectionData.background_color };
    }
    return undefined;
  };

  // Modern luxury visual showcase frame
  const ImageBlock = () => {
    return (
      <div className="relative group mx-auto w-full max-w-xl lg:max-w-none">
        {/* Ambient atmospheric backlight */}
        <div
          className="absolute -inset-4 sm:-inset-6 rounded-3xl opacity-35 dark:opacity-25 blur-2xl transition-all duration-700 group-hover:opacity-55 pointer-events-none -z-10"
          style={{
            background: `radial-gradient(circle at center, ${primaryColor} 0%, ${secondaryColor} 65%, transparent 100%)`,
          }}
        />

        {/* Master Window Frame */}
        <div
          className={`relative overflow-hidden rounded-2xl sm:rounded-3xl border transition-all duration-500 hover:shadow-2xl ${
            isDark
              ? 'border-gray-800 bg-gray-900/90 shadow-2xl shadow-black/40'
              : 'border-gray-200/90 bg-white/95 shadow-xl'
          }`}
        >

          {/* Frame Body Content */}
          {sectionImage ? (
            <div className="relative p-2 sm:p-3 bg-gray-100/40 dark:bg-gray-950/40">
              <div className="relative w-full overflow-hidden rounded-xl sm:rounded-2xl bg-gray-100/50 dark:bg-gray-800/50 shadow-inner flex items-center justify-center">
                <img
                  src={sectionImage}
                  alt={sectionData.title || ''}
                  className="w-full h-auto max-h-[550px] object-contain block transition-transform duration-700 group-hover:scale-[1.01]"
                  style={parallax ? { transform: `translateY(${parallaxOffset}px)`, transition: 'transform 0.1s linear' } : undefined}
                />
              </div>

              {/* Floating Interactive Glass Badge */}
              {(sectionData.image_title || sectionData.image_subtitle) && (
                <div
                  className="absolute bottom-5 start-5 z-20 flex items-center gap-3 px-4 py-2.5 rounded-2xl border backdrop-blur-md shadow-xl transition-transform duration-300 group-hover:translate-y-[-2px]"
                  style={{
                    borderColor: hexToRgba(primaryColor, isDark ? 0.35 : 0.25),
                    backgroundColor: isDark ? 'rgba(15, 23, 42, 0.90)' : 'rgba(255, 255, 255, 0.94)',
                  }}
                >
                  <div
                    className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0 shadow-xs"
                    style={{
                      backgroundColor: hexToRgba(primaryColor, 0.15),
                      color: primaryColor,
                    }}
                  >
                    {sectionData.image_icon ? (
                      <span className="text-base">{sectionData.image_icon}</span>
                    ) : (
                      <Sparkles className="h-5 w-5" />
                    )}
                  </div>
                  <div className="text-start">
                    {sectionData.image_title && (
                      <div className="text-xs font-bold text-gray-900 dark:text-gray-100">
                        {sectionData.image_title}
                      </div>
                    )}
                    {sectionData.image_subtitle && (
                      <div className="text-[11px] text-gray-500 dark:text-gray-400">
                        {sectionData.image_subtitle}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Interactive Simulated Modern Platform Blueprint */
            <div className="relative p-6 sm:p-8 bg-gray-50/50 dark:bg-gray-950/50">
              {/* Internal Accent Glow */}
              <div
                className="absolute inset-0 opacity-20 blur-2xl pointer-events-none"
                style={{
                  background: `radial-gradient(circle at 60% 40%, ${primaryColor} 0%, transparent 60%)`,
                }}
              />

              {/* Mini Platform KPI Dashboard preview */}
              <div className="relative space-y-4">
                {/* Metric Summary row */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl border border-gray-200/80 dark:border-gray-800 bg-white/90 dark:bg-gray-900/90 shadow-xs">
                    <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                      <span>{t('Order Conversion')}</span>
                      <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                    </div>
                    <div className="text-lg sm:text-xl font-black text-gray-900 dark:text-gray-100">
                      98.6%
                    </div>
                    <div className="mt-2 h-1 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: '92%', backgroundColor: primaryColor }}
                      />
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl border border-gray-200/80 dark:border-gray-800 bg-white/90 dark:bg-gray-900/90 shadow-xs">
                    <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                      <span>{t('WhatsApp Orders')}</span>
                      <CheckCircle2 className="h-3.5 w-3.5 text-blue-500" />
                    </div>
                    <div className="text-lg sm:text-xl font-black text-gray-900 dark:text-gray-100">
                      100%
                    </div>
                    <div className="mt-2 h-1 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: '100%', backgroundColor: secondaryColor }}
                      />
                    </div>
                  </div>
                </div>

                {/* Simulated Wave Sparkline Card */}
                <div className="p-4 rounded-xl border border-gray-200/80 dark:border-gray-800 bg-white/90 dark:bg-gray-900/90 shadow-xs">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <ShoppingBag className="h-4 w-4" style={{ color: primaryColor }} />
                      <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
                        {t('Store Sales Growth Stream')}
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-md">
                      +28.4%
                    </span>
                  </div>

                  {/* SVG Wave Line */}
                  <div className="h-20 w-full">
                    <svg viewBox="0 0 300 80" className="w-full h-full overflow-visible" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="aboutChartGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={primaryColor} stopOpacity="0.3" />
                          <stop offset="100%" stopColor={primaryColor} stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M0,60 C40,55 70,30 110,40 C150,50 180,15 220,25 C260,35 280,10 300,15 L300,80 L0,80 Z"
                        fill="url(#aboutChartGrad)"
                      />
                      <path
                        d="M0,60 C40,55 70,30 110,40 C150,50 180,15 220,25 C260,35 280,10 300,15"
                        fill="none"
                        stroke={primaryColor}
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      <circle cx="220" cy="25" r="4" fill={primaryColor} className="animate-ping" opacity="0.75" />
                      <circle cx="220" cy="25" r="3" fill={primaryColor} />
                    </svg>
                  </div>
                </div>

                {/* Floating Interactive Badge Card */}
                <div
                  className="flex items-center gap-3.5 p-3.5 rounded-2xl border backdrop-blur-md shadow-md"
                  style={{
                    borderColor: hexToRgba(primaryColor, isDark ? 0.35 : 0.25),
                    backgroundColor: isDark ? 'rgba(15, 23, 42, 0.85)' : 'rgba(255, 255, 255, 0.95)',
                  }}
                >
                  <div
                    className="h-11 w-11 rounded-xl flex items-center justify-center shrink-0 shadow-xs"
                    style={{
                      backgroundColor: hexToRgba(primaryColor, 0.15),
                      color: primaryColor,
                    }}
                  >
                    {sectionData.image_icon ? (
                      <span className="text-lg">{sectionData.image_icon}</span>
                    ) : (
                      <Sparkles className="h-5 w-5" />
                    )}
                  </div>
                  <div className="text-start min-w-0 flex-1">
                    <div className="text-xs sm:text-sm font-bold text-gray-900 dark:text-gray-100 truncate">
                      {sectionData.image_title || t('Built for Modern Merchants')}
                    </div>
                    <div className="text-[11px] sm:text-xs text-gray-500 dark:text-gray-400 truncate">
                      {sectionData.image_subtitle || t('Instant multi-store setup & seamless WhatsApp commerce.')}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Reusable Story narrative and dynamic metrics block
  const TextBlock = ({ centered = false }: { centered?: boolean }) => {
    const rawContent = sectionData.story_content;
    const storyParagraphs = rawContent
      ? rawContent.split('\n').filter((p) => p.trim().length > 0)
      : [];

    return (
      <div className={centered ? 'text-center max-w-3xl mx-auto' : 'text-start'}>
        {/* Story Headline */}
        {sectionData.story_title && (
          <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-gray-900 dark:text-gray-100 leading-tight mb-5">
            {sectionData.story_title}
          </h3>
        )}

        {/* Optional Story Highlight / Callout Tagline */}
        {sectionData.story_highlight && (
          <div
            className={`p-4 sm:p-5 rounded-2xl border-s-4 mb-6 backdrop-blur-sm transition-all ${
              isDark
                ? 'bg-gray-900/60 border-gray-800'
                : 'bg-gray-50/80 border-gray-200'
            }`}
            style={{ borderInlineStartColor: primaryColor }}
          >
            <p className="text-sm sm:text-base font-semibold text-gray-800 dark:text-gray-200 italic leading-relaxed">
              "{sectionData.story_highlight}"
            </p>
          </div>
        )}

        {/* Narrative Paragraphs */}
        {storyParagraphs.length > 0 && (
          <div className="space-y-4 mb-8 text-base sm:text-lg text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            {storyParagraphs.map((para, i) => (
              <p
                key={i}
                className={i === 0 ? 'text-lg sm:text-xl font-medium text-gray-700 dark:text-gray-200' : ''}
              >
                {para}
              </p>
            ))}
          </div>
        )}

        {/* Dynamic Metric Cards Grid */}
        {stats.length > 0 && (
          <div className={`grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-4 ${centered ? 'max-w-2xl mx-auto justify-center' : ''}`}>
            {stats.map((stat, index) => {
              const statColor = resolveStatColor(stat.color, index);

              return (
                <div
                  key={index}
                  className={`group relative overflow-hidden rounded-2xl p-4 sm:p-5 border transition-all duration-300 hover:-translate-y-1 hover:shadow-lg text-start ${
                    isDark
                      ? 'border-gray-800 bg-gray-900/90 hover:border-gray-700 shadow-md shadow-black/20'
                      : 'border-gray-200/90 bg-white/95 hover:border-gray-300 shadow-xs'
                  }`}
                >
                  {/* Ambient soft glow on hover */}
                  <div
                    className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none -z-10 blur-md"
                    style={{
                      background: `radial-gradient(circle at top, ${hexToRgba(statColor, 0.15)} 0%, transparent 70%)`,
                    }}
                  />

                  <div className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-none mb-1.5">
                    <span className="inline-block" style={{ color: statColor }}>
                      {stat.value}
                    </span>
                  </div>

                  <div className="text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300 line-clamp-1">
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
        )}
      </div>
    );
  };

  // Modern Bento Grid Layout
  const renderBentoLayout = () => {
    return (
      <div className="space-y-6 sm:space-y-8 mb-12 sm:mb-16 lg:mb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
          {/* Bento Story Tile */}
          <div
            className={`lg:col-span-7 rounded-3xl p-6 sm:p-8 lg:p-10 border flex flex-col justify-between ${
              isDark
                ? 'border-gray-800 bg-gray-900/80 shadow-xl shadow-black/20'
                : 'border-gray-200/90 bg-white/90 shadow-md'
            }`}
          >
            <div>
              {sectionData.story_title && (
                <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-gray-900 dark:text-gray-100 leading-tight mb-4">
                  {sectionData.story_title}
                </h3>
              )}

              {sectionData.story_highlight && (
                <div
                  className="p-4 rounded-xl border-s-4 mb-5 text-sm sm:text-base font-semibold italic text-gray-800 dark:text-gray-200 bg-gray-50/70 dark:bg-gray-800/40"
                  style={{ borderInlineStartColor: primaryColor }}
                >
                  "{sectionData.story_highlight}"
                </div>
              )}

              {sectionData.story_content && (
                <p className="text-base sm:text-lg text-gray-600 dark:text-gray-400 leading-relaxed font-normal mb-6">
                  {sectionData.story_content}
                </p>
              )}
            </div>
          </div>

          {/* Bento Visual Frame Tile */}
          <div className="lg:col-span-5 flex items-center">
            <ImageBlock />
          </div>
        </div>

        {/* Bento Stats Row */}
        {stats.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            {stats.map((stat, index) => {
              const statColor = resolveStatColor(stat.color, index);

              return (
                <div
                  key={index}
                  className={`group relative overflow-hidden rounded-2xl sm:rounded-3xl p-6 border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
                    isDark
                      ? 'border-gray-800 bg-gray-900/85 hover:border-gray-700 shadow-md'
                      : 'border-gray-200/90 bg-white/90 hover:border-gray-300 shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-mono font-bold tracking-wider text-gray-400">
                      0{index + 1}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-gray-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 " />
                  </div>

                  <div className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-none mb-2" style={{ color: statColor }}>
                    {stat.value}
                  </div>

                  <div className="text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300">
                    {stat.label}
                  </div>

                  <div className="mt-4 h-1.5 w-full rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800">
                    <div
                      className="h-full rounded-full transition-all duration-700 group-hover:w-full"
                      style={{ width: `${65 + index * 12}%`, backgroundColor: statColor }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  // Render the story section based on layout + image_position
  const renderStorySection = () => {
    // bento layout
    if (layout === 'bento') {
      return renderBentoLayout();
    }

    // centered layout
    if (layout === 'centered') {
      if (imagePosition === 'background' && sectionImage) {
        return (
          <div ref={parallaxRef} className="relative rounded-2xl sm:rounded-3xl overflow-hidden mb-12 sm:mb-16 shadow-2xl border border-gray-200/80 dark:border-gray-800/80">
            <img
              src={sectionImage}
              alt={sectionData.title || ''}
              className="w-full h-96 sm:h-[450px] object-cover"
              style={parallax ? { transform: `translateY(${parallaxOffset}px)`, transition: 'transform 0.1s linear', height: '115%', top: '-7%', position: 'relative' } : undefined}
            />
            <div className="absolute inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center p-6 sm:p-10">
              <div className="text-center text-white max-w-3xl">
                {sectionData.story_title && (
                  <h3 className="text-2xl sm:text-3xl md:text-4xl font-black mb-4 tracking-tight leading-tight">
                    {sectionData.story_title}
                  </h3>
                )}
                {sectionData.story_content && (
                  <div className="mb-8 leading-relaxed opacity-90 text-sm sm:text-base max-w-2xl mx-auto">
                    {sectionData.story_content}
                  </div>
                )}
                {stats.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-xl mx-auto">
                    {stats.map((stat, index) => {
                      const statColor = resolveStatColor(stat.color, index);
                      return (
                        <div key={index} className="p-4 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-center">
                          <div className="text-2xl sm:text-3xl font-black text-white" style={{ color: statColor }}>{stat.value}</div>
                          <div className="text-xs text-white/80 font-medium mt-0.5">{stat.label}</div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      }

      return (
        <div className="space-y-12 sm:space-y-16 mb-12 sm:mb-16 lg:mb-20">
          <TextBlock centered />
          <div className="max-w-4xl mx-auto">
            <ImageBlock />
          </div>
        </div>
      );
    }

    // image-left layout: Visual on Left, Content on Right
    if (layout === 'image-left') {
      return (
        <div className="grid lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-16 items-center mb-12 sm:mb-16 lg:mb-20">
          <div className="lg:col-span-6">
            <ImageBlock />
          </div>
          <div className="lg:col-span-6">
            <TextBlock />
          </div>
        </div>
      );
    }

    // image-right layout (default): Content on Left, Visual on Right
    return (
      <div className="grid lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-16 items-center mb-12 sm:mb-16 lg:mb-20">
        <div className="lg:col-span-6">
          <TextBlock />
        </div>
        <div className="lg:col-span-6">
          <ImageBlock />
        </div>
      </div>
    );
  };

  return (
    <section
      id="about"
      className="relative py-16 sm:py-20 lg:py-28 overflow-hidden select-none bg-transparent"
      style={getBackgroundStyle()}
      ref={ref}
    >
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className={`text-center mb-12 sm:mb-16 lg:mb-20 transition-all duration-700 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          {/* Eyebrow Pill Badge */}
          {sectionData.badge_text && (
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md mb-4 shadow-xs border transition-all duration-300 hover:scale-105"
              style={{
                backgroundColor: hexToRgba(primaryColor, isDark ? 0.15 : 0.08),
                borderColor: hexToRgba(primaryColor, isDark ? 0.35 : 0.25),
                color: primaryColor,
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full animate-ping" style={{ backgroundColor: primaryColor }} />
              <span>{sectionData.badge_text}</span>
            </div>
          )}

          <h2
            className={`text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-[1.12] mb-4 sm:mb-5 text-gray-900 dark:text-gray-100 transition-all duration-700 delay-100 ease-out ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
            }`}
          >
            {renderFormattedTitle(sectionData.title)}
          </h2>

          {sectionData.description && (
            <p
              className={`text-base sm:text-lg md:text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto leading-relaxed font-normal transition-all duration-700 delay-200 ease-out ${
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
              }`}
            >
              {sectionData.description}
            </p>
          )}
        </div>

        {/* Story Section */}
        <div className={`transition-all duration-700 delay-300 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          {renderStorySection()}
        </div>

        {/* Core Values Bento Grid */}
        {values.length > 0 && (
          <div className={`mt-14 sm:mt-20 lg:mt-24 transition-all duration-700 delay-400 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            {/* Values Header (if configured) */}
            {(sectionData.values_title || sectionData.values_subtitle) && (
              <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
                {sectionData.values_title && (
                  <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-gray-900 dark:text-gray-100 mb-3">
                    {sectionData.values_title}
                  </h3>
                )}
                {sectionData.values_subtitle && (
                  <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 font-normal leading-relaxed">
                    {sectionData.values_subtitle}
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              {values.map((value, index) => {
                const IconComponent = iconMap[value.icon] || Target;
                const itemColor = value.color
                  ? (value.color.startsWith('#') ? value.color : resolveStatColor(value.color, index))
                  : (isSolid ? primaryColor : valuePalette[index % valuePalette.length]);

                return (
                  <div
                    key={index}
                    className={`group relative overflow-hidden rounded-2xl sm:rounded-3xl border p-6 sm:p-7 transition-all duration-700 ease-out hover:-translate-y-2 hover:shadow-xl text-start ${
                      isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                    } ${
                      isDark
                        ? 'border-gray-800 bg-gray-900/95 hover:border-gray-700 shadow-lg shadow-black/30'
                        : 'border-gray-200/90 bg-white/95 hover:border-gray-300 shadow-xs'
                    }`}
                    style={{
                      transitionDelay: `${300 + index * 90}ms`,
                    }}
                  >
                    {/* Ambient Soft Glow on Hover (gradient mode only) */}
                    {bgType === 'gradient' && (
                      <div
                        className="absolute inset-0 rounded-2xl sm:rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none -z-10 blur-xl"
                        style={{
                          background: `radial-gradient(circle at top left, ${hexToRgba(itemColor, 0.2)} 0%, transparent 70%)`,
                        }}
                      />
                    )}

                    {/* Top Monospace Index Badge */}
                    <div className="flex items-center justify-between mb-5">
                      <div
                        className="h-12 w-12 sm:h-14 sm:w-14 rounded-2xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:rotate-6 shadow-xs"
                        style={{
                          backgroundColor: hexToRgba(itemColor, isDark ? 0.2 : 0.12),
                          color: itemColor,
                        }}
                      >
                        <IconComponent className="h-6 w-6" />
                      </div>
                    </div>

                    <h4 className="text-lg font-bold tracking-tight text-gray-900 dark:text-gray-100 mb-2 transition-colors duration-200">
                      {value.title}
                    </h4>

                    <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                      {value.description}
                    </p>

                    {/* Bottom Accent Glow Stripe */}
                    <div
                      className="absolute bottom-0 start-0 h-1 w-0 group-hover:w-full transition-all duration-500 rounded-full"
                      style={{ backgroundColor: itemColor }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}