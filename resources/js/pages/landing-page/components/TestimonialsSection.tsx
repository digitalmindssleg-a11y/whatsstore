import React, { useState, useEffect, useRef } from 'react';
import { usePage } from '@inertiajs/react';
import {
  Star,
  Quote,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useScrollAnimation } from '../../../hooks/useScrollAnimation';
import { getCookie, isDemoMode, getImagePath } from '@/utils/helpers';

interface Testimonial {
  id?: number;
  name: string;
  role: string;
  company?: string;
  content: string;
  avatar?: string;
  rating?: number;
}

interface TestimonialsSectionProps {
  brandColor?: string;
  testimonials?: Testimonial[];
  settings?: any;
  sectionData?: {
    title?: string;
    subtitle?: string;
    trust_title?: string;
    rating_score?: string;
    reviews_count?: string;
    trust_description?: string;
    layout?: 'featured' | 'grid' | string;
    background_color?: string;
    trust_stats?: Array<{
      value: string;
      label: string;
      color?: string;
    }>;
    testimonials?: Array<{
      name: string;
      role: string;
      company?: string;
      content: string;
      avatar?: string;
      rating: number;
    }>;
    [key: string]: any;
  };
}

export default function TestimonialsSection({
  testimonials = [],
  settings,
  sectionData,
  brandColor = '#10b77f',
}: TestimonialsSectionProps) {
  const { t } = useTranslation();
  const { ref, isVisible } = useScrollAnimation(0.08);
  const { globalSettings } = usePage().props as any;
  const layout = sectionData?.layout || 'featured';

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

  // Helper to extract initials
  const getInitials = (name?: string): string => {
    if (!name) return 'U';
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'U';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  // High quality default testimonials (fallback when no dynamic items exist)
  const defaultTestimonials: Testimonial[] = [
    {
      id: 1,
      name: 'Rushangi Agrawal',
      role: 'E-commerce Merchant',
      company: 'Shail Fashion Store',
      content:
        'WhatsStore transformed our business completely. Setting up our online store and integrating direct WhatsApp orders took minutes. Our customer engagement and order volume doubled within the first month!',
      rating: 5,
    },
    {
      id: 2,
      name: 'Alice Johnson',
      role: 'Store Owner',
      company: 'Artisan Bakery',
      content:
        'Managing our product catalog, variants, and customer orders directly on WhatsApp is effortless. Customers love receiving order confirmations and receipts right in their chat without cumbersome app downloads.',
      rating: 5,
    },
    {
      id: 3,
      name: 'Robert Smith',
      role: 'Head of Operations',
      company: 'GadgetZone Global',
      content:
        'The multi-store management and seamless payment integrations are game changers. We run three distinct niche stores under one admin dashboard with real-time inventory sync and multi-currency support.',
      rating: 5,
    },
    {
      id: 4,
      name: 'Maria Davis',
      role: 'Founder & CEO',
      company: 'Bloom Botanicals',
      content:
        'The responsive themes look stunning on mobile devices. Our checkout abandon rate dropped by 45% once customers could order directly via WhatsApp or standard payment gateways.',
      rating: 5,
    },
    {
      id: 5,
      name: 'David Lee',
      role: 'Digital Marketing Director',
      company: 'Urban Outfitters Co.',
      content:
        'Creating promotional campaigns with coupon codes, custom domains, and instant WhatsApp customer messaging has given us an incredible competitive edge. Highly recommended for modern sellers!',
      rating: 5,
    },
    {
      id: 6,
      name: 'Samantha Green',
      role: 'Retail Operations Lead',
      company: 'Gourmet Delights',
      content:
        'The real-time sales analytics and order tracking dashboards give our team instant visibility into best-selling products, revenue growth, and conversion rates across all our storefronts.',
      rating: 5,
    },
  ];

  // Dynamically resolve testimonials list
  const rawList =
    testimonials && testimonials.length > 0
      ? testimonials
      : sectionData?.testimonials && sectionData.testimonials.length > 0
      ? sectionData.testimonials
      : defaultTestimonials;

  const activeTestimonialsList: Testimonial[] = rawList.map((item, idx) => ({
    id: item.id || idx + 1,
    name: item.name || '',
    role: item.role || '',
    company: item.company || '',
    content: item.content || '',
    avatar: item.avatar || '',
    rating: Number(item.rating) || 5,
  }));

  // Dynamic rating score calculation (fallback if not explicitly configured)
  const dynamicAvgRating =
    activeTestimonialsList.length > 0
      ? (
          activeTestimonialsList.reduce((acc, cur) => acc + (cur.rating || 5), 0) /
          activeTestimonialsList.length
        ).toFixed(1)
      : '5.0';

  const ratingScore = sectionData?.rating_score || `${dynamicAvgRating}/5`;
  const reviewsCountText =
    sectionData?.reviews_count ||
    `${activeTestimonialsList.length} ${t('Verified Reviews')}`;
  const trustDescription =
    sectionData?.trust_description ||
    t('Customer experiences that speak for themselves');

  // Trust Indicators stats
  const trustStats =
    sectionData?.trust_stats && sectionData.trust_stats.length > 0
      ? sectionData.trust_stats
      : [
          { value: '15K+', label: t('Active Stores') },
          { value: '99%', label: t('Customer Satisfaction') },
          { value: '120K+', label: t('Orders Processed') },
        ];

  const showTrustStrip =
    sectionData?.show_trust_stats !== false &&
    sectionData?.trust_stats_enabled !== false &&
    trustStats.length > 0;

  // Carousel state
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

  // Auto advance carousel every 3 seconds (paused on hover)
  useEffect(() => {
    if (activeTestimonialsList.length <= 1 || isHovered) return;
    const timer = setInterval(() => {
      handleNext();
    }, 3000);

    return () => clearInterval(timer);
  }, [activeTestimonialsList.length, isHovered, activeIndex]);

  const handlePrev = () => {
    setActiveIndex(
      (prev) => (prev - 1 + activeTestimonialsList.length) % activeTestimonialsList.length
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % activeTestimonialsList.length);
  };

  // Touch swipe support
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartXRef.current - touchEndX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) handleNext();
      else handlePrev();
    }
    touchStartXRef.current = null;
  };

  const currentTestimonial =
    activeTestimonialsList[activeIndex] || activeTestimonialsList[0];

  // Title formatting helper
  const renderFormattedTitle = (rawTitle?: string) => {
    const defaultTitle = t('Why Businesses Trust Us? Hear It From Them!');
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

    const splitIndex = Math.max(1, words.length - 4);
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

  // Background style
  const getBackgroundStyle = () => {
    if (sectionData?.background_color && sectionData.background_color !== '#ffffff') {
      return { backgroundColor: sectionData.background_color };
    }
    return undefined;
  };

  return (
    <section
      id="testimonials"
      className="relative py-16 sm:py-20 lg:py-28 select-none bg-transparent overflow-hidden"
      style={getBackgroundStyle()}
      ref={ref}
    >
      {/* Keyframe animations */}
      <style>{`
        @keyframes testimonial-fade-slide {
          0% {
            opacity: 0;
            transform: translateY(12px) scale(0.99);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .animate-testimonial-fade-slide {
          animation: testimonial-fade-slide 0.38s cubic-bezier(0.16, 1, 0.3, 1) forwards;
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
            {sectionData?.subtitle ||
              t('Hear how businesses across industries are transforming the way they work with our platform')}
          </p>
        </div>

        {/* Featured Testimonials Modern Split Carousel */}
        {layout !== 'grid' ? (
          <div
            className={`grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch max-w-6xl mx-auto transition-all duration-700 delay-300 ease-out ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            {/* Left Card: Summary / Trust Score Card with dynamic primary color styling */}
            <div
              className="lg:col-span-4 flex flex-col justify-between p-6 sm:p-8 rounded-3xl border-2 backdrop-blur-md shadow-xs hover:shadow-md transition-all duration-300 text-center sm:text-start items-center sm:items-start min-h-[340px]"
              style={{
                borderColor: hexToRgba(primaryColor, 0.28),
                backgroundColor: hexToRgba(primaryColor, isDark ? 0.08 : 0.04),
              }}
            >
              <div>
                {/* Big Dynamic Rating */}
                <div className="text-4xl sm:text-5xl font-black tracking-tight text-gray-900 dark:text-gray-100">
                  {ratingScore}
                </div>

                {/* Dynamic Reviews Count styled with primary color */}
                <div
                  className="text-xs sm:text-sm font-bold mt-1.5 flex items-center justify-center sm:justify-start gap-1"
                  style={{ color: primaryColor }}
                >
                  <span>{reviewsCountText}</span>
                </div>

                {/* Dynamic Tagline Description */}
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-3 font-medium leading-relaxed max-w-[240px]">
                  {trustDescription}
                </p>
              </div>

              {/* Dynamic Initials / Avatar Stack */}
              <div className="w-full flex flex-col items-center sm:items-start pt-6">
                {activeTestimonialsList.length > 0 && (
                  <div className="flex items-center -space-x-2.5">
                    {activeTestimonialsList.slice(0, 3).map((item, idx) => {
                      const avatarUrl = item.avatar ? getImagePath(item.avatar) : null;
                      return (
                        <div
                          key={item.id || idx}
                          className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-full ring-2 ring-white dark:ring-gray-900 shadow-sm shrink-0 overflow-hidden"
                          style={{ backgroundColor: primaryColor }}
                        >
                          {avatarUrl ? (
                            <img
                              src={avatarUrl}
                              alt={item.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.currentTarget as HTMLElement).style.display = 'none';
                                const fallback = e.currentTarget.parentElement?.querySelector('.avatar-fallback');
                                if (fallback) (fallback as HTMLElement).style.display = 'flex';
                              }}
                            />
                          ) : null}
                          <div
                            className={`avatar-fallback w-full h-full flex items-center justify-center text-white font-bold text-xs ${
                              avatarUrl ? 'hidden' : 'flex'
                            }`}
                            style={{ backgroundColor: primaryColor }}
                          >
                            {getInitials(item.name)}
                          </div>
                        </div>
                      );
                    })}
                    {activeTestimonialsList.length > 3 && (
                      <div
                        className="w-10 h-10 sm:w-11 sm:h-11 rounded-full text-white ring-2 ring-white dark:ring-gray-900 flex items-center justify-center text-xs font-bold shadow-sm shrink-0"
                        style={{ backgroundColor: primaryColor }}
                      >
                        +{activeTestimonialsList.length - 3}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right Card: Active Dynamic Testimonial Slider Card */}
            {currentTestimonial && (
              <div
                className="lg:col-span-8 flex flex-col justify-between p-6 sm:p-8 md:p-10 rounded-3xl border border-gray-200/90 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-xl shadow-gray-200/40 dark:shadow-black/50 min-h-[340px] relative overflow-hidden transition-all duration-300"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                {/* Top Row: Stars rating with gold color + Elegant Quote Icon */}
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-4 sm:w-5 h-4 sm:h-5 transition-transform"
                          style={
                            idx < (currentTestimonial.rating || 5)
                              ? { color: '#f59e0b', fill: '#f59e0b' }
                              : { color: isDark ? '#374151' : '#e5e7eb', fill: 'transparent' }
                          }
                        />
                      ))}
                    </div>
                    <span className="text-xs sm:text-sm font-bold text-gray-700 dark:text-gray-300 ml-0.5">
                      ({currentTestimonial.rating || 5}/5)
                    </span>
                  </div>

                  {/* Dynamic Quote Icon with primary color */}
                  <div
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shrink-0 shadow-2xs"
                    style={{
                      backgroundColor: hexToRgba(primaryColor, 0.12),
                      color: primaryColor,
                    }}
                  >
                    <Quote className="w-4 h-4 sm:w-5 sm:h-5" style={{ fill: primaryColor }} />
                  </div>
                </div>

                {/* Main Dynamic Testimonial Quote with Animation */}
                <div className="relative my-4 sm:my-6 flex-1 flex flex-col justify-center">
                  <p
                    key={activeIndex}
                    className="text-base sm:text-lg md:text-xl text-gray-800 dark:text-gray-200 leading-relaxed font-normal italic animate-testimonial-fade-slide"
                  >
                    "{currentTestimonial.content}"
                  </p>
                </div>

                {/* Bottom Row: Dynamic Author details with Avatar on left, Carousel controls on right */}
                <div className="flex items-center justify-between pt-6 border-t border-gray-100 dark:border-gray-800/80 gap-4 mt-auto">
                  <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
                    <div
                      className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-full shrink-0 ring-2 ring-gray-100 dark:ring-gray-800 shadow-2xs overflow-hidden"
                      style={{ backgroundColor: primaryColor }}
                    >
                      {currentTestimonial.avatar ? (
                        <img
                          src={getImagePath(currentTestimonial.avatar)}
                          alt={currentTestimonial.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.currentTarget as HTMLElement).style.display = 'none';
                            const fallback = e.currentTarget.parentElement?.querySelector('.avatar-fallback');
                            if (fallback) (fallback as HTMLElement).style.display = 'flex';
                          }}
                        />
                      ) : null}
                      <div
                        className={`avatar-fallback w-full h-full flex items-center justify-center text-white font-bold text-sm ${
                          currentTestimonial.avatar ? 'hidden' : 'flex'
                        }`}
                        style={{ backgroundColor: primaryColor }}
                      >
                        {getInitials(currentTestimonial.name)}
                      </div>
                    </div>
                    <div className="text-start min-w-0">
                      <h4 className="text-sm sm:text-base font-bold text-gray-900 dark:text-gray-100 truncate">
                        {currentTestimonial.name}
                      </h4>
                      <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 truncate">
                        {currentTestimonial.role}
                        {currentTestimonial.company && (
                          <span>, {currentTestimonial.company}</span>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Navigation Arrow Controls (rendered only if multiple testimonials exist) */}
                  {activeTestimonialsList.length > 1 && (
                    <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={handlePrev}
                        aria-label="Previous testimonial"
                        className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-gray-200/90 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer shadow-2xs"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNext}
                        aria-label="Next testimonial"
                        className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-gray-200/90 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer shadow-2xs"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Grid Variant (when layout is explicitly configured as 'grid') */
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 max-w-6xl mx-auto transition-all duration-700 delay-300 ease-out ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            {activeTestimonialsList.map((item, idx) => (
              <div
                key={item.id || idx}
                className="group relative flex flex-col justify-between p-6 sm:p-7 rounded-3xl border border-gray-200/90 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, sIdx) => (
                        <Star
                          key={sIdx}
                          className="w-4 h-4"
                          style={
                            sIdx < (item.rating || 5)
                              ? { color: '#f59e0b', fill: '#f59e0b' }
                              : { color: isDark ? '#374151' : '#e5e7eb', fill: 'transparent' }
                          }
                        />
                      ))}
                    </div>
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: hexToRgba(primaryColor, 0.12),
                        color: primaryColor,
                      }}
                    >
                      <Quote className="w-3.5 h-3.5" style={{ fill: primaryColor }} />
                    </div>
                  </div>

                  <p className="text-sm sm:text-base text-gray-700 dark:text-gray-300 leading-relaxed italic mb-6">
                    "{item.content}"
                  </p>
                </div>

                <div className="flex items-center gap-3.5 pt-4 border-t border-gray-100 dark:border-gray-800/80">
                  <div
                    className="relative w-11 h-11 rounded-full shrink-0 ring-2 ring-gray-100 dark:ring-gray-800 shadow-2xs overflow-hidden"
                    style={{ backgroundColor: primaryColor }}
                  >
                    {item.avatar ? (
                      <img
                        src={getImagePath(item.avatar)}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.currentTarget as HTMLElement).style.display = 'none';
                          const fallback = e.currentTarget.parentElement?.querySelector('.avatar-fallback');
                          if (fallback) (fallback as HTMLElement).style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div
                      className={`avatar-fallback w-full h-full flex items-center justify-center text-white font-bold text-sm ${
                        item.avatar ? 'hidden' : 'flex'
                      }`}
                      style={{ backgroundColor: primaryColor }}
                    >
                      {getInitials(item.name)}
                    </div>
                  </div>
                  <div className="min-w-0 text-start">
                    <h4 className="text-sm sm:text-base font-bold text-gray-900 dark:text-gray-100 truncate">
                      {item.name}
                    </h4>
                    <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 truncate">
                      {item.role}
                      {item.company && <span>, {item.company}</span>}
                    </p>
                  </div>
                </div>

                {/* Bottom accent stripe on hover using primary color */}
                <div
                  className="absolute bottom-0 start-0 h-1 w-0 group-hover:w-full transition-all duration-500 rounded-b-3xl"
                  style={{ backgroundColor: primaryColor }}
                />
              </div>
            ))}
          </div>
        )}

        {/* All Trust Indicators Strip (displayed only if enabled and non-duplicate stats exist) */}
        {showTrustStrip && (
          <div
            className={`mt-12 sm:mt-16 text-center transition-all duration-700 delay-500 ease-out ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            <div
              className="max-w-4xl mx-auto rounded-3xl border backdrop-blur-md p-6 sm:p-8 shadow-xs"
              style={{
                borderColor: hexToRgba(primaryColor, 0.25),
                backgroundColor: hexToRgba(primaryColor, isDark ? 0.05 : 0.02),
              }}
            >
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-gray-100 mb-6">
                {sectionData?.trust_title || t('Trusted by Merchants & Entrepreneurs Worldwide')}
              </h3>
              <div className="flex justify-center items-center gap-8 sm:gap-16 flex-wrap">
                {trustStats.map((stat, index) => (
                  <div key={index} className="text-center min-w-[120px]">
                    <div
                      className="text-2xl sm:text-3xl font-black"
                      style={{ color: primaryColor }}
                    >
                      {stat.value}
                    </div>
                    <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-1 font-medium">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}