import React, { useState, useMemo } from 'react';
import { usePage } from '@inertiajs/react';
import {
  HelpCircle,
  Search,
  X,
  Plus,
  Minus,
  MessageCircle,
  ArrowRight,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useScrollAnimation } from '../../../hooks/useScrollAnimation';
import { getCookie, isDemoMode } from '@/utils/helpers';
import { Input } from '@/components/ui/input';

interface Faq {
  id: number;
  question: string;
  answer: string;
  category?: string;
}

interface FaqSectionProps {
  brandColor?: string;
  faqs?: Faq[];
  settings?: any;
  sectionData?: {
    badge_text?: string;
    title?: string;
    subtitle?: string;
    cta_text?: string;
    button_text?: string;
    background_color?: string;
    faqs?: Array<{
      question: string;
      answer: string;
      category?: string;
    }>;
    default_faqs?: Array<{
      question: string;
      answer: string;
      category?: string;
    }>;
    [key: string]: any;
  };
}

export default function FaqSection({
  faqs = [],
  settings,
  sectionData,
  brandColor = '#10b77f',
}: FaqSectionProps) {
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
  const secondaryColor =
    themeConfig.secondary_color && themeConfig.secondary_color !== '#8b5cf6'
      ? themeConfig.secondary_color
      : defaultSecondary;

  const isGradient = String(themeConfig.bg_type || '').toLowerCase() === 'gradient';
  const bgType = isGradient ? 'gradient' : 'solid';

  // Check if contact section is enabled in settings
  const isContactEnabled = settings?.config_sections?.section_visibility?.contact !== false;

  // Default rich FAQs for WhatsStore platform
  const defaultFaqs: Faq[] = [
    {
      id: 1,
      category: 'General',
      question: t('How does WhatsStore simplify online selling and WhatsApp commerce?'),
      answer: t(
        'WhatsStore combines digital catalogs, multi-store management, custom store themes, WhatsApp order messaging, and 30+ payment gateways into one unified cloud platform, allowing merchants to launch and sell in minutes without expensive developers.'
      ),
    },
    {
      id: 2,
      category: 'Orders',
      question: t('How do customers place orders through WhatsApp?'),
      answer: t(
        'Customers browse your online store, select product variants, add items to cart, and choose WhatsApp checkout. An automated, formatted order summary with item details, delivery address, and payment status is sent directly to your WhatsApp number for instant processing.'
      ),
    },
    {
      id: 3,
      category: 'Multi-Store',
      question: t('Can I manage multiple stores from a single admin panel?'),
      answer: t(
        'Yes! You can create and manage distinct stores, each with its own branding, custom domain, product categories, currencies, and inventory, all managed from one central dashboard.'
      ),
    },
    {
      id: 4,
      category: 'Payments',
      question: t('Which payment gateways and currencies are supported?'),
      answer: t(
        'WhatsStore supports over 30 global payment gateways (including Stripe, PayPal, Razorpay, Paystack, Flutterwave, Mollie, and Bank Transfer) along with multi-currency checkout.'
      ),
    },
    {
      id: 5,
      category: 'Themes',
      question: t('Can I customize the design and theme of my storefront?'),
      answer: t(
        'Yes, you can choose from modern niche themes (such as fashion, gadgets, grocery, bakery, home decor, toy store, and car accessories) and customize brand colors, logos, banners, and typography easily.'
      ),
    },
    {
      id: 6,
      category: 'Products',
      question: t('Does WhatsStore support product variants and stock tracking?'),
      answer: t(
        'Yes, you can easily add product variations (size, color, weight, material), upload multiple product images, configure stock tracking, and alert customers when items are low in stock.'
      ),
    },
    {
      id: 7,
      category: 'Billing',
      question: t('Can we upgrade, downgrade, or switch plans anytime?'),
      answer: t(
        'Yes, you have full flexibility to upgrade or change subscription tiers at any time as your organization scales. Charges are automatically prorated with zero disruption.'
      ),
    },
    {
      id: 8,
      category: 'Integration',
      question: t('Can WhatsStore integrate with other third-party tools and custom domains?'),
      answer: t(
        'Yes, WhatsStore provides custom domain mapping, webhook support, pixel tracking, and REST APIs for seamless integration with your marketing and business tools.'
      ),
    },
  ];

  const backendFaqs: Faq[] =
    sectionData?.faqs?.map((faq, index) => ({
      id: index + 1,
      question: faq.question,
      answer: faq.answer,
      category: faq.category || 'General',
    })) || defaultFaqs;

  const displayFaqs: Faq[] = faqs.length > 0 ? faqs : backendFaqs;

  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = useMemo(() => {
    const set = new Set<string>();
    displayFaqs.forEach((f) => {
      if (f.category) set.add(f.category);
    });
    return Array.from(set);
  }, [displayFaqs]);

  const filteredFaqs = useMemo(() => {
    return displayFaqs.filter((faq) => {
      const q = (faq.question || '').toLowerCase();
      const a = (faq.answer || '').toLowerCase();
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch = !query || q.includes(query) || a.includes(query);
      const matchesCategory =
        selectedCategory === 'all' ||
        (faq.category && faq.category.toLowerCase() === selectedCategory.toLowerCase());
      return matchesSearch && matchesCategory;
    });
  }, [displayFaqs, searchQuery, selectedCategory]);

  // Split into 2 columns for 2 FAQs per line
  const column1 = useMemo(() => {
    return filteredFaqs.filter((_, idx) => idx % 2 === 0);
  }, [filteredFaqs]);

  const column2 = useMemo(() => {
    return filteredFaqs.filter((_, idx) => idx % 2 === 1);
  }, [filteredFaqs]);

  const toggleFaq = (id: number) => {
    setOpenFaq(openFaq === id ? null : id);
  };

  const renderFormattedTitle = (rawTitle?: string) => {
    const defaultText = t('Frequently Asked Questions');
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
    if (
      sectionData?.background_color &&
      sectionData.background_color !== '#f9fafb' &&
      sectionData.background_color !== '#ffffff'
    ) {
      return { backgroundColor: sectionData.background_color };
    }
    return undefined;
  };

  const renderFaqCard = (faq: Faq, absoluteIndex: number) => {
    const isOpen = openFaq === faq.id;
    const itemIndex = String(absoluteIndex + 1).padStart(2, '0');

    return (
      <div
        key={faq.id}
        className={`group rounded-2xl sm:rounded-3xl border transition-all duration-300 backdrop-blur-md overflow-hidden ${
          isOpen
            ? isDark
              ? 'bg-slate-900/90 shadow-lg'
              : 'bg-white shadow-md'
            : isDark
            ? 'bg-slate-900/50 border-slate-800/80 hover:border-slate-700/80 hover:bg-slate-900/80'
            : 'bg-white/80 border-gray-200/80 hover:border-gray-300 hover:bg-white shadow-2xs'
        }`}
        style={{
          borderColor: isOpen ? hexToRgba(primaryColor, 0.45) : undefined,
        }}
      >
        <button
          type="button"
          onClick={() => toggleFaq(faq.id)}
          className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer focus:outline-hidden"
          aria-expanded={isOpen}
          aria-controls={`faq-answer-${faq.id}`}
          id={`faq-question-${faq.id}`}
        >
          <div className="flex items-center gap-3.5 sm:gap-4 flex-1">
            {/* Number Badge */}
            <div
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs transition-colors duration-300 ${
                isOpen
                  ? 'text-white shadow-2xs'
                  : isDark
                  ? 'bg-slate-800 text-gray-400 group-hover:text-gray-200'
                  : 'bg-gray-100 text-gray-500 group-hover:text-gray-700'
              }`}
              style={
                isOpen
                  ? {
                      backgroundColor: primaryColor,
                      color: '#ffffff',
                    }
                  : undefined
              }
            >
              {itemIndex}
            </div>

            {/* Question Text */}
            <h3
              className={`text-sm sm:text-base font-bold transition-colors duration-200 text-start ${
                isOpen
                  ? 'text-gray-900 dark:text-gray-100'
                  : 'text-gray-800 dark:text-gray-200 group-hover:text-gray-900 dark:group-hover:text-white'
              }`}
            >
              {faq.question}
            </h3>
          </div>

          {/* Circular Toggle Icon */}
          <div
            className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-transform duration-300 ${
              isOpen
                ? 'rotate-180 shadow-2xs'
                : isDark
                ? 'border-slate-800 bg-slate-950/70 text-gray-400 group-hover:text-white'
                : 'border-gray-200 bg-gray-50 text-gray-500 group-hover:text-gray-900'
            }`}
            style={
              isOpen
                ? {
                    backgroundColor: hexToRgba(primaryColor, 0.12),
                    borderColor: hexToRgba(primaryColor, 0.4),
                    color: primaryColor,
                  }
                : undefined
            }
          >
            {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          </div>
        </button>

        {/* Smooth CSS Grid Collapse/Expand Container */}
        <div
          id={`faq-answer-${faq.id}`}
          role="region"
          aria-labelledby={`faq-question-${faq.id}`}
          className={`grid transition-all duration-300 ease-out ${
            isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <div className="pt-0 pb-5 sm:pb-6 px-5 sm:px-6 pl-14 sm:pl-16 rtl:pl-5 rtl:pr-14 sm:rtl:pr-16 text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed font-normal text-start border-t border-dashed border-gray-100 dark:border-slate-800/80 mt-1">
              <p className="pt-3">{faq.answer}</p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section
      ref={ref}
      id="faq"
      className="py-16 sm:py-20 lg:py-24 bg-transparent relative select-none overflow-hidden transition-colors duration-300"
      style={getBackgroundStyle()}
    >
      {/* Scoped CSS for search input transparency and CTA hover styles */}
      <style>{`
        .faq-cta-btn,
        .faq-cta-btn:hover,
        .faq-cta-btn:focus,
        .faq-cta-btn:active,
        .faq-cta-btn:visited {
          color: #ffffff !important;
        }
        .faq-cta-btn:hover {
          filter: brightness(0.92);
        }
        .faq-search-input,
        .faq-search-input:focus,
        .faq-search-input:active,
        .faq-search-input:hover {
          background-color: transparent !important;
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
          outline: none !important;
        }
      `}</style>

      {/* Ambient background glow aura */}
      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] sm:w-[1000px] h-[350px] sm:h-[450px] rounded-full pointer-events-none blur-3xl opacity-15 dark:opacity-10 -z-10"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${hexToRgba(primaryColor, 0.4)} 0%, transparent 70%)`,
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Centered Header Section */}
        <div
          className={`text-center max-w-3xl mx-auto mb-10 sm:mb-14 transition-all duration-700 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          {/* Eyebrow Pill */}
          <div
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold mb-4 backdrop-blur-md border shadow-2xs"
            style={{
              backgroundColor: hexToRgba(primaryColor, isDark ? 0.16 : 0.08),
              borderColor: hexToRgba(primaryColor, isDark ? 0.35 : 0.25),
              color: primaryColor,
            }}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{sectionData?.badge_text || t('FAQ & Knowledge Base')}</span>
          </div>

          {/* Main Headline */}
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-4 leading-[1.15]">
            {renderFormattedTitle(sectionData?.title)}
          </h2>

          {/* Subtitle */}
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed font-normal mb-8 max-w-2xl mx-auto">
            {sectionData?.subtitle ||
              t("Everything you need to know about our multi-store WhatsApp eCommerce platform. Can't find the answer you're looking for? Reach out anytime.")}
          </p>

          {/* Interactive Search Box */}
          <div className="max-w-md mx-auto mb-6">
            <div
              className={`relative flex items-center px-3.5 py-2.5 rounded-2xl border transition-all duration-300 shadow-2xs ${
                isDark
                  ? 'bg-slate-900/80 border-slate-800 focus-within:border-slate-700'
                  : 'bg-white border-gray-200/90 focus-within:border-gray-300'
              }`}
              style={{
                boxShadow: searchQuery ? `0 0 0 1px ${hexToRgba(primaryColor, 0.3)}` : undefined,
              }}
            >
              <Search className="w-4 h-4 text-gray-400 shrink-0 mr-2.5 rtl:mr-0 rtl:ml-2.5 pointer-events-none" />
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('Search questions or keywords...')}
                className="faq-search-input w-full py-1 bg-transparent! dark:bg-transparent! text-xs sm:text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 border-0 shadow-none focus-visible:ring-0 focus-visible:border-transparent focus:outline-hidden h-auto rounded-none px-0 font-medium"
                style={{ backgroundColor: 'transparent' }}
                aria-label={t('Search FAQs')}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="p-1 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors cursor-pointer"
                  aria-label={t('Clear search')}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {searchQuery && (
              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mt-2 px-1">
                <span>
                  {t('Showing {{count}} of {{total}} questions', {
                    count: filteredFaqs.length,
                    total: displayFaqs.length,
                  })}
                </span>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="font-semibold cursor-pointer hover:underline"
                  style={{ color: primaryColor }}
                >
                  {t('Reset filter')}
                </button>
              </div>
            )}
          </div>

          {/* Category Filter Pills (if categories available and > 1) */}
          {categories.length > 1 && !searchQuery && (
            <div className="flex items-center justify-center gap-2 overflow-x-auto pb-2 scrollbar-none flex-wrap">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer border ${
                  selectedCategory === 'all'
                    ? 'shadow-xs font-bold'
                    : isDark
                    ? 'border-slate-800 bg-slate-900/60 text-gray-400 hover:text-gray-200'
                    : 'border-gray-200 bg-gray-50/80 text-gray-600 hover:text-gray-900'
                }`}
                style={
                  selectedCategory === 'all'
                    ? {
                        backgroundColor: primaryColor,
                        borderColor: primaryColor,
                        color: '#ffffff',
                      }
                    : undefined
                }
              >
                {t('All Questions')} ({displayFaqs.length})
              </button>
              {categories.map((cat) => {
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer border ${
                      isSelected
                        ? 'shadow-xs font-bold'
                        : isDark
                        ? 'border-slate-800 bg-slate-900/60 text-gray-400 hover:text-gray-200'
                        : 'border-gray-200 bg-gray-50/80 text-gray-600 hover:text-gray-900'
                    }`}
                    style={
                      isSelected
                        ? {
                            backgroundColor: primaryColor,
                            borderColor: primaryColor,
                            color: '#ffffff',
                          }
                        : undefined
                    }
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 2 FAQs Per Line Layout (Dual Column) */}
        {filteredFaqs.length > 0 ? (
          <div
            className={`grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 items-start transition-all duration-700 delay-100 ease-out ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            {/* Column 1 (Left) */}
            <div className="space-y-4">
              {column1.map((faq, colIndex) => renderFaqCard(faq, colIndex * 2))}
            </div>

            {/* Column 2 (Right) */}
            <div className="space-y-4">
              {column2.map((faq, colIndex) => renderFaqCard(faq, colIndex * 2 + 1))}
            </div>
          </div>
        ) : (
          /* Empty State */
          <div
            className={`text-center py-12 px-6 rounded-3xl border max-w-xl mx-auto ${
              isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-gray-50/80 border-gray-200'
            }`}
          >
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-2xs"
              style={{
                backgroundColor: hexToRgba(primaryColor, 0.12),
                color: primaryColor,
              }}
            >
              <Search className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-gray-900 dark:text-gray-100 mb-1">
              {t('No matching questions found')}
            </h4>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mb-4 max-w-sm mx-auto">
              {isContactEnabled
                ? t("We couldn't find any questions matching \"{{query}}\". Try a different keyword or contact our support team.", {
                    query: searchQuery,
                  })
                : t("We couldn't find any questions matching \"{{query}}\". Try a different keyword.", {
                    query: searchQuery,
                  })}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer border shadow-2xs transition-all hover:scale-105"
              style={{
                backgroundColor: hexToRgba(primaryColor, isDark ? 0.2 : 0.1),
                borderColor: hexToRgba(primaryColor, 0.3),
                color: primaryColor,
              }}
            >
              <X className="w-3.5 h-3.5" />
              <span>{t('Clear search & show all')}</span>
            </button>
          </div>
        )}

        {/* Still Have Questions? Bottom Support Strip (Only shown if Contact section is enabled) */}
        {isContactEnabled && (
          <div
            className={`mt-12 sm:mt-16 transition-all duration-700 delay-200 ease-out ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            <div
              className={`rounded-3xl p-6 sm:p-8 border backdrop-blur-md flex flex-col sm:flex-row items-center justify-between gap-6 max-w-4xl mx-auto ${
                isDark
                  ? 'bg-slate-900/60 border-slate-800/90 shadow-lg'
                  : 'bg-white border-gray-200/90 shadow-sm'
              }`}
            >
              <div className="flex items-center gap-4 text-center sm:text-start">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-2xs"
                  style={{
                    backgroundColor: hexToRgba(primaryColor, isDark ? 0.2 : 0.1),
                    color: primaryColor,
                  }}
                >
                  <MessageCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-gray-100">
                    {sectionData?.cta_text || t('Still have questions?')}
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 font-normal mt-0.5">
                    {t('Can’t find the answer you’re looking for? Our friendly team is here to help.')}
                  </p>
                </div>
              </div>

              <a
                href="#contact"
                className="faq-cta-btn group inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-bold text-xs sm:text-sm text-white shadow-xs hover:shadow-md transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer shrink-0 !text-white hover:!text-white"
                style={{
                  background:
                    bgType === 'solid'
                      ? primaryColor
                      : `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
                  backgroundColor: primaryColor,
                  color: '#ffffff',
                }}
              >
                <span>{sectionData?.button_text || t('Contact Support')}</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}