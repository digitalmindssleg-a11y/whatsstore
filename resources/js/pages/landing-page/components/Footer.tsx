import React, { useState } from 'react';
import { Link, usePage, useForm } from '@inertiajs/react';
import {
  Facebook,
  Twitter,
  Linkedin,
  Instagram,
  Youtube,
  Github,
  Globe,
  Mail,
  Phone,
  MapPin,
  ArrowUp,
  ChevronRight,
  Send,
  Sparkles,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from '@/components/custom-toast';
import { Input } from '@/components/ui/input';
import InputError from '@/components/input-error';
import { useScrollAnimation } from '../../../hooks/useScrollAnimation';
import { getImagePath, getCookie, isDemoMode } from '@/utils/helpers';

interface FooterProps {
  brandColor?: string;
  settings: {
    company_name: string;
    contact_email: string;
    contact_phone: string;
    contact_address: string;
    footerText?: string;
    config_sections?: any;
    [key: string]: any;
  };
  sectionData?: {
    description?: string;
    newsletter_title?: string;
    newsletter_subtitle?: string;
    links?: any;
    social_links?: Array<{
      name: string;
      icon: string;
      href: string;
    }>;
    section_titles?: {
      product?: string;
      company?: string;
      support?: string;
      legal?: string;
      [key: string]: string | undefined;
    };
    [key: string]: any;
  };
}

export default function Footer({
  settings,
  sectionData = {},
  brandColor = '#10b77f',
}: FooterProps) {
  const { t } = useTranslation();
  const { ref, isVisible } = useScrollAnimation(0.08);
  const { props } = usePage();
  const globalSettings = (props as any).globalSettings;
  const currentYear = new Date().getFullYear();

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

  // Primary color derived from config_sections theme or brandColor
  const themeConfig = settings?.config_sections?.theme || {};
  const primaryColor = themeConfig.primary_color || brandColor || '#10b77f';

  const logoLight = globalSettings?.logoLight || themeConfig.logo_light || 'logo/logo-light.png';
  const logoDark = globalSettings?.logoDark || themeConfig.logo_dark || 'logo/logo-dark.png';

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
  
  const isSectionVisible = (key: string) => {
    return settings.config_sections?.section_visibility?.[key] !== false;
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!globalSettings?.is_demo) {
      toast.loading(t('Subscribing to newsletter...'));
    }

    post(route('landing-page.subscribe'), {
      preserveScroll: true,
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

  const footerLinks = sectionData.links || {
    product: [
      { name: 'Features', href: '#features' },
      { name: 'Pricing', href: '#pricing' },
      { name: 'Screenshots', href: '#screenshots' },
      { name: 'Why Choose Us', href: '#why_choose_us' },
    ],
    company: [
      { name: 'About Us', href: '#about' },
      { name: 'Team', href: '#team' },
      { name: 'Testimonials', href: '#testimonials' },
      { name: 'Contact', href: '#contact' },
    ],
    support: [
      { name: 'Help Center', href: '#faq' },
      { name: 'FAQ', href: '#faq' },
      { name: 'Documentation', href: '#' },
      { name: 'Contact Support', href: '#contact' },
    ],
    legal: [
      { name: 'Privacy Policy', href: '#' },
      { name: 'Terms of Service', href: '#' },
      { name: 'Cookie Policy', href: '#' },
      { name: 'Security', href: '#' },
    ],
  };

  const iconMap: Record<string, any> = {
    Facebook,
    Twitter,
    Linkedin,
    Instagram,
    Youtube,
    Github,
    Globe,
  };

  const socialLinks = sectionData.social_links || [
    { name: 'Facebook', icon: 'Facebook', href: '#' },
    { name: 'Twitter', icon: 'Twitter', href: '#' },
    { name: 'LinkedIn', icon: 'Linkedin', href: '#' },
  ];

  const categories = ['product', 'company', 'support', 'legal'] as const;

  return (
    <footer
      ref={ref}
      className={`relative select-none transition-colors duration-300 border-t ${
        isDark
          ? 'bg-slate-950/90 border-slate-800/80 text-gray-300'
          : 'bg-white/90 border-gray-200/80 text-gray-600'
      } backdrop-blur-xl overflow-hidden`}
    >
      {/* Scoped button and input styles */}
      <style>{`
        .footer-cta-btn,
        .footer-cta-btn:hover,
        .footer-cta-btn:focus,
        .footer-cta-btn:active,
        .footer-cta-btn:visited {
          color: #ffffff !important;
        }
        .footer-cta-btn:hover {
          filter: brightness(0.92);
        }
        .footer-newsletter-input,
        .footer-newsletter-input:focus,
        .footer-newsletter-input:active,
        .footer-newsletter-input:hover,
        .dark input.footer-newsletter-input,
        .dark input[type="email"].footer-newsletter-input,
        html.dark input.footer-newsletter-input,
        input.footer-newsletter-input {
          background-color: transparent !important;
          background: transparent !important;
          border: none !important;
          border-color: transparent !important;
          box-shadow: none !important;
          outline: none !important;
        }
      `}</style>

      {/* Ambient background glow aura */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] sm:w-[800px] h-[180px] rounded-full pointer-events-none blur-3xl opacity-15 dark:opacity-10 -z-10"
        style={{
          background: `radial-gradient(ellipse at 50% 0%, ${hexToRgba(primaryColor, 0.4)} 0%, transparent 70%)`,
        }}
      />

      {/* Top subtle highlight divider line */}
      <div
        className="h-px w-full"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${hexToRgba(primaryColor, 0.45)} 50%, transparent 100%)`,
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Compact Modern Newsletter Strip */}
        {isSectionVisible('newsletter') && <div
          className={`pt-8 sm:pt-10 pb-4 transition-all duration-700 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div
            className={`relative overflow-hidden rounded-2xl sm:rounded-3xl p-5 sm:p-7 border shadow-xs backdrop-blur-md flex flex-col lg:flex-row items-center justify-between gap-5 sm:gap-6 ${
              isDark
                ? 'bg-slate-900/60 border-slate-800/90'
                : 'bg-gradient-to-r from-gray-50/90 via-white to-gray-50/70 border-gray-200/90'
            }`}
          >
            {/* Ambient Accent Light */}
            <div
              className="absolute -right-12 -top-12 w-48 h-48 rounded-full blur-3xl opacity-15 pointer-events-none"
              style={{ backgroundColor: primaryColor }}
            />

            <div className="max-w-xl text-center lg:text-start relative z-10">
              <div
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold mb-2 backdrop-blur-md border shadow-2xs"
                style={{
                  backgroundColor: hexToRgba(primaryColor, isDark ? 0.16 : 0.08),
                  borderColor: hexToRgba(primaryColor, isDark ? 0.35 : 0.25),
                  color: primaryColor,
                }}
              >
                <Sparkles className="w-3 h-3" />
                <span>{t('Newsletter')}</span>
              </div>
              <h3 className="text-lg sm:text-xl font-black text-gray-900 dark:text-gray-100 tracking-tight">
                {sectionData.newsletter_title || t('Stay Updated with Our Latest Features')}
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-normal leading-relaxed">
                {sectionData.newsletter_subtitle || t('Join our newsletter for eCommerce growth tips and product updates')}
              </p>
            </div>

            {/* Newsletter Subscription Form */}
            <form
              onSubmit={handleNewsletterSubmit}
              className="w-full lg:w-auto flex-1 max-w-md relative z-10"
            >
              <div
                className={`p-1 sm:p-1.5 rounded-xl sm:rounded-full border transition-all flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 sm:gap-2 ${
                  isDark
                    ? 'bg-slate-950/80 border-slate-800'
                    : 'bg-white border-gray-200 shadow-2xs'
                }`}
                style={{
                  boxShadow: `0 0 0 1px ${hexToRgba(primaryColor, 0.2)}`,
                }}
              >
                <div className="flex items-center flex-1 px-3">
                  <Mail className="w-4 h-4 text-gray-400 shrink-0 mr-2 rtl:mr-0 rtl:ml-2 pointer-events-none" />
                  <Input
                    type="email"
                    value={data.email}
                    onChange={(e) => setData('email', e.target.value)}
                    placeholder={t('Enter your email address')}
                    className="footer-newsletter-input w-full py-2 !bg-transparent dark:!bg-transparent text-xs sm:text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 !border-0 !shadow-none focus-visible:!ring-0 focus-visible:!border-transparent focus:!outline-hidden disabled:opacity-50 h-auto !rounded-none px-0"
                    style={{ backgroundColor: 'transparent' }}
                    required
                    disabled={processing}
                    aria-label={t('Email address for newsletter subscription')}
                  />
                </div>

                <button
                  type="submit"
                  disabled={processing}
                  className="footer-cta-btn group inline-flex items-center justify-center gap-1.5 px-5 py-2.5 sm:py-2 rounded-lg sm:rounded-full font-bold text-xs sm:text-sm text-white shadow-xs hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed shrink-0 !text-white hover:!text-white"
                  style={{ backgroundColor: primaryColor, color: '#ffffff' }}
                  aria-label={processing ? t('Subscribing to newsletter') : t('Subscribe to newsletter')}
                >
                  {processing ? (
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                  )}
                  <span>{processing ? t('Subscribing...') : t('Subscribe')}</span>
                </button>
              </div>

              <InputError message={errors.email} className="mt-1.5 text-start px-2 text-xs font-medium" />
            </form>
          </div>
        </div>}

        {/* Main Footer Content Grid */}
        <div
          className={`py-8 sm:py-10 lg:py-12 transition-all duration-700 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8 lg:gap-10">
            {/* Company Info (Col span 2) */}
            <div className="lg:col-span-2 space-y-4">
              {/* Logo / Company Name */}
              <Link
                href={route('home')}
                className="inline-flex items-center gap-2.5 group cursor-pointer"
              >
                <img
                  src={getImagePath(isDark ? logoLight : logoDark)}
                  alt={settings.company_name}
                  className="h-7 sm:h-8 w-auto max-w-[150px] sm:max-w-[170px] object-contain transition-transform duration-200 group-hover:scale-105"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.nextElementSibling?.classList.remove('hidden');
                  }}
                />
                <span className="hidden text-lg sm:text-xl font-black tracking-tight text-gray-900 dark:text-gray-100">
                  {settings.company_name}
                </span>
              </Link>

              {/* Tagline / Description */}
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed font-normal max-w-sm line-clamp-2">
                {sectionData.description ||
                  t('Simplifying multi-store e-commerce with seamless WhatsApp selling. Build, manage, and scale your digital storefronts effortlessly.')}
              </p>

              {/* Contact Quick Details */}
              <div className="space-y-2.5 pt-1">
                {settings.contact_email && (
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="flex items-center gap-2.5 text-xs text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 transition-colors group cursor-pointer"
                  >
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-transform group-hover:scale-105"
                      style={{
                        backgroundColor: hexToRgba(primaryColor, 0.12),
                        color: primaryColor,
                      }}
                    >
                      <Mail className="w-3.5 h-3.5" />
                    </div>
                    <span className="truncate font-medium leading-none">{settings.contact_email}</span>
                  </a>
                )}

                {settings.contact_phone && (
                  <a
                    href={`tel:${settings.contact_phone}`}
                    className="flex items-center gap-2.5 text-xs text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 transition-colors group cursor-pointer"
                  >
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-transform group-hover:scale-105"
                      style={{
                        backgroundColor: hexToRgba(primaryColor, 0.12),
                        color: primaryColor,
                      }}
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </div>
                    <span className="truncate font-medium leading-none">{settings.contact_phone}</span>
                  </a>
                )}

                {settings.contact_address && (
                  <div className="flex items-center gap-2.5 text-xs text-gray-600 dark:text-gray-400">
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: hexToRgba(primaryColor, 0.12),
                        color: primaryColor,
                      }}
                    >
                      <MapPin className="w-3.5 h-3.5" />
                    </div>
                    <span className="truncate font-medium leading-none">{settings.contact_address}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Navigation Categories */}
            {categories.map((category) => {
              const linksList = footerLinks[category] || [];
              const rawTitle = sectionData.section_titles?.[category];
              const displayTitle = rawTitle || category.charAt(0).toUpperCase() + category.slice(1);

              return (
                <div key={category} className="space-y-3 text-start">
                  <h3
                    className="text-xs font-bold tracking-wider text-gray-900 dark:text-gray-100"
                  >
                    {t(displayTitle)}
                  </h3>
                  <ul className="space-y-2">
                    {linksList.map((link: any, idx: number) => (
                      <li key={idx}>
                        <Link
                          href={link.href || '#'}
                          className="relative inline-flex items-center text-xs text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-all duration-200 group cursor-pointer pl-0 rtl:pl-0 rtl:pr-0 hover:pl-3.5 rtl:hover:pl-0 rtl:hover:pr-3.5"
                          onMouseEnter={(e) => {
                            e.currentTarget.style.color = primaryColor;
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.color = '';
                          }}
                        >
                          <ChevronRight
                            className="absolute left-0 rtl:left-auto rtl:right-0 w-3 h-3 opacity-0 -translate-x-1 rtl:translate-x-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 shrink-0 pointer-events-none"
                            style={{ color: primaryColor }}
                          />
                          <span className="transition-colors duration-200">
                            {t(link.name)}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Bar: Copyright, Social Links*/}
        <div
          className={`border-t py-4 sm:py-5 transition-all duration-700 delay-150 ease-out ${
            isDark ? 'border-slate-800/80' : 'border-gray-200/80'
          } ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Copyright & Live Status Pill */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-center md:text-start">
              <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                {globalSettings?.footerText ||
                  `© ${currentYear} ${settings.company_name}. ${t('All rights reserved.')}`}
              </span>
            </div>

            {/* Social Links*/}
            <div className="flex items-center gap-3">
              {/* Social Icons */}
              {socialLinks.length > 0 && (
                <div className="flex items-center gap-1.5">
                  {socialLinks.map((social) => {
                    const IconComponent = iconMap[social.icon] || Globe;
                    return (
                      <a
                        key={social.name}
                        href={social.href || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-all duration-200 hover:scale-110 cursor-pointer ${
                          isDark
                            ? 'bg-slate-900/80 border-slate-800 text-gray-400 hover:text-white'
                            : 'bg-white border-gray-200 text-gray-600 hover:text-gray-900 shadow-2xs'
                        }`}
                        style={{
                          boxShadow: `0 1px 2px ${hexToRgba(primaryColor, 0.06)}`,
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = primaryColor;
                          e.currentTarget.style.color = primaryColor;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = '';
                          e.currentTarget.style.color = '';
                        }}
                        aria-label={social.name}
                      >
                        <IconComponent className="w-3.5 h-3.5" />
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}