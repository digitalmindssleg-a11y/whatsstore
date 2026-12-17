import React from 'react';
import { useForm, usePage } from '@inertiajs/react';
import { Mail, Send, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from '@/components/custom-toast';
import { Input } from '@/components/ui/input';
import InputError from '@/components/input-error';
import { useScrollAnimation } from '../../../hooks/useScrollAnimation';
import { getCookie, isDemoMode } from '@/utils/helpers';

interface NewsletterSectionProps {
  brandColor?: string;
  flash?: {
    success?: string;
    error?: string;
  };
  settings?: any;
  globalSettings?: any;
  sectionData?: {
    title?: string;
    subtitle?: string;
    privacy_text?: string;
    benefits?: Array<{
      icon?: string;
      title: string;
      description?: string;
    }>;
  };
}

export default function NewsletterSection({
  flash,
  settings,
  sectionData,
  globalSettings: propsGlobalSettings,
  brandColor = '#10b77f',
}: NewsletterSectionProps) {
  const { t } = useTranslation();
  const { ref, isVisible } = useScrollAnimation(0.08);
  const { props } = usePage();
  const globalSettings = propsGlobalSettings || (props as any).globalSettings;

  // Dark mode detection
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

  // Theme primary & secondary colors
  const themeConfig = settings?.config_sections?.theme || {};
  const primaryColor = themeConfig.primary_color || brandColor || '#10b77f';
  const isSolid = String(themeConfig.bg_type || '').toLowerCase() !== 'gradient';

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

    const newH = (((h * 360 + hueShiftDeg) % 360) + 360) % 360;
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

  const secondaryColor =
    themeConfig.secondary_color && themeConfig.secondary_color !== '#8b5cf6'
      ? themeConfig.secondary_color
      : deriveHarmoniousColor(primaryColor, 25, 0.04);

  const hexToRgba = (color: string, alpha: number) => {
    if (!color) return `rgba(16, 183, 127, ${alpha})`;
    if (color.startsWith('rgba')) return color.replace(/[\d\.]+\)$/g, `${alpha})`);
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

  const { data, setData, post, processing, errors, reset } = useForm({
    email: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!globalSettings?.is_demo) {
      toast.loading(t('Subscribing to newsletter...'));
    }

    post(route('landing-page.subscribe'), {
      onSuccess: (page) => {
        reset();
        if (!globalSettings?.is_demo) {
          toast.dismiss();
        }
        if (page.props.flash?.success) {
          toast.success(t(page.props.flash.success));
        } else if (page.props.flash?.error) {
          toast.error(t(page.props.flash.error));
        }
      },
      onError: (errs) => {
        if (!globalSettings?.is_demo) {
          toast.dismiss();
        }
        if (typeof errs === 'string') {
          toast.error(t(errs));
        } else {
          toast.error(
            t('Failed to subscribe: {{errors}}', {
              errors: Object.values(errs).join(', '),
            })
          );
        }
      },
    });
  };

  // Title formatting helper
  const renderFormattedTitle = (rawTitle?: string) => {
    const defaultTitle = t('Stay Updated with WhatsStore');
    const titleText = rawTitle || defaultTitle;
    const words = titleText.trim().split(' ');

    if (words.length <= 2) {
      return isSolid ? (
        <span style={{ color: primaryColor }} className="inline-block">
          {titleText}
        </span>
      ) : (
        <span
          className="bg-clip-text text-transparent inline-block"
          style={{ backgroundImage: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}
        >
          {titleText}
        </span>
      );
    }

    const splitIndex = Math.max(1, words.length - 2);
    const startPart = words.slice(0, splitIndex).join(' ');
    const highlightPart = words.slice(splitIndex).join(' ');

    return (
      <>
        <span>{startPart} </span>
        {isSolid ? (
          <span style={{ color: primaryColor }} className="inline-block">
            {highlightPart}
          </span>
        ) : (
          <span
            className="bg-clip-text text-transparent inline-block"
            style={{ backgroundImage: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}
          >
            {highlightPart}
          </span>
        )}
      </>
    );
  };

  return (
    <section
      id="newsletter"
      className="relative py-16 sm:py-20 lg:py-28 select-none bg-transparent overflow-hidden"
      ref={ref}
    >
      {/* Animations and scoped button hover styles */}
      <style>{`
        @keyframes newsletter-float {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-8px);
          }
        }
        @keyframes newsletter-pulse-glow {
          0%, 100% {
            opacity: 0.18;
            transform: translate(-50%, -50%) scale(1);
          }
          50% {
            opacity: 0.32;
            transform: translate(-50%, -50%) scale(1.08);
          }
        }
        .animate-newsletter-float {
          animation: newsletter-float 3.5s ease-in-out infinite;
        }
        .animate-newsletter-glow {
          animation: newsletter-pulse-glow 5s ease-in-out infinite;
        }
        .newsletter-cta-btn,
        .newsletter-cta-btn:hover,
        .newsletter-cta-btn:focus,
        .newsletter-cta-btn:active,
        .newsletter-cta-btn:visited {
          color: #ffffff !important;
        }
        .newsletter-cta-btn:hover {
          filter: brightness(0.92);
        }
        .newsletter-input-field,
        .newsletter-input-field:focus,
        .newsletter-input-field:active,
        .newsletter-input-field:hover,
        .dark input.newsletter-input-field,
        .dark input[type="email"].newsletter-input-field,
        html.dark input.newsletter-input-field,
        input.newsletter-input-field {
          background-color: transparent !important;
          background: transparent !important;
          border: none !important;
          border-color: transparent !important;
          box-shadow: none !important;
          outline: none !important;
        }
      `}</style>

      {/* Ambient background pulsing glow aura with primary color */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] sm:w-[900px] h-[350px] sm:h-[450px] rounded-full pointer-events-none blur-3xl opacity-20 dark:opacity-10 -z-10 animate-newsletter-glow"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${hexToRgba(primaryColor, 0.35)} 0%, transparent 70%)`,
        }}
      />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`relative rounded-3xl p-8 sm:p-12 md:p-16 border shadow-2xl backdrop-blur-md overflow-hidden text-center transition-all duration-700 ease-out hover:shadow-primary/10 ${
            isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-[0.98]'
          }`}
          style={{
            borderColor: hexToRgba(primaryColor, 0.28),
            backgroundColor: isDark ? 'rgba(15, 23, 42, 0.85)' : 'rgba(255, 255, 255, 0.95)',
            boxShadow: `0 25px 60px -15px ${hexToRgba(primaryColor, 0.2)}, 0 0 0 1px ${hexToRgba(primaryColor, 0.15)} inset`,
          }}
        >
          {/* Subtle top primary gradient bar */}
          <div
            className="absolute top-0 inset-x-0 h-1 rounded-t-3xl"
            style={{
              background: `linear-gradient(90deg, transparent, ${primaryColor}, transparent)`,
            }}
          />

          {/* Floating Mail Icon Badge */}
          <div
            className={`w-16 h-16 sm:w-20 sm:h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xs animate-newsletter-float transition-all duration-700 delay-100 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
            style={{
              backgroundColor: hexToRgba(primaryColor, 0.12),
              color: primaryColor,
            }}
          >
            <Mail className="w-8 h-8 sm:w-10 sm:h-10 transition-transform duration-300 hover:scale-110" />
          </div>

          {/* Section Title */}
          <h2
            className={`text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-[1.15] mb-4 text-gray-900 dark:text-gray-100 max-w-3xl mx-auto transition-all duration-700 delay-200 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            {renderFormattedTitle(sectionData?.title)}
          </h2>

          {/* Section Subtitle */}
          <p
            className={`text-base sm:text-lg md:text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-8 sm:mb-10 leading-relaxed font-normal transition-all duration-700 delay-300 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
            id="newsletter-description"
          >
            {sectionData?.subtitle ||
              t('Get the latest updates, eCommerce growth tips, and feature announcements.')}
          </p>

          {/* Subscription Form */}
          <form
            onSubmit={handleSubmit}
            className={`max-w-xl mx-auto transition-all duration-700 delay-400 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            <div
              className="relative flex flex-col sm:flex-row items-stretch sm:items-center p-1.5 sm:p-2 rounded-2xl sm:rounded-full border bg-white dark:bg-gray-900 shadow-sm focus-within:shadow-lg transition-all duration-300 gap-2"
              style={{
                borderColor: hexToRgba(primaryColor, 0.35),
              }}
            >
              <div className="flex items-center flex-1 px-3 sm:px-4">
                <Mail className="w-5 h-5 text-gray-400 shrink-0 mr-2.5 rtl:mr-0 rtl:ml-2.5 pointer-events-none" />
                <Input
                  type="email"
                  value={data.email}
                  onChange={(e) => setData('email', e.target.value)}
                  placeholder={t('Enter your email address')}
                  className="newsletter-input-field w-full py-2.5 sm:py-3 !bg-transparent dark:!bg-transparent text-sm sm:text-base text-gray-900 dark:text-gray-100 placeholder:text-gray-400 !border-0 !shadow-none focus-visible:!ring-0 focus-visible:!border-transparent focus:!outline-hidden disabled:opacity-50 h-auto !rounded-none px-0"
                  style={{ backgroundColor: 'transparent' }}
                  required
                  disabled={processing}
                  aria-label={t('Email address for newsletter subscription')}
                  aria-describedby="newsletter-description"
                />
              </div>

              <button
                type="submit"
                disabled={processing}
                className="newsletter-cta-btn group inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3.5 sm:py-3 rounded-xl sm:rounded-full font-bold text-sm sm:text-base text-white shadow-xs hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed shrink-0 !text-white hover:!text-white"
                style={{ backgroundColor: primaryColor, color: '#ffffff' }}
                aria-label={processing ? t('Subscribing to newsletter') : t('Subscribe to newsletter')}
              >
                {processing ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Send className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                )}
                <span>{processing ? t('Subscribing...') : t('Subscribe')}</span>
              </button>
            </div>

            <InputError message={errors.email} className="mt-2 text-start px-4 text-xs sm:text-sm font-medium" />
          </form>

          {/* Privacy & Trust Indicator */}
          <div
            className={`flex items-center justify-center gap-2 mt-4 text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium transition-all duration-700 delay-500 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
            <span>
              {sectionData?.privacy_text ||
                t('No spam, unsubscribe at any time. We respect your privacy.')}
            </span>
          </div>

          {/* Dynamic Benefits if provided in sectionData */}
          {sectionData?.benefits && sectionData.benefits.length > 0 && (
            <div
              className={`grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mt-10 sm:mt-12 pt-8 sm:pt-10 border-t border-gray-100 dark:border-gray-800 transition-all duration-700 delay-600 ${
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
            >
              {sectionData.benefits.map((benefit, index) => (
                <div key={index} className="text-center group">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-2xs transition-transform duration-300 group-hover:scale-110"
                    style={{
                      backgroundColor: hexToRgba(primaryColor, 0.12),
                      color: primaryColor,
                    }}
                  >
                    <span className="text-lg font-bold">{benefit.icon || '✓'}</span>
                  </div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 mb-1">
                    {benefit.title}
                  </h3>
                  {benefit.description && (
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {benefit.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}