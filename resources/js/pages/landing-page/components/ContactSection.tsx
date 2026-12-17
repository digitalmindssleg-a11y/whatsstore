import React from 'react';
import { useForm, usePage } from '@inertiajs/react';
import { Mail, Phone, MapPin, Send, HelpCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from '@/components/custom-toast';
import { useScrollAnimation } from '../../../hooks/useScrollAnimation';
import { getCookie, isDemoMode } from '@/utils/helpers';

interface ContactSectionProps {
  brandColor?: string;
  flash?: {
    success?: string;
    error?: string;
  };
  settings?: {
    contact_email?: string;
    contact_phone?: string;
    contact_address?: string;
    config_sections?: any;
    [key: string]: any;
  };
  sectionData?: {
    title?: string;
    subtitle?: string;
    form_title?: string;
    info_title?: string;
    info_description?: string;
    faqs?: Array<{
      question: string;
      answer: string;
    }>;
    [key: string]: any;
  };
}

export default function ContactSection({
  flash,
  settings,
  sectionData,
  brandColor = '#10b77f',
}: ContactSectionProps) {
  const { t } = useTranslation();
  const { ref, isVisible } = useScrollAnimation(0.08);
  const { props } = usePage();
  const globalSettings = (props as any).globalSettings;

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
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post(route('landing-page.contact'), {
      onSuccess: (page) => {
        reset();
        const successMessage =
          page.props.flash?.success ||
          t('Thank you for your message. We will get back to you soon!');
        toast.success(t(successMessage));
      },
      onError: (errs) => {
        const errorMessage = Object.values(errs).join(', ');
        toast.error(
          errorMessage || t('Failed to send message. Please try again.')
        );
      },
    });
  };

  const contactInfo = [
    {
      icon: Mail,
      title: t('Email Us'),
      content: settings?.contact_email || 'support@whatsstore.com',
      href: `mailto:${settings?.contact_email || 'support@whatsstore.com'}`,
    },
    {
      icon: Phone,
      title: t('Call Us'),
      content: settings?.contact_phone || '+1 (555) 123-4567',
      href: `tel:${settings?.contact_phone || '+15551234567'}`,
    },
    {
      icon: MapPin,
      title: t('Visit Us'),
      content: settings?.contact_address || '123 Business Ave, Suite 100',
      href: undefined,
    },
  ].filter((info) => info.content);

  // Title formatting helper
  const renderFormattedTitle = (rawTitle?: string) => {
    const defaultTitle = t('Get in Touch');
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
      id="contact"
      className="relative py-16 sm:py-20 lg:py-28 select-none bg-transparent overflow-hidden"
      ref={ref}
    >
      {/* Scoped button hover styles */}
      <style>{`
        .contact-cta-btn,
        .contact-cta-btn:hover,
        .contact-cta-btn:focus,
        .contact-cta-btn:active,
        .contact-cta-btn:visited {
          color: #ffffff !important;
        }
        .contact-cta-btn:hover {
          filter: brightness(0.92);
        }
      `}</style>

      {/* Ambient background glow aura with primary color */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] sm:w-[900px] h-[350px] sm:h-[450px] rounded-full pointer-events-none blur-3xl opacity-20 dark:opacity-10 -z-10"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${hexToRgba(primaryColor, 0.35)} 0%, transparent 70%)`,
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div
          className={`text-center mb-12 sm:mb-16 lg:mb-20 transition-all duration-700 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          <h2
            className={`text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-[1.15] mb-4 text-gray-900 dark:text-gray-100 transition-all duration-700 delay-100 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            {renderFormattedTitle(sectionData?.title)}
          </h2>

          <p
            className={`text-base sm:text-lg md:text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto leading-relaxed font-normal transition-all duration-700 delay-200 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            {sectionData?.subtitle ||
              t(
                "Have questions about WhatsStore SaaS? We'd love to hear from you. Send us a message and we'll respond as soon as possible."
              )}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start max-w-6xl mx-auto">
          {/* Contact Form Card */}
          <div
            className={`lg:col-span-7 rounded-3xl p-6 sm:p-8 md:p-10 border backdrop-blur-md shadow-xl transition-all duration-700 delay-300 ease-out ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
            style={{
              borderColor: hexToRgba(primaryColor, 0.28),
              backgroundColor: isDark
                ? 'rgba(15, 23, 42, 0.85)'
                : 'rgba(255, 255, 255, 0.95)',
              boxShadow: `0 20px 50px -15px ${hexToRgba(primaryColor, 0.18)}`,
            }}
          >
            <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
              {sectionData?.form_title || t('Send us a Message')}
            </h3>

            <form
              onSubmit={handleSubmit}
              className="space-y-4 sm:space-y-5"
              role="form"
              aria-label="Contact form"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="name"
                    className="block text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5"
                  >
                    {t('Full Name')}{' '}
                    <span className="text-red-500" aria-label="required">
                      *
                    </span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border bg-white/70 dark:bg-gray-800/70 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none transition-all duration-200 border-gray-200 dark:border-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                    placeholder={t('Your full name')}
                    required
                    disabled={processing}
                    onFocus={(e) => (e.currentTarget.style.borderColor = primaryColor)}
                    onBlur={(e) => (e.currentTarget.style.borderColor = '')}
                  />
                  {errors.name && (
                    <p className="text-red-500 text-xs mt-1 font-medium">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5"
                  >
                    {t('Email Address')}{' '}
                    <span className="text-red-500" aria-label="required">
                      *
                    </span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={data.email}
                    onChange={(e) => setData('email', e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border bg-white/70 dark:bg-gray-800/70 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none transition-all duration-200 border-gray-200 dark:border-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                    placeholder={t('your@email.com')}
                    required
                    disabled={processing}
                    onFocus={(e) => (e.currentTarget.style.borderColor = primaryColor)}
                    onBlur={(e) => (e.currentTarget.style.borderColor = '')}
                  />
                  {errors.email && (
                    <p className="text-red-500 text-xs mt-1 font-medium">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="subject"
                  className="block text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5"
                >
                  {t('Subject')}{' '}
                  <span className="text-red-500" aria-label="required">
                    *
                  </span>
                </label>
                <input
                  type="text"
                  id="subject"
                  value={data.subject}
                  onChange={(e) => setData('subject', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border bg-white/70 dark:bg-gray-800/70 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none transition-all duration-200 border-gray-200 dark:border-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                  placeholder={t("What's this about?")}
                  required
                  disabled={processing}
                  onFocus={(e) => (e.currentTarget.style.borderColor = primaryColor)}
                  onBlur={(e) => (e.currentTarget.style.borderColor = '')}
                />
                {errors.subject && (
                  <p className="text-red-500 text-xs mt-1 font-medium">
                    {errors.subject}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="block text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5"
                >
                  {t('Message')}{' '}
                  <span className="text-red-500" aria-label="required">
                    *
                  </span>
                </label>
                <textarea
                  id="message"
                  rows={5}
                  value={data.message}
                  onChange={(e) => setData('message', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border bg-white/70 dark:bg-gray-800/70 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none transition-all duration-200 border-gray-200 dark:border-gray-700 disabled:opacity-50 disabled:cursor-not-allowed resize-none text-sm"
                  placeholder={t('Tell us more about your inquiry...')}
                  required
                  disabled={processing}
                  onFocus={(e) => (e.currentTarget.style.borderColor = primaryColor)}
                  onBlur={(e) => (e.currentTarget.style.borderColor = '')}
                />
                {errors.message && (
                  <p className="text-red-500 text-xs mt-1 font-medium">
                    {errors.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={processing}
                className="contact-cta-btn group w-full py-3.5 sm:py-4 px-8 rounded-xl font-bold text-sm sm:text-base text-white shadow-md hover:scale-[1.01] active:scale-[0.98] transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 !text-white hover:!text-white"
                style={{ backgroundColor: primaryColor, color: '#ffffff' }}
                aria-label={processing ? t('Sending message') : t('Send contact message')}
              >
                {processing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>{t('Sending...')}</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                    <span>{t('Send Message')}</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Contact Info & Details Column */}
          <div
            className={`lg:col-span-5 space-y-6 transition-all duration-700 delay-400 ease-out ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 mb-3">
                {sectionData?.info_title || t('Contact Information')}
              </h3>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed">
                {sectionData?.info_description ||
                  t(
                    "We're here to help and answer any questions you might have about launching and growing your online stores. We look forward to hearing from you."
                  )}
              </p>
            </div>

            {/* Info Cards */}
            <div className="space-y-3.5">
              {contactInfo.map((info, index) => {
                const IconComponent = info.icon;
                return (
                  <div
                    key={index}
                    className="group flex items-start gap-4 p-4 sm:p-5 rounded-2xl border backdrop-blur-md transition-all duration-300 hover:shadow-md hover:-translate-y-0.5"
                    style={{
                      borderColor: hexToRgba(primaryColor, 0.2),
                      backgroundColor: isDark
                        ? 'rgba(30, 41, 59, 0.4)'
                        : hexToRgba(primaryColor, 0.03),
                    }}
                  >
                    <div
                      className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-2xs transition-transform duration-300 group-hover:scale-110"
                      style={{
                        backgroundColor: hexToRgba(primaryColor, 0.12),
                        color: primaryColor,
                      }}
                    >
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs sm:text-sm font-bold text-gray-900 dark:text-gray-100 mb-0.5">
                        {info.title}
                      </h4>
                      {info.href ? (
                        <a
                          href={info.href}
                          className="text-sm sm:text-base font-semibold hover:underline break-words transition-colors"
                          style={{ color: primaryColor }}
                        >
                          {info.content}
                        </a>
                      ) : (
                        <p className="text-sm sm:text-base font-semibold text-gray-700 dark:text-gray-300 break-words">
                          {info.content}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Optional Dynamic FAQ Accordion / Cards if provided */}
            {sectionData?.faqs && sectionData.faqs.length > 0 && (
              <div
                className="rounded-2xl p-5 sm:p-6 border backdrop-blur-md shadow-xs"
                style={{
                  borderColor: hexToRgba(primaryColor, 0.2),
                  backgroundColor: isDark
                    ? 'rgba(15, 23, 42, 0.6)'
                    : 'rgba(255, 255, 255, 0.8)',
                }}
              >
                <div className="flex items-center gap-2 mb-4">
                  <HelpCircle className="w-5 h-5" style={{ color: primaryColor }} />
                  <h4 className="text-base font-bold text-gray-900 dark:text-gray-100">
                    {t('Frequently Asked Questions')}
                  </h4>
                </div>
                <div className="space-y-3">
                  {sectionData.faqs.map((faq, index) => (
                    <div
                      key={index}
                      className="pt-3 first:pt-0 border-t first:border-t-0 border-gray-100 dark:border-gray-800"
                    >
                      <h5 className="text-sm font-bold text-gray-900 dark:text-gray-100 mb-1">
                        {faq.question}
                      </h5>
                      <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                        {faq.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}