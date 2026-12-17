import React, { useState, useRef, useEffect, useCallback } from 'react';
import { usePage } from '@inertiajs/react';
import {
  Linkedin,
  Twitter,
  Mail,
  Github,
  Globe,
  Briefcase,
  ArrowRight,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useScrollAnimation } from '../../../hooks/useScrollAnimation';
import { getImagePath, isDemoMode, getCookie } from '@/utils/helpers';

interface TeamMember {
  name: string;
  role: string;
  bio: string;
  image?: string;
  linkedin?: string;
  twitter?: string;
  email?: string;
  github?: string;
}

interface TeamSectionProps {
  brandColor?: string;
  settings?: any;
  sectionData?: {
    badge_text?: string;
    title?: string;
    subtitle?: string;
    background_color?: string;
    members?: TeamMember[] | string;
    show_cta?: boolean;
    cta_enabled?: boolean;
    cta_title?: string;
    cta_description?: string;
    cta_button_text?: string;
    cta_button_link?: string;
  };
}

export default function TeamSection({
  settings,
  sectionData,
  brandColor = '#10b77f',
}: TeamSectionProps) {
  const { t } = useTranslation();
  const { ref, isVisible } = useScrollAnimation(0.08);
  const { props } = usePage();
  const globalSettings = (props as any).globalSettings;

  const carouselRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // RTL detection (reactive to DOM direction and language changes)
  const [isRtl, setIsRtl] = useState(false);

  useEffect(() => {
    const checkRtl = () => {
      if (typeof document === 'undefined') return;
      const htmlDir = document.documentElement.getAttribute('dir') || document.documentElement.dir;
      const bodyDir = document.body.getAttribute('dir') || document.body.dir;
      const currentLang = (globalSettings as any)?.defaultLanguage || (props as any)?.userLanguage || '';
      const isRtlLang = ['ar', 'he', 'fa', 'ur'].includes(currentLang);
      const isRtlSetting = (globalSettings as any)?.layoutDirection === 'right';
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
  const secondaryColor = (themeConfig.secondary_color && themeConfig.secondary_color !== '#8b5cf6')
    ? themeConfig.secondary_color
    : defaultSecondary;

  const isGradient = String(themeConfig.bg_type || '').toLowerCase() === 'gradient';
  const bgType = isGradient ? 'gradient' : 'solid';

  const getImageUrl = (path?: string) => {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    return getImagePath(path);
  };

  const getInitials = (name?: string) => {
    if (!name) return 'WS';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const defaultMembers: TeamMember[] = [
    {
      name: 'Alex Rodriguez',
      role: t('CEO & Founder'),
      bio: t('Visionary eCommerce leader with 12+ years spearheading multi-store commerce and WhatsApp shopping platforms.'),
      image: '',
      linkedin: 'https://linkedin.com',
      twitter: 'https://twitter.com',
      email: 'alex@whatsstore.com',
    },
    {
      name: 'Sarah Chen',
      role: t('Chief Technology Officer'),
      bio: t('Distributed systems architect dedicated to high-availability multi-store infrastructure and seamless payment integrations.'),
      image: '',
      linkedin: 'https://linkedin.com',
      twitter: 'https://twitter.com',
      email: 'sarah@whatsstore.com',
    },
    {
      name: 'Elena Rostova',
      role: t('Head of Product Design'),
      bio: t('User experience specialist crafting high-converting storefront themes and effortless mobile WhatsApp checkout workflows.'),
      image: '',
      linkedin: 'https://linkedin.com',
      twitter: 'https://twitter.com',
      email: 'elena@whatsstore.com',
    },
    {
      name: 'Michael Thompson',
      role: t('Head of Merchant Growth'),
      bio: t('Championing merchant success, social selling strategies, and global multi-currency eCommerce expansion.'),
      image: '',
      linkedin: 'https://linkedin.com',
      twitter: 'https://twitter.com',
      email: 'michael@whatsstore.com',
    },
  ];

  let rawMembers = sectionData?.members;
  if (typeof rawMembers === 'string') {
    try {
      rawMembers = JSON.parse(rawMembers);
    } catch {
      rawMembers = [];
    }
  }

  const teamMembers = (Array.isArray(rawMembers) && rawMembers.length > 0)
    ? rawMembers
    : defaultMembers;

  const checkScrollState = useCallback(() => {
    if (!carouselRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = carouselRef.current;
    const maxScroll = Math.max(0, scrollWidth - clientWidth);
    const currentScroll = isRtl ? Math.abs(scrollLeft) : scrollLeft;

    setCanScrollLeft(currentScroll > 15);
    setCanScrollRight(currentScroll < maxScroll - 15);

    const firstCard = carouselRef.current.firstElementChild as HTMLElement;
    if (firstCard) {
      const cardWidth = firstCard.offsetWidth + 24;
      const index = Math.round(currentScroll / cardWidth);
      setActiveIndex(Math.min(Math.max(0, index), teamMembers.length - 1));
    }
  }, [teamMembers.length, isRtl]);

  useEffect(() => {
    const el = carouselRef.current;
    if (!el) return;
    checkScrollState();
    el.addEventListener('scroll', checkScrollState, { passive: true });
    window.addEventListener('resize', checkScrollState);
    return () => {
      el.removeEventListener('scroll', checkScrollState);
      window.removeEventListener('resize', checkScrollState);
    };
  }, [checkScrollState]);

  const scrollPrev = () => {
    if (!carouselRef.current) return;
    const firstCard = carouselRef.current.firstElementChild as HTMLElement;
    const scrollAmount = firstCard ? firstCard.offsetWidth + 24 : 360;
    const direction = isRtl ? 1 : -1;
    carouselRef.current.scrollBy({ left: direction * scrollAmount, behavior: 'smooth' });
  };

  const scrollNext = () => {
    if (!carouselRef.current) return;
    const firstCard = carouselRef.current.firstElementChild as HTMLElement;
    const scrollAmount = firstCard ? firstCard.offsetWidth + 24 : 360;
    const direction = isRtl ? -1 : 1;
    carouselRef.current.scrollBy({ left: direction * scrollAmount, behavior: 'smooth' });
  };

  const scrollToIndex = (idx: number) => {
    if (!carouselRef.current) return;
    const firstCard = carouselRef.current.firstElementChild as HTMLElement;
    const cardWidth = firstCard ? firstCard.offsetWidth + 24 : 360;
    const targetLeft = isRtl ? -idx * cardWidth : idx * cardWidth;
    carouselRef.current.scrollTo({ left: targetLeft, behavior: 'smooth' });
    setActiveIndex(idx);
  };

  const renderFormattedTitle = (rawTitle?: string) => {
    const defaultText = t('Meet Our Leadership Team');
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

  return (
    <section
      ref={ref}
      className="py-16 sm:py-20 lg:py-24 bg-transparent relative select-none overflow-hidden transition-colors duration-300"
      style={getBackgroundStyle()}
    >
      {/* Scoped CSS for seamless scrollbar removal & CTA button hover */}
      <style>{`
        .team-scroll-track::-webkit-scrollbar {
          display: none;
        }
        .team-scroll-track {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .team-cta-btn,
        .team-cta-btn:hover,
        .team-cta-btn:focus,
        .team-cta-btn:active,
        .team-cta-btn:visited {
          color: #ffffff !important;
        }
        .team-cta-btn:hover {
          filter: brightness(0.92);
        }
      `}</style>

      {/* Ambient background glow aura */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] sm:w-[1000px] h-[350px] sm:h-[450px] rounded-full pointer-events-none blur-3xl opacity-15 dark:opacity-10 -z-10"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${hexToRgba(primaryColor, 0.4)} 0%, transparent 70%)`,
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header Section with Navigation Controls */}
        <div
          className={`flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12 sm:mb-14 transition-all duration-700 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          <div className="max-w-2xl text-start">
            {/* Eyebrow Pill */}
            <div
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold mb-4 backdrop-blur-md border shadow-xs transition-all duration-300"
              style={{
                backgroundColor: hexToRgba(primaryColor, isDark ? 0.16 : 0.08),
                borderColor: hexToRgba(primaryColor, isDark ? 0.35 : 0.25),
                color: primaryColor,
              }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{sectionData?.badge_text || t('Our People')}</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-3 leading-[1.15]">
              {renderFormattedTitle(sectionData?.title)}
            </h2>

            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              {sectionData?.subtitle ||
                t('We are a passionate team of eCommerce specialists, designers, and engineers committed to making multi-store selling effortless.')}
            </p>
          </div>

          {/* Carousel Navigation Buttons */}
          <div className="flex items-center gap-3 shrink-0 self-start md:self-end">
            <button
              type="button"
              onClick={scrollPrev}
              disabled={!canScrollLeft}
              className={`w-11 h-11 rounded-full border flex items-center justify-center transition-all duration-200 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                isDark
                  ? 'bg-slate-900/80 border-slate-800 text-gray-200 hover:bg-slate-800 shadow-sm'
                  : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 shadow-xs'
              }`}
              style={{
                boxShadow: canScrollLeft ? `0 2px 8px ${hexToRgba(primaryColor, 0.15)}` : undefined,
              }}
              onMouseEnter={(e) => {
                if (canScrollLeft) {
                  e.currentTarget.style.borderColor = primaryColor;
                  e.currentTarget.style.color = primaryColor;
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '';
                e.currentTarget.style.color = '';
              }}
              aria-label={t('Previous team members')}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={scrollNext}
              disabled={!canScrollRight}
              className={`w-11 h-11 rounded-full border flex items-center justify-center transition-all duration-200 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                isDark
                  ? 'bg-slate-900/80 border-slate-800 text-gray-200 hover:bg-slate-800 shadow-sm'
                  : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 shadow-xs'
              }`}
              style={{
                boxShadow: canScrollRight ? `0 2px 8px ${hexToRgba(primaryColor, 0.15)}` : undefined,
              }}
              onMouseEnter={(e) => {
                if (canScrollRight) {
                  e.currentTarget.style.borderColor = primaryColor;
                  e.currentTarget.style.color = primaryColor;
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '';
                e.currentTarget.style.color = '';
              }}
              aria-label={t('Next team members')}
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Fluid Horizontal Team Carousel (Non-Grid Layout) */}
        <div
          ref={carouselRef}
          className="team-scroll-track flex items-stretch gap-6 sm:gap-7 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-4 pt-2 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8"
        >
          {teamMembers.map((member, index) => {
            const imageUrl = member.image ? getImageUrl(member.image) : null;
            const isFeatured = index === activeIndex;

            return (
              <div
                key={index}
                className={`group relative w-[290px] sm:w-[330px] md:w-[360px] shrink-0 snap-center rounded-3xl p-6 sm:p-8 flex flex-col justify-between border backdrop-blur-md transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl ${
                  isDark
                    ? 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/90'
                    : 'bg-white/85 border-gray-200/90 hover:border-gray-300 hover:bg-white shadow-xs'
                } ${
                  isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                }`}
                style={{
                  transitionDelay: `${index * 80}ms`,
                  boxShadow: isFeatured
                    ? `0 14px 40px -12px ${hexToRgba(primaryColor, isDark ? 0.35 : 0.2)}`
                    : undefined,
                  borderColor: isFeatured ? hexToRgba(primaryColor, 0.45) : undefined,
                }}
              >
                {/* Top Subtle Hover Accent Line */}
                <div
                  className="absolute inset-x-0 -top-px h-1 rounded-t-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{
                    backgroundImage: `linear-gradient(90deg, transparent, ${primaryColor}, transparent)`,
                  }}
                />

                {/* Ambient Halo Behind Member */}
                <div
                  className="absolute top-10 left-1/2 -translate-x-1/2 w-32 h-32 rounded-full blur-2xl opacity-0 group-hover:opacity-25 transition-opacity duration-500 pointer-events-none"
                  style={{ backgroundColor: primaryColor }}
                />

                <div>
                  {/* Avatar / Profile Frame */}
                  <div className="relative mb-6 flex justify-center">
                    <div
                      className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl p-1 transition-transform duration-500 group-hover:scale-105 shadow-md"
                      style={{
                        background:
                          bgType === 'solid'
                            ? primaryColor
                            : `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
                        backgroundColor: primaryColor,
                      }}
                    >
                      <div className="w-full h-full rounded-[22px] overflow-hidden bg-white dark:bg-gray-950 flex items-center justify-center relative shadow-inner">
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={member.name}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                            onError={(e) => {
                              (e.currentTarget as HTMLElement).style.display = 'none';
                              const fallback = e.currentTarget.parentElement?.querySelector('.avatar-fallback');
                              if (fallback) (fallback as HTMLElement).style.display = 'flex';
                            }}
                          />
                        ) : null}
                        <div
                          className={`avatar-fallback w-full h-full flex items-center justify-center font-black text-xl sm:text-2xl text-white tracking-wider ${
                            imageUrl ? 'hidden' : 'flex'
                          }`}
                          style={{
                            background:
                              bgType === 'solid'
                                ? primaryColor
                                : `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
                            backgroundColor: primaryColor,
                          }}
                        >
                          {getInitials(member.name)}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Role Pill */}
                  {member.role && (
                    <div className="text-center mb-2.5">
                      <span
                        className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold tracking-wide transition-colors duration-300"
                        style={{
                          backgroundColor: hexToRgba(primaryColor, isDark ? 0.18 : 0.08),
                          color: primaryColor,
                          border: `1px solid ${hexToRgba(primaryColor, isDark ? 0.35 : 0.25)}`,
                        }}
                      >
                        {member.role}
                      </span>
                    </div>
                  )}

                  {/* Name */}
                  <h3 className="text-lg sm:text-xl font-bold text-center text-gray-900 dark:text-gray-100 mb-2.5 transition-colors duration-300">
                    {member.name}
                  </h3>

                  {/* Bio */}
                  {member.bio && (
                    <p className="text-xs sm:text-sm text-center text-gray-600 dark:text-gray-400 leading-relaxed mb-6 line-clamp-3 font-normal">
                      {member.bio}
                    </p>
                  )}
                </div>

                {/* Social & Contact Actions */}
                <div className="pt-4 border-t border-gray-100 dark:border-slate-800 flex items-center justify-center gap-2.5 w-full">
                  {member.linkedin && (
                    <a
                      href={member.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${member.name} LinkedIn`}
                      className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300 border cursor-pointer hover:scale-110 ${
                        isDark
                          ? 'border-slate-800 bg-slate-950/70 text-gray-400 hover:text-white'
                          : 'border-gray-200 bg-gray-50/80 text-gray-600 hover:text-gray-900 shadow-2xs'
                      }`}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = primaryColor;
                        e.currentTarget.style.borderColor = primaryColor;
                        e.currentTarget.style.color = '#ffffff';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '';
                        e.currentTarget.style.borderColor = '';
                        e.currentTarget.style.color = '';
                      }}
                    >
                      <Linkedin className="w-4 h-4" />
                    </a>
                  )}

                  {member.twitter && (
                    <a
                      href={member.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${member.name} Twitter / X`}
                      className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300 border cursor-pointer hover:scale-110 ${
                        isDark
                          ? 'border-slate-800 bg-slate-950/70 text-gray-400 hover:text-white'
                          : 'border-gray-200 bg-gray-50/80 text-gray-600 hover:text-gray-900 shadow-2xs'
                      }`}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = primaryColor;
                        e.currentTarget.style.borderColor = primaryColor;
                        e.currentTarget.style.color = '#ffffff';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '';
                        e.currentTarget.style.borderColor = '';
                        e.currentTarget.style.color = '';
                      }}
                    >
                      <Twitter className="w-4 h-4" />
                    </a>
                  )}

                  {member.github && (
                    <a
                      href={member.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${member.name} GitHub`}
                      className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300 border cursor-pointer hover:scale-110 ${
                        isDark
                          ? 'border-slate-800 bg-slate-950/70 text-gray-400 hover:text-white'
                          : 'border-gray-200 bg-gray-50/80 text-gray-600 hover:text-gray-900 shadow-2xs'
                      }`}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = primaryColor;
                        e.currentTarget.style.borderColor = primaryColor;
                        e.currentTarget.style.color = '#ffffff';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '';
                        e.currentTarget.style.borderColor = '';
                        e.currentTarget.style.color = '';
                      }}
                    >
                      <Github className="w-4 h-4" />
                    </a>
                  )}

                  {member.email && (
                    <a
                      href={`mailto:${member.email}`}
                      aria-label={`Email ${member.name}`}
                      className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300 border cursor-pointer hover:scale-110 ${
                        isDark
                          ? 'border-slate-800 bg-slate-950/70 text-gray-400 hover:text-white'
                          : 'border-gray-200 bg-gray-50/80 text-gray-600 hover:text-gray-900 shadow-2xs'
                      }`}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = primaryColor;
                        e.currentTarget.style.borderColor = primaryColor;
                        e.currentTarget.style.color = '#ffffff';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '';
                        e.currentTarget.style.borderColor = '';
                        e.currentTarget.style.color = '';
                      }}
                    >
                      <Mail className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Interactive Progress Indicators (Pagination Dots) */}
        {teamMembers.length > 1 && (
          <div className="flex items-center justify-center gap-2 mt-6">
            {teamMembers.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => scrollToIndex(idx)}
                className={`transition-all duration-300 cursor-pointer rounded-full ${
                  idx === activeIndex
                    ? 'w-7 h-2 shadow-xs'
                    : 'w-2 h-2 bg-gray-300 dark:bg-gray-700 hover:bg-gray-400 dark:hover:bg-gray-600'
                }`}
                style={idx === activeIndex ? { backgroundColor: primaryColor } : undefined}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        )}

        {/* Join Team CTA Strip */}
        {sectionData?.show_cta !== false &&
          sectionData?.cta_enabled !== false &&
          (sectionData?.cta_title || sectionData?.cta_description || sectionData?.cta_button_text) && (
            <div
              className={`mt-12 sm:mt-16 lg:mt-20 transition-all duration-700 ease-out ${
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
              }`}
              style={{ transitionDelay: '300ms' }}
            >
              <div
                className={`relative overflow-hidden rounded-3xl p-8 sm:p-10 lg:p-12 border backdrop-blur-xl transition-all duration-500 shadow-xl ${
                  isDark
                    ? (bgType === 'gradient'
                        ? 'bg-gradient-to-br from-slate-900/95 via-slate-900/80 to-slate-800/70 border-slate-700/60'
                        : 'bg-slate-900/90 border-slate-800')
                    : (bgType === 'gradient'
                        ? 'bg-gradient-to-br from-white/95 via-white/90 to-gray-50/80 border-gray-200/90 shadow-sm'
                        : 'bg-white border-gray-200 shadow-sm')
                }`}
              >
                {/* Ambient Background Backlight */}
                <div
                  className="absolute -right-20 -top-20 w-72 h-72 rounded-full blur-3xl opacity-15 pointer-events-none"
                  style={{ backgroundColor: primaryColor }}
                />
                {bgType === 'gradient' && (
                  <div
                    className="absolute -left-20 -bottom-20 w-72 h-72 rounded-full blur-3xl opacity-15 pointer-events-none"
                    style={{ backgroundColor: secondaryColor }}
                  />
                )}

                <div className="relative z-10 max-w-3xl mx-auto text-center flex flex-col items-center">
                  <div
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold mb-4 backdrop-blur-md border shadow-2xs"
                    style={{
                      backgroundColor: hexToRgba(primaryColor, isDark ? 0.18 : 0.08),
                      borderColor: hexToRgba(primaryColor, isDark ? 0.35 : 0.25),
                      color: primaryColor,
                    }}
                  >
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>{t("We're Hiring!")}</span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-gray-900 dark:text-gray-100 mb-4 tracking-tight">
                    {sectionData?.cta_title || t('Want to Join Our Team?')}
                  </h3>

                  <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 leading-relaxed mb-8 max-w-2xl font-normal">
                    {sectionData?.cta_description ||
                      t("We're always looking for talented individuals to shape the future of multi-store e-commerce and WhatsApp commerce.")}
                  </p>

                  <a
                    href={sectionData?.cta_button_link || '#contact'}
                    className="team-cta-btn group inline-flex items-center gap-2.5 px-8 py-3.5 rounded-xl font-bold text-white shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 cursor-pointer !text-white hover:!text-white"
                    style={{
                      background:
                        bgType === 'solid'
                          ? primaryColor
                          : `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
                      backgroundColor: primaryColor,
                      color: '#ffffff',
                    }}
                  >
                    <span>{sectionData?.cta_button_text || t('View Open Positions')}</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                  </a>
                </div>
              </div>
            </div>
          )}
      </div>
    </section>
  );
}