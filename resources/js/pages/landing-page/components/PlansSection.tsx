import React, { useState } from 'react';
import { Check, ArrowRight, Zap, Shield } from 'lucide-react';
import { Link, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { useScrollAnimation } from '../../../hooks/useScrollAnimation';
import { isUserRegistrationEnabled, getCookie, isDemoMode } from '@/utils/helpers';
import { formatCurrency } from '@/utils/currency-helper';

// Simple encryption function for plan ID (Store2025 key for WhatsStore)
const encryptPlanId = (planId: number): string => {
  const key = 'Store2025';
  const str = planId.toString();
  let encrypted = '';
  for (let i = 0; i < str.length; i++) {
    encrypted += String.fromCharCode(str.charCodeAt(i) ^ key.charCodeAt(i % key.length));
  }
  return btoa(encrypted);
};

interface Plan {
  id: number;
  name: string;
  description: string;
  price: number;
  yearly_price?: number;
  duration: string;
  features?: string[];
  is_popular?: boolean;
  is_plan_enable: string;
  stats?: {
    businesses?: string | number;
    users?: string | number;
    products_per_store?: string | number;
    storage?: string | number;
    templates?: string | number;
    [key: string]: any;
  };
}

interface PlansSectionProps {
  brandColor?: string;
  plans: Plan[];
  settings?: any;
  sectionData?: {
    title?: string;
    subtitle?: string;
    faq_text?: string;
  };
}

function PlansSection({ plans = [], settings, sectionData, brandColor = '#10b77f' }: PlansSectionProps) {
  const { t, i18n } = useTranslation();
  const [, forceUpdate] = React.useReducer((x) => x + 1, 0);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const { ref, isVisible } = useScrollAnimation(0.08);
  const { props } = usePage();
  const isDemo = isDemoMode(props);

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
    themeMode = (props as any).globalSettings?.themeMode || 'light';
  }

  const isDark = themeMode === 'dark';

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

  // Primary color derived from settings theme or brandColor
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

  const renderFormattedTitle = (rawTitle?: string) => {
    const defaultText = t('Choose Your WhatsStore Plan');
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

  const formatStatValue = (val: any) => {
    if (val === -1 || val === '-1' || val === 'Unlimited' || val === '-1 GB') return t('Unlimited');
    if (val === undefined || val === null || val === '') return 'N/A';
    return String(val);
  };

  const renderPrice = (amount: number) => {
    if (amount === 0) return formatCurrency(amount);
    try {
      return formatCurrency(amount);
    } catch {
      return `$${amount}`;
    }
  };

  // Force re-render when language changes
  React.useEffect(() => {
    const handleLanguageChange = () => {
      forceUpdate();
    };
    i18n.on('languageChanged', handleLanguageChange);
    return () => i18n.off('languageChanged', handleLanguageChange);
  }, [i18n]);

  // Filter enabled plans
  const enabledPlans = (plans || []).filter((plan) => plan.is_plan_enable === 'on');

  // Default fallback plans if none provided
  const defaultPlans: Plan[] = [
    {
      id: 1,
      name: 'Starter',
      description: 'Ideal for small businesses and sellers getting started with WhatsStore',
      price: 19,
      yearly_price: 190,
      duration: 'month',
      stats: {
        businesses: 1,
        products_per_store: 50,
        users: 2,
        storage: '5 GB',
      },
      features: [
        '1 Online Store',
        'Direct WhatsApp Cart & Orders',
        'Standard Store Themes',
        'Basic Sales Reports',
        'Email Support',
      ],
      is_popular: false,
      is_plan_enable: 'on',
    },
    {
      id: 2,
      name: 'Growth Pro',
      description: 'Comprehensive multi-store solution for rapidly scaling brands',
      price: 49,
      yearly_price: 470,
      duration: 'month',
      stats: {
        businesses: 5,
        products_per_store: 500,
        users: 10,
        storage: '25 GB',
      },
      features: [
        '5 Online Stores',
        'Unlimited WhatsApp Orders',
        'Custom Domain & SSL',
        '30+ Payment Gateways',
        'All 7+ Premium Themes',
        'Advanced Inventory & Analytics',
      ],
      is_popular: true,
      is_plan_enable: 'on',
    },
    {
      id: 3,
      name: 'Enterprise Scale',
      description: 'Advanced capabilities, custom domain routing, and priority support for large retailers',
      price: 99,
      yearly_price: 950,
      duration: 'month',
      stats: {
        businesses: 'Unlimited',
        products_per_store: 'Unlimited',
        users: 'Unlimited',
        storage: '100 GB',
      },
      features: [
        'Unlimited Stores',
        'Unlimited Products & Catalogs',
        'Custom Subdomains & Multi-domain',
        'AI Product Descriptions',
        '24/7 Dedicated Support',
      ],
      is_popular: false,
      is_plan_enable: 'on',
    },
  ];

  const displayPlans = enabledPlans.length > 0 ? enabledPlans : defaultPlans;

  const getPrice = (plan: Plan) => {
    if (billingCycle === 'yearly' && plan.yearly_price) {
      return plan.yearly_price;
    }
    return plan.price;
  };

  const getPlanIcon = (index: number, isPopular: boolean) => {
    if (isPopular) return <Zap className="w-6 h-6" />;
    return <Shield className="w-6 h-6" />;
  };

  const hasPopular = displayPlans.some((p) => p.is_popular);

  return (
    <section
      id="pricing"
      className="relative py-16 sm:py-20 lg:py-28 select-none bg-transparent overflow-hidden"
      ref={ref}
    >
      {/* Scoped button hover styles */}
      <style>{`
        .plan-cta-btn,
        .plan-cta-btn:hover,
        .plan-cta-btn:focus,
        .plan-cta-btn:active,
        .plan-cta-btn:visited {
          color: #ffffff !important;
        }
        .plan-cta-btn:hover {
          filter: brightness(0.92);
        }
      `}</style>

      {/* Ambient background glow with primary color */}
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
            className={`text-base sm:text-lg md:text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto mb-8 leading-relaxed font-normal transition-all duration-700 delay-200 ease-out ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
            }`}
          >
            {sectionData?.subtitle || t('Start with our free plan and upgrade as your store network grows.')}
          </p>

          {/* Billing Cycle Toggle */}
          <div className="inline-flex items-center gap-3 p-1.5 rounded-full border border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md shadow-xs">
            <button
              type="button"
              onClick={() => setBillingCycle('monthly')}
              className={`px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                billingCycle === 'monthly'
                  ? 'text-white shadow-xs'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
              }`}
              style={billingCycle === 'monthly' ? { backgroundColor: primaryColor } : undefined}
            >
              {t('Monthly')}
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle('yearly')}
              className={`px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                billingCycle === 'yearly'
                  ? 'text-white shadow-xs'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
              }`}
              style={billingCycle === 'yearly' ? { backgroundColor: primaryColor } : undefined}
            >
              {t('Yearly')}
            </button>
          </div>
        </div>

        {/* 3 Plans Grid with Popular Plan at Center */}
        <div
          className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 items-stretch max-w-6xl mx-auto pt-10 sm:pt-12 transition-all duration-700 delay-300 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          {displayPlans.map((plan, index) => {
            const isCenter = plan.is_popular || (!hasPopular && displayPlans.length === 3 && index === 1);

            if (isCenter) {
              return (
                <div
                  key={plan.id}
                  className="relative flex flex-col justify-between rounded-3xl border-2 transition-all duration-300 md:-translate-y-4 md:scale-[1.03] z-20 shadow-2xl p-6 sm:p-8"
                  style={{
                    borderColor: primaryColor,
                    background: 'linear-gradient(165deg, #243447 0%, #1e293b 60%, #1a2332 100%)',
                    color: '#ffffff',
                    boxShadow: `0 22px 50px -12px ${hexToRgba(primaryColor, 0.4)}, 0 0 0 1px ${hexToRgba(primaryColor, 0.35)} inset`,
                  }}
                >
                  {/* Subtle top primary glow aura inside card */}
                  <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
                    <div
                      className="absolute top-0 inset-x-0 h-32 opacity-20"
                      style={{
                        background: `radial-gradient(ellipse at 50% 0%, ${primaryColor} 0%, transparent 75%)`,
                      }}
                    />
                  </div>

                  {/* Top Popular Tab (integrated trapezoid tab from reference UI) */}
                  <div className="absolute -top-[29px] left-1/2 -translate-x-1/2 z-30 flex items-center justify-center pointer-events-none">
                    <div className="relative flex items-center justify-center">
                      <svg
                        width="164"
                        height="30"
                        viewBox="0 0 164 30"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        className="filter drop-shadow-xs"
                      >
                        <path
                          d="M13 2.5C14.2 0.9 16.1 0 18.2 0H145.8C147.9 0 149.8 0.9 151 2.5L164 30H0L13 2.5Z"
                          fill={isDark ? hexToRgba(primaryColor, 0.28) : hexToRgba(primaryColor, 0.20)}
                          stroke={primaryColor}
                          strokeWidth="1.5"
                        />
                      </svg>
                      <span
                        className="absolute inset-0 flex items-center justify-center text-xs font-bold tracking-wider select-none pb-0.5"
                        style={{ color: primaryColor }}
                      >
                        {t('Most Popular')}
                      </span>
                    </div>
                  </div>

                  <div>
                    {/* Top Icon Badge */}
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xs"
                      style={{
                        backgroundColor: hexToRgba(primaryColor, 0.22),
                        color: primaryColor,
                      }}
                    >
                      {getPlanIcon(index, true)}
                    </div>

                    {/* Plan Name */}
                    <h3 className="text-2xl sm:text-3xl font-black text-white text-center mb-2 tracking-tight">
                      {plan.name}
                    </h3>

                    {/* Price */}
                    <div className="text-center my-4">
                      <div
                        className="text-5xl sm:text-6xl font-black tracking-tight font-mono"
                        style={{ color: primaryColor }}
                      >
                        {getPrice(plan) === 0 ? renderPrice(0) : renderPrice(getPrice(plan))}
                      </div>
                      <div className="text-xs sm:text-sm text-gray-300 mt-1.5 font-medium">
                        {billingCycle === 'yearly' ? t('/year') : t('/month')}
                      </div>
                    </div>

                    {/* CTA Button */}
                    <div className="my-6">
                      {isUserRegistrationEnabled() ? (
                        <Link
                          href={route('register', { plan: encryptPlanId(plan.id) })}
                          className="plan-cta-btn block w-full py-3.5 px-6 rounded-xl font-bold text-sm sm:text-base text-center shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer !text-white hover:!text-white"
                          style={{ backgroundColor: primaryColor, color: '#ffffff' }}
                        >
                          <span>{plan.price === 0 ? t('Signup for free') : t('Get Started')}</span>
                          <ArrowRight className="w-4 h-4 inline-block ml-1.5 rtl:mr-1.5" />
                        </Link>
                      ) : (
                        <Link
                          href={route('login')}
                          className="plan-cta-btn block w-full py-3.5 px-6 rounded-xl font-bold text-sm sm:text-base text-center shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer !text-white hover:!text-white"
                          style={{ backgroundColor: primaryColor, color: '#ffffff' }}
                        >
                          <span>{t('Login')}</span>
                          <ArrowRight className="w-4 h-4 inline-block ml-1.5 rtl:mr-1.5" />
                        </Link>
                      )}
                    </div>

                    {/* Description */}
                    {plan.description && (
                      <p className="text-xs sm:text-sm text-gray-300 text-center leading-relaxed mb-6 font-medium">
                        {plan.description}
                      </p>
                    )}
                  </div>

                  <div>
                    {/* What's Included Section */}
                    {plan.stats && (
                      <div className="mb-6 pt-5 border-t border-slate-700/80">
                        <div
                          className="text-xs font-bold tracking-wider mb-3.5 text-start"
                          style={{
                            color: primaryColor,
                            textTransform: 'uppercase',
                          }}
                        >
                          {t("What's Included")}
                        </div>
                        <div className="space-y-2.5">
                          {plan.stats?.businesses !== undefined && (
                            <div className="flex items-center justify-between text-xs sm:text-sm">
                              <span className="text-gray-300">{t('Stores')}</span>
                              <span className="font-bold text-white">
                                {formatStatValue(plan.stats?.businesses)}
                              </span>
                            </div>
                          )}
                          {plan.stats?.products_per_store !== undefined && (
                            <div className="flex items-center justify-between text-xs sm:text-sm">
                              <span className="text-gray-300">{t('Products per Store')}</span>
                              <span className="font-bold text-white">
                                {formatStatValue(plan.stats?.products_per_store)}
                              </span>
                            </div>
                          )}
                          {plan.stats?.users !== undefined && (
                            <div className="flex items-center justify-between text-xs sm:text-sm">
                              <span className="text-gray-300">{t('Users per Store')}</span>
                              <span className="font-bold text-white">
                                {formatStatValue(plan.stats?.users)}
                              </span>
                            </div>
                          )}
                          {plan.stats?.templates !== undefined && (
                            <div className="flex items-center justify-between text-xs sm:text-sm">
                              <span className="text-gray-300">{t('Themes')}</span>
                              <span className="font-bold text-white">
                                {formatStatValue(plan.stats?.templates)}
                              </span>
                            </div>
                          )}
                          {plan.stats?.storage !== undefined && (
                            <div className="flex items-center justify-between text-xs sm:text-sm">
                              <span className="text-gray-300">{t('Storage')}</span>
                              <span className="font-bold text-white">
                                {formatStatValue(plan.stats?.storage)}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Features List */}
                    {plan.features && plan.features.length > 0 && (
                      <div className="pt-5 border-t border-slate-700/80">
                        <div
                          className="text-xs font-bold tracking-wider mb-3 text-start"
                          style={{
                            color: primaryColor,
                            textTransform: 'uppercase',
                          }}
                        >
                          {t('Features')}
                        </div>
                        <ul className="space-y-2.5">
                          {plan.features.map((feature, fIdx) => (
                            <li
                              key={fIdx}
                              className="flex items-center gap-2.5 text-xs sm:text-sm text-gray-200"
                            >
                              <div
                                className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                                style={{
                                  backgroundColor: hexToRgba(primaryColor, 0.25),
                                  color: primaryColor,
                                }}
                              >
                                <Check className="w-3 h-3" />
                              </div>
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              );
            }

            // Side Cards
            return (
              <div
                key={plan.id}
                className="relative flex flex-col justify-between rounded-3xl border transition-all duration-300 hover:shadow-xl hover:-translate-y-1 p-6 sm:p-8 backdrop-blur-md"
                style={{
                  borderColor: hexToRgba(primaryColor, 0.25),
                  backgroundColor: hexToRgba(primaryColor, isDark ? 0.05 : 0.02),
                }}
              >
                <div>
                  {/* Top Icon Badge */}
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-2xs"
                    style={{
                      backgroundColor: hexToRgba(primaryColor, 0.12),
                      color: primaryColor,
                    }}
                  >
                    {getPlanIcon(index, false)}
                  </div>

                  {/* Plan Name */}
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 text-center mb-2">
                    {plan.name}
                  </h3>

                  {/* Price */}
                  <div className="text-center my-4">
                    <div
                      className="text-4xl sm:text-5xl font-black tracking-tight font-mono"
                      style={{ color: primaryColor }}
                    >
                      {getPrice(plan) === 0 ? renderPrice(0) : renderPrice(getPrice(plan))}
                    </div>
                    <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1.5 font-medium">
                      {billingCycle === 'yearly' ? t('/year') : t('/month')}
                    </div>
                  </div>

                  {/* CTA Button */}
                  <div className="my-6">
                    {isUserRegistrationEnabled() ? (
                      <Link
                        href={route('register', { plan: encryptPlanId(plan.id) })}
                        className="plan-cta-btn block w-full py-3.5 px-6 rounded-xl font-bold text-sm sm:text-base text-center shadow-xs hover:shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer !text-white hover:!text-white"
                        style={{ backgroundColor: primaryColor, color: '#ffffff' }}
                      >
                        <span>{plan.price === 0 ? t('Signup for free') : t('Get Started')}</span>
                        <ArrowRight className="w-4 h-4 inline-block ml-1.5 rtl:mr-1.5" />
                      </Link>
                    ) : (
                      <Link
                        href={route('login')}
                        className="plan-cta-btn block w-full py-3.5 px-6 rounded-xl font-bold text-sm sm:text-base text-center shadow-xs hover:shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer !text-white hover:!text-white"
                        style={{ backgroundColor: primaryColor, color: '#ffffff' }}
                      >
                        <span>{t('Login')}</span>
                        <ArrowRight className="w-4 h-4 inline-block ml-1.5 rtl:mr-1.5" />
                      </Link>
                    )}
                  </div>

                  {/* Description */}
                  {plan.description && (
                    <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 text-center leading-relaxed mb-6 font-medium">
                      {plan.description}
                    </p>
                  )}
                </div>

                <div>
                  {/* What's Included Section */}
                  {plan.stats && (
                    <div className="mb-6 pt-5 border-t border-gray-200/70 dark:border-gray-800">
                      <div
                        className="text-xs font-bold tracking-wider mb-3.5 text-start"
                        style={{
                          color: isDark ? '#9ca3af' : '#4b5563',
                          textTransform: 'uppercase',
                        }}
                      >
                        {t("What's Included")}
                      </div>
                      <div className="space-y-2.5">
                        {plan.stats?.businesses !== undefined && (
                          <div className="flex items-center justify-between text-xs sm:text-sm">
                            <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>
                              {t('Stores')}
                            </span>
                            <span className={`font-bold ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                              {formatStatValue(plan.stats?.businesses)}
                            </span>
                          </div>
                        )}
                        {plan.stats?.products_per_store !== undefined && (
                          <div className="flex items-center justify-between text-xs sm:text-sm">
                            <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>
                              {t('Products per Store')}
                            </span>
                            <span className={`font-bold ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                              {formatStatValue(plan.stats?.products_per_store)}
                            </span>
                          </div>
                        )}
                        {plan.stats?.users !== undefined && (
                          <div className="flex items-center justify-between text-xs sm:text-sm">
                            <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>
                              {t('Users per Store')}
                            </span>
                            <span className={`font-bold ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                              {formatStatValue(plan.stats?.users)}
                            </span>
                          </div>
                        )}
                        {plan.stats?.templates !== undefined && (
                          <div className="flex items-center justify-between text-xs sm:text-sm">
                            <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>
                              {t('Themes')}
                            </span>
                            <span className={`font-bold ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                              {formatStatValue(plan.stats?.templates)}
                            </span>
                          </div>
                        )}
                        {plan.stats?.storage !== undefined && (
                          <div className="flex items-center justify-between text-xs sm:text-sm">
                            <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>
                              {t('Storage')}
                            </span>
                            <span className={`font-bold ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                              {formatStatValue(plan.stats?.storage)}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Features List */}
                  {plan.features && plan.features.length > 0 && (
                    <div className="pt-5 border-t border-gray-200/70 dark:border-gray-800">
                      <div
                        className="text-xs font-bold tracking-wider mb-3 text-start"
                        style={{
                          color: isDark ? '#9ca3af' : '#4b5563',
                          textTransform: 'uppercase',
                        }}
                      >
                        {t('Features')}
                      </div>
                      <ul className="space-y-2.5">
                        {plan.features.map((feature, fIdx) => (
                          <li
                            key={fIdx}
                            className={`flex items-center gap-2.5 text-xs sm:text-sm ${
                              isDark ? 'text-gray-300' : 'text-gray-700'
                            }`}
                          >
                            <div
                              className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                              style={{
                                backgroundColor: hexToRgba(primaryColor, 0.12),
                                color: primaryColor,
                              }}
                            >
                              <Check className="w-3 h-3" />
                            </div>
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* FAQ Link */}
        {sectionData?.faq_text && (
          <div className="text-center mt-12 sm:mt-16">
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
              {sectionData.faq_text}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default PlansSection;
