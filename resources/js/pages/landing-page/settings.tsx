import React, { useState } from 'react';
import { useForm, usePage, router } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Save, Eye, Settings as SettingsIcon, Type, Info, Phone, Globe, Palette, Image, Users, Code, Search, Layout, Monitor, FileText, Award, Mail, CreditCard, HelpCircle, Trash2, Plus, X, GripVertical, ArrowUpDown, Check, Sparkles, ShoppingBag } from 'lucide-react';
import MediaPicker from '@/components/MediaPicker';
import { Link } from '@inertiajs/react';
import { PageTemplate } from '@/components/page-template';
import { SettingsSection } from '@/components/settings-section';
import { toast } from '@/components/custom-toast';
import { Toaster } from '@/components/ui/toaster';
import { Separator } from '@/components/ui/separator';
import FeaturesSection from './settings-features';
import AboutSection from './settings-about';
import ContactSection from './settings-contact';
import TemplatesSection from './settings-templates';
import { getStoreThemes } from '@/data/storeThemes';

import { defaultLandingPageSections } from './templates/default-sections';
import { useBrand } from '@/contexts/BrandContext';
import { THEME_COLORS } from '@/hooks/use-appearance';
import { getImagePath } from '@/utils/helpers';



interface Settings {
  company_name: string;
  contact_email: string;
  contact_phone: string;
  contact_address: string;
  config_sections?: {
    sections: Array<{
      key: string;
      [key: string]: any;
    }>;
  };
}

interface PageProps {
  settings: Settings;
  customPages?: Array<{
    id: number;
    title: string;
    slug: string;
  }>;
  flash?: {
    success?: string;
    error?: string;
  };
  globalSettings?: any;
}

export default function LandingPageSettings() {
  const { t } = useTranslation();
  const pageProps = usePage<PageProps>().props;
  const { settings, flash, globalSettings } = pageProps;
  const customPages = pageProps.customPages || [];
  const { themeColor, customColor } = useBrand();
  const brandColor = themeColor === 'custom' ? customColor : THEME_COLORS[themeColor as keyof typeof THEME_COLORS];
  const [activeSection, setActiveSection] = useState<'general' | 'header' | 'hero' | 'features' | 'screenshots' | 'themes' | 'howitworks' | 'customerjourney' | 'whychooseus' | 'about' | 'team' | 'testimonials' | 'plans' | 'faq' | 'newsletter' | 'contact' | 'footer' | 'order' | 'advanced'>('general');
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Helper to get full URL for images
  const getImageUrl = (path: string) => {
    if (!path) return null;
    return getImagePath(path);
  };

  // Helper function for consistent dark mode styling
  const sectionClasses = "bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm";
  const headingClasses = "text-lg font-semibold text-gray-900 dark:text-gray-100";
  const subheadingClasses = "text-sm text-gray-500 dark:text-gray-400";

  // Helper function to convert full URL to relative path for database storage
  const convertToRelativePath = (url: string): string => {
    if (!url) return url;
    if (!url.startsWith('http')) return url;
    const storageIndex = url.indexOf('/storage/');
    return storageIndex !== -1 ? url.substring(storageIndex) : url;
  };

  // Helper function to convert relative path to full URL for display
  const getDisplayUrl = (path: string): string => {
    if (!path) return '';
    return getImagePath(path);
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

  const { data, setData, post, processing, errors } = useForm<Settings>({
    company_name: settings.company_name,
    contact_email: settings.contact_email,
    contact_phone: settings.contact_phone,
    contact_address: settings.contact_address,
    config_sections: settings.config_sections && settings.config_sections.sections && settings.config_sections.sections.length > 0
      ? {
        sections: settings.config_sections.sections || [],
        theme: {
          bg_type: 'solid',
          bg_shape: 'none',
          gradient_direction: 'vertical',
          ...defaultLandingPageSections.theme,
          ...(settings.config_sections.theme || {})
        },
        seo: settings.config_sections.seo || defaultLandingPageSections.seo,
        section_order: (() => {
          const base = settings.config_sections.section_order || defaultLandingPageSections.section_order;
          const next = [...base];
          if (!next.includes('how_it_works')) {
            const idx = next.indexOf('themes');
            if (idx !== -1) next.splice(idx + 1, 0, 'how_it_works');
            else next.push('how_it_works');
          }
          if (!next.includes('customer_journey')) {
            const hiwIdx = next.indexOf('how_it_works');
            if (hiwIdx !== -1) next.splice(hiwIdx + 1, 0, 'customer_journey');
            else next.push('customer_journey');
          }
          return next;
        })(),
        section_visibility: {
          ...defaultLandingPageSections.section_visibility,
          ...(settings.config_sections.section_visibility || {})
        }
      }
      : defaultLandingPageSections
  });

  const getSectionData = (key: string) => {
    return data.config_sections?.sections?.find(section => section.key === key) || {};
  };

  const updateSectionData = (key: string, updates: any) => {
    const sections = [...(data.config_sections?.sections || [])];
    const sectionIndex = sections.findIndex(section => section.key === key);

    if (sectionIndex >= 0) {
      sections[sectionIndex] = { ...sections[sectionIndex], ...updates };
    } else {
      sections.push({ key, ...updates });
    }

    setData('config_sections', {
      ...data.config_sections,
      sections
    });
  };

  const updateThemeData = (updates: any) => {
    setData('config_sections', {
      ...data.config_sections,
      theme: { ...data.config_sections?.theme, ...updates }
    });
  };


  const updateSectionVisibility = (sectionKey: string, visible: boolean) => {
    setData('config_sections', {
      ...data.config_sections,
      section_visibility: { ...data.config_sections?.section_visibility, [sectionKey]: visible }
    });
  };

  const updateSectionOrder = (newOrder: string[]) => {
    setData('config_sections', {
      ...data.config_sections,
      section_order: newOrder
    });
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('text/plain', index.toString());
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    const dragIndex = parseInt(e.dataTransfer.getData('text/plain'));
    const currentOrder = [...(data.config_sections?.section_order || [])];
    const draggedItem = currentOrder[dragIndex];
    currentOrder.splice(dragIndex, 1);
    currentOrder.splice(dropIndex, 0, draggedItem);
    updateSectionOrder(currentOrder);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setData(name as keyof Settings, value);
  };

  const saveSettings = () => {
    setIsLoading(true);

    // Debug: Log the data being sent

    router.post(route('landing-page.settings.update'), data, {
      preserveScroll: true,
      onSuccess: (page) => {
        setIsLoading(false);
        const successMessage = page.props.flash?.success || t('Landing page settings saved successfully');
        const errorMessage = page.props.flash?.error;

        if (successMessage && !errorMessage) {
          toast.success(successMessage);
        } else if (errorMessage) {
          toast.error(errorMessage);
        }
      },
      onError: (errors) => {
        setIsLoading(false);
        const errorMessage = errors.error || Object.values(errors).join(', ') || t('Failed to save landing page settings');
        toast.error(errorMessage);
      }
    });
  };

  return (
    <PageTemplate
      title={t("Landing Page Settings")}
      url="/landing-page/settings"
      description={t("Manage your landing page content, sections, and design settings.")}
      breadcrumbs={[
        { title: t('Dashboard'), href: route('dashboard') },
        { title: t('Landing Page Settings') }
      ]}
      action={
        <div className="flex gap-2">
          <Link
            href={route('landing-page')}
            className="inline-flex items-center gap-2 px-4 py-2 text-white rounded-lg transition-colors"
            style={{ backgroundColor: brandColor }}
          >
            <Eye className="w-4 h-4" />
            {t("View Landing Page")}
          </Link>
        </div>
      }
    >
      <style>{`
            main {
            max-width: 100vw;
            overflow-x: clip !important;
            }
            body {
            overflow-x: clip !important;
            }
        `}</style>
      <SettingsSection
        title={t('Landing Page Settings')}
        description={t('Customize your landing page content and appearance')}
        action={
          <Button onClick={saveSettings} disabled={isLoading} size="sm" className="w-full sm:w-auto flex items-center justify-center">
            <Save className="h-4 w-4 mr-2 shrink-0" />
            <span className="truncate">{isLoading ? t('Saving...') : t('Save Changes')}</span>
          </Button>
        }
      >
        {/* Mobile Sidebar Toggle */}
        <div className="xl:hidden mb-4">
          <Button
            variant="outline"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-full flex items-center justify-center gap-2"
          >
            <Layout className="h-4 w-4" />
            {t('Sections')}
            {sidebarOpen ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          </Button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className={`lg:col-span-1 ${sidebarOpen ? 'block' : 'hidden xl:block'}`}>
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-sm sticky top-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 px-2">{t('Sections')}</h3>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="lg:hidden p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Search */}
              <div className="mb-4 px-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    type="text"
                    placeholder={t('Search sections...')}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 h-8 text-sm border-gray-200 dark:border-gray-700 dark:bg-gray-900"
                  />
                </div>
              </div>
              <nav className="space-y-1">
                {(() => {
                  const allSections = [
                    { key: 'general', label: t('General'), icon: SettingsIcon, group: 'Setup' },
                    { key: 'order', label: t('Order'), icon: ArrowUpDown, group: 'Setup' },
                    { key: 'advanced', label: t('Advanced'), icon: Code, group: 'Setup' },
                    { key: 'header', label: t('Header'), icon: Layout, group: 'Layout' },
                    { key: 'hero', label: t('Hero'), icon: Type, group: 'Layout' },
                    { key: 'footer', label: t('Footer'), icon: Globe, group: 'Layout' },
                    { key: 'features', label: t('Features'), icon: Award, group: 'Content' },
                    { key: 'screenshots', label: t('Screenshots'), icon: Monitor, group: 'Content' },
                    { key: 'themes', label: t('Themes'), icon: Palette, group: 'Content' },
                    { key: 'howitworks', label: t('How It Works'), icon: Sparkles, group: 'Content' },
                    { key: 'customerjourney', label: t('Customer Journey'), icon: ShoppingBag, group: 'Content' },
                    { key: 'whychooseus', label: t('Why Us'), icon: Users, group: 'Content' },
                    { key: 'about', label: t('About'), icon: Info, group: 'Content' },
                    { key: 'team', label: t('Team'), icon: Users, group: 'Social' },
                    { key: 'testimonials', label: t('Testimonials'), icon: Award, group: 'Social' },
                    { key: 'plans', label: t('Plans'), icon: CreditCard, group: 'Social' },
                    { key: 'faq', label: t('FAQ'), icon: HelpCircle, group: 'Engagement' },
                    { key: 'newsletter', label: t('Newsletter'), icon: Mail, group: 'Engagement' },
                    { key: 'contact', label: t('Contact'), icon: Phone, group: 'Engagement' }
                  ];

                  const filteredSections = searchTerm
                    ? allSections.filter(section =>
                      section.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      section.group.toLowerCase().includes(searchTerm.toLowerCase())
                    )
                    : allSections;

                  if (searchTerm && filteredSections.length > 0) {
                    // Show filtered results without groups
                    return (
                      <div className="space-y-1">
                        {filteredSections.map(section => {
                          const IconComponent = section.icon;
                          return (
                            <button
                              key={section.key}
                              onClick={() => {
                                setActiveSection(section.key as any);
                                setSidebarOpen(false);
                                setSearchTerm('');
                              }}
                              className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors text-left ${activeSection === section.key
                                ? 'text-white dark:text-white shadow-sm'
                                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                                }`}
                              style={activeSection === section.key ? {
                                backgroundColor: brandColor
                              } : {}}
                            >
                              <IconComponent className="h-4 w-4" />
                              <div>
                                <div>{section.label}</div>
                                <div className="text-xs opacity-75">{section.group}</div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    );
                  }

                  if (searchTerm && filteredSections.length === 0) {
                    return (
                      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">{t('No sections found')}</p>
                      </div>
                    );
                  }

                  // Show grouped sections when no search
                  return (
                    <>
                      {/* Setup Group */}
                      <div className="mb-4">
                        <div className="text-xs font-medium text-gray-500 dark:text-gray-400 tracking-wider px-2 mb-2">
                          {t('Setup')}
                        </div>
                        {[
                          { key: 'general', label: t('General'), icon: SettingsIcon },
                          { key: 'order', label: t('Order'), icon: ArrowUpDown },
                          { key: 'advanced', label: t('Advanced'), icon: Code }
                        ].map(section => (
                          <button
                            key={section.key}
                            onClick={() => {
                              setActiveSection(section.key as any);
                              setSidebarOpen(false);
                            }}
                            className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors text-left cursor-pointer ${activeSection === section.key
                              ? 'text-white dark:text-white shadow-sm'
                              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                              }`}
                            style={activeSection === section.key ? {
                              backgroundColor: brandColor
                            } : {}}
                          >
                            <section.icon className="h-4 w-4" />
                            {section.label}
                          </button>
                        ))}
                      </div>

                      {/* Layout Group */}
                      <div className="mb-4">
                        <div className="text-xs font-medium text-gray-500 dark:text-gray-400 tracking-wider px-2 mb-2">
                          {t('Layout')}
                        </div>
                        {[
                          { key: 'header', label: t('Header'), icon: Layout },
                          { key: 'hero', label: t('Hero'), icon: Type },
                          { key: 'footer', label: t('Footer'), icon: Globe }
                        ].map(section => (
                          <button
                            key={section.key}
                            onClick={() => {
                              setActiveSection(section.key as any);
                              setSidebarOpen(false);
                            }}
                            className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors text-left cursor-pointer ${activeSection === section.key
                              ? 'text-white dark:text-white shadow-sm'
                              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                              }`}
                            style={activeSection === section.key ? {
                              backgroundColor: brandColor
                            } : {}}
                          >
                            <section.icon className="h-4 w-4" />
                            {section.label}
                          </button>
                        ))}
                      </div>

                      {/* Content Group */}
                      <div className="mb-4">
                        <div className="text-xs font-medium text-gray-500 dark:text-gray-400 tracking-wider px-2 mb-2">
                          {t('Content')}
                        </div>
                        {[
                          { key: 'features', label: t('Features'), icon: Award },
                          { key: 'screenshots', label: t('Screenshots'), icon: Monitor },
                          { key: 'themes', label: t('Themes'), icon: Palette },
                          { key: 'howitworks', label: t('How It Works'), icon: Sparkles },
                          { key: 'customerjourney', label: t('Customer Journey'), icon: ShoppingBag },
                          { key: 'whychooseus', label: t('Why Us'), icon: Users },
                          { key: 'about', label: t('About'), icon: Info }
                        ].map(section => (
                          <button
                            key={section.key}
                            onClick={() => {
                              setActiveSection(section.key as any);
                              setSidebarOpen(false);
                            }}
                            className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors text-left cursor-pointer ${activeSection === section.key
                              ? 'text-white dark:text-white shadow-sm'
                              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                              }`}
                            style={activeSection === section.key ? {
                              backgroundColor: brandColor
                            } : {}}
                          >
                            <section.icon className="h-4 w-4" />
                            {section.label}
                          </button>
                        ))}
                      </div>

                      {/* Social Group */}
                      <div className="mb-4">
                        <div className="text-xs font-medium text-gray-500 dark:text-gray-400 tracking-wider px-2 mb-2">
                          {t('Social')}
                        </div>
                        {[
                          { key: 'team', label: t('Team'), icon: Users },
                          { key: 'testimonials', label: t('Testimonials'), icon: Award },
                          { key: 'plans', label: t('Plans'), icon: CreditCard }
                        ].map(section => (
                          <button
                            key={section.key}
                            onClick={() => {
                              setActiveSection(section.key as any);
                              setSidebarOpen(false);
                            }}
                            className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors text-left cursor-pointer ${activeSection === section.key
                              ? 'text-white dark:text-white shadow-sm'
                              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                              }`}
                            style={activeSection === section.key ? {
                              backgroundColor: brandColor
                            } : {}}
                          >
                            <section.icon className="h-4 w-4" />
                            {section.label}
                          </button>
                        ))}
                      </div>

                      {/* Engagement Group */}
                      <div className="mb-4">
                        <div className="text-xs font-medium text-gray-500 dark:text-gray-400 tracking-wider px-2 mb-2">
                          {t('Engagement')}
                        </div>
                        {[
                          { key: 'faq', label: t('FAQ'), icon: HelpCircle },
                          { key: 'newsletter', label: t('Newsletter'), icon: Mail },
                          { key: 'contact', label: t('Contact'), icon: Phone }
                        ].map(section => (
                          <button
                            key={section.key}
                            onClick={() => {
                              setActiveSection(section.key as any);
                              setSidebarOpen(false);
                            }}
                            className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors text-left cursor-pointer ${activeSection === section.key
                              ? 'text-white dark:text-white shadow-sm'
                              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                              }`}
                            style={activeSection === section.key ? {
                              backgroundColor: brandColor
                            } : {}}
                          >
                            <section.icon className="h-4 w-4" />
                            {section.label}
                          </button>
                        ))}
                      </div>
                    </>
                  );
                })()}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Section Header */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg" style={{ backgroundColor: brandColor + '20' }}>
                  {(() => {
                    const sectionIcons = {
                      general: SettingsIcon,
                      order: ArrowUpDown,
                      advanced: Code,
                      header: Layout,
                      hero: Type,
                      footer: Globe,
                      features: Award,
                      screenshots: Monitor,
                      themes: Palette,
                      howitworks: Sparkles,
                      customerjourney: ShoppingBag,
                      whychooseus: Users,
                      about: Info,
                      team: Users,
                      testimonials: Award,
                      plans: CreditCard,
                      faq: HelpCircle,
                      newsletter: Mail,
                      contact: Phone
                    };
                    const IconComponent = sectionIcons[activeSection] || SettingsIcon;
                    return <IconComponent className="h-5 w-5" style={{ color: brandColor }} />;
                  })()}
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                    {(() => {
                      const sectionTitles = {
                        general: t('General Settings'),
                        order: t('Section Order'),
                        advanced: t('Advanced Settings'),
                        header: t('Header Configuration'),
                        hero: t('Hero Section'),
                        footer: t('Footer Settings'),
                        features: t('Features Section'),
                        screenshots: t('Screenshots Gallery'),
                        themes: t('Themes Section'),
                        howitworks: t('How It Works Section'),
                        customerjourney: t('Customer Journey Section'),
                        whychooseus: t('Why Choose Us'),
                        about: t('About Section'),
                        team: t('Team Section'),
                        testimonials: t('Testimonials'),
                        plans: t('Pricing Plans'),
                        faq: t('FAQ Section'),
                        newsletter: t('Newsletter'),
                        contact: t('Contact Section')
                      };
                      return sectionTitles[activeSection] || t('Settings');
                    })()}
                  </h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {(() => {
                      const sectionDescriptions = {
                        general: t('Configure basic company information and theme colors'),
                        order: t('Drag and drop to reorder sections on your landing page'),
                        advanced: t('Custom CSS and JavaScript'),
                        header: t('Customize header appearance and navigation'),
                        hero: t('Configure the main hero section with title, subtitle and CTA'),
                        footer: t('Footer content, links and social media'),
                        features: t('Showcase your product features and benefits'),
                        screenshots: t('Display application screenshots and demos'),
                        themes: t('Choose store themes to showcase and configure call to action'),
                        howitworks: t('Configure the interactive Storefront-to-WhatsApp workflow steps'),
                        customerjourney: t('Configure the interactive Customer Checkout to WhatsApp Order journey'),
                        whychooseus: t('Highlight reasons why customers should choose you'),
                        about: t('Tell your company story and mission'),
                        team: t('Showcase your team members and their roles'),
                        testimonials: t('Display customer reviews and testimonials'),
                        plans: t('Configure pricing plans and features'),
                        faq: t('Frequently asked questions and answers'),
                        newsletter: t('Newsletter subscription and benefits'),
                        contact: t('Contact form and company information')
                      };
                      return sectionDescriptions[activeSection] || t('Customize your landing page');
                    })()}
                  </p>
                </div>
              </div>
            </div>

            {/* General Section */}
            {activeSection === 'general' && (
              <div className="space-y-6">
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                      <Type className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Company Information')}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{t('Basic company details for your landing page')}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <Label htmlFor="company_name" className="text-sm font-medium text-gray-900 dark:text-gray-100 flex items-center gap-2">
                        <SettingsIcon className="h-4 w-4" style={{ color: brandColor }} />
                        {t('Company Name')}
                      </Label>
                      <Input
                        id="company_name"
                        name="company_name"
                        value={data.company_name}
                        onChange={handleInputChange}
                        placeholder={t('Your Company Name')}
                        className="h-10 border-gray-200 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                        style={{ '--tw-ring-color': brandColor + '33' } as React.CSSProperties}
                      />
                      {errors.company_name && (
                        <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 p-2 rounded-md border border-red-200">
                          <X className="h-4 w-4" />
                          {errors.company_name}
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="contact_email">{t('Contact Email')}</Label>
                      <Input
                        id="contact_email"
                        name="contact_email"
                        type="email"
                        value={data.contact_email}
                        onChange={handleInputChange}
                        placeholder={t('support@company.com')}
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="contact_phone">{t('Contact Phone')}</Label>
                      <Input
                        id="contact_phone"
                        name="contact_phone"
                        value={data.contact_phone}
                        onChange={handleInputChange}
                        placeholder={t('+1 (555) 123-4567')}
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="contact_address">{t('Contact Address')}</Label>
                      <Input
                        id="contact_address"
                        name="contact_address"
                        value={data.contact_address}
                        onChange={handleInputChange}
                        placeholder={t('123 Business Ave, City, State')}
                      />
                    </div>
                  </div>

                  <div className="mt-6 p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/80">
                    <h4 className="text-sm font-semibold mb-3 text-gray-900 dark:text-gray-100">{t('Theme Colors')}</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-3">
                        <Label htmlFor="general_primary_color">{t('Primary Color')}</Label>
                        <div className="flex gap-2">
                          <Input
                            id="general_primary_color"
                            type="color"
                            value={data.config_sections?.theme?.primary_color || brandColor || '#10b77f'}
                            onChange={(e) => {
                              const newPrimary = e.target.value;
                              updateThemeData({
                                primary_color: newPrimary,
                                secondary_color: deriveHarmoniousColor(newPrimary, 25, 0.04),
                                accent_color: deriveHarmoniousColor(newPrimary, -25, -0.04),
                              });
                            }}
                            className="w-16 h-10 p-1 cursor-pointer"
                          />
                          <Input
                            value={data.config_sections?.theme?.primary_color || brandColor || '#10b77f'}
                            onChange={(e) => {
                              const newPrimary = e.target.value;
                              updateThemeData({
                                primary_color: newPrimary,
                                secondary_color: deriveHarmoniousColor(newPrimary, 25, 0.04),
                                accent_color: deriveHarmoniousColor(newPrimary, -25, -0.04),
                              });
                            }}
                            placeholder={brandColor || '#10b77f'}
                          />
                        </div>
                      </div>

                      <div className="space-y-3">
                        <Label htmlFor="general_secondary_color">{t('Secondary Color')}</Label>
                        <div className="flex gap-2">
                          <Input
                            id="general_secondary_color"
                            type="color"
                            value={data.config_sections?.theme?.secondary_color || deriveHarmoniousColor(data.config_sections?.theme?.primary_color || brandColor || '#10b77f', 25, 0.04)}
                            onChange={(e) => updateThemeData({ secondary_color: e.target.value })}
                            className="w-16 h-10 p-1 cursor-pointer"
                          />
                          <Input
                            value={data.config_sections?.theme?.secondary_color || deriveHarmoniousColor(data.config_sections?.theme?.primary_color || brandColor || '#10b77f', 25, 0.04)}
                            onChange={(e) => updateThemeData({ secondary_color: e.target.value })}
                            placeholder={deriveHarmoniousColor(data.config_sections?.theme?.primary_color || brandColor || '#10b77f', 25, 0.04)}
                          />
                        </div>
                      </div>

                      <div className="space-y-3">
                        <Label htmlFor="general_accent_color">{t('Accent Color')}</Label>
                        <div className="flex gap-2">
                          <Input
                            id="general_accent_color"
                            type="color"
                            value={data.config_sections?.theme?.accent_color || deriveHarmoniousColor(data.config_sections?.theme?.primary_color || brandColor || '#10b77f', -25, -0.04)}
                            onChange={(e) => updateThemeData({ accent_color: e.target.value })}
                            className="w-16 h-10 p-1 cursor-pointer"
                          />
                          <Input
                            value={data.config_sections?.theme?.accent_color || deriveHarmoniousColor(data.config_sections?.theme?.primary_color || brandColor || '#10b77f', -25, -0.04)}
                            onChange={(e) => updateThemeData({ accent_color: e.target.value })}
                            placeholder={deriveHarmoniousColor(data.config_sections?.theme?.primary_color || brandColor || '#10b77f', -25, -0.04)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Background Style & Variants */}
                  <div className="mt-6 p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/80">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg shrink-0">
                        <Palette className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                      </div>
                      <div>
                        <h4 className="text-base font-semibold text-gray-900 dark:text-gray-100">{t('Background Style & Variants')}</h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{t('Global background style and shape animations across all landing page sections')}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-3">
                        <Label htmlFor="global_bg_type">{t('Background Type')}</Label>
                        <Select
                          value={data.config_sections?.theme?.bg_type || 'solid'}
                          onValueChange={(value) => updateThemeData({ bg_type: value })}
                        >
                          <SelectTrigger id="global_bg_type" className="w-full">
                            <SelectValue placeholder={t('Select background type')} />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="solid">{t('Solid Surface')}</SelectItem>
                            <SelectItem value="gradient">{t('Modern Brand Gradient')}</SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground">{t('Dynamically derived from theme colors and appearance mode')}</p>
                      </div>

                      <div className="space-y-3">
                        <Label htmlFor="global_bg_shape">{t('Background Shapes & Animations')}</Label>
                        <Select
                          value={data.config_sections?.theme?.bg_shape || 'none'}
                          onValueChange={(value) => updateThemeData({ bg_shape: value })}
                        >
                          <SelectTrigger id="global_bg_shape" className="w-full">
                            <SelectValue placeholder={t('Select background shape')} />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">{t('None (Clean)')}</SelectItem>
                            <SelectItem value="dots">{t('Dot Matrix (Animated)')}</SelectItem>
                            <SelectItem value="square">{t('Squares / Grid Lines')}</SelectItem>
                            <SelectItem value="circle">{t('Concentric Circles')}</SelectItem>
                            <SelectItem value="pentagon">{t('Pentagons & Polygons')}</SelectItem>
                            <SelectItem value="strips">{t('Diagonal Light Stripes')}</SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground">{t('Animated geometry powered by primary & accent colors')}</p>
                      </div>

                      <div className="space-y-3">
                        <Label htmlFor="global_gradient_direction">{t('Gradient Direction')}</Label>
                        <Select
                          value={data.config_sections?.theme?.gradient_direction || 'vertical'}
                          onValueChange={(value) => updateThemeData({ gradient_direction: value })}
                          disabled={data.config_sections?.theme?.bg_type !== 'gradient'}
                        >
                          <SelectTrigger id="global_gradient_direction" className="w-full">
                            <SelectValue placeholder={t('Select gradient direction')} />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="vertical">{t('Vertical (Top to Bottom)')}</SelectItem>
                            <SelectItem value="horizontal">{t('Horizontal (Left to Right)')}</SelectItem>
                            <SelectItem value="diagonal">{t('Diagonal (Top-Left to Bottom-Right)')}</SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground">{t('Applies when background type is gradient')}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Header Section */}
            {activeSection === 'header' && (
              <div className="space-y-6">
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700/50 sm:border-0 sm:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg shrink-0">
                        <Layout className="h-5 w-5 text-green-600 dark:text-green-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Header Style & Variants')}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{t('Customize header layout variants, behavior, colors, and navigation actions')}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-gray-700/50">
                      <Label htmlFor="header_section_toggle" className="text-sm cursor-pointer">{t('Enable Section')}</Label>
                      <Switch
                        id="header_section_toggle"
                        checked={data.config_sections?.section_visibility?.header !== false}
                        onCheckedChange={(checked) => updateSectionVisibility('header', checked)}
                      />
                    </div>
                  </div>

                  {/* Header Variant Selector */}
                  <div className="space-y-3 mb-6">
                    <Label className="text-sm font-medium">{t('Header Variant')}</Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {[
                        {
                          id: 'full-width',
                          name: t('Full Width'),
                          desc: t('Classic edge-to-edge container')
                        },
                        {
                          id: 'floating',
                          name: t('Floating Island'),
                          desc: t('Modern rounded floating pill')
                        },
                        {
                          id: 'minimal',
                          name: t('Minimal'),
                          desc: t('Sleek, slim compact style')
                        },
                        {
                          id: 'center-logo',
                          name: t('Center Logo'),
                          desc: t('Balanced split navigation')
                        }
                      ].map((item) => {
                        const currentVariant = getSectionData('header').variant || 'full-width';
                        const isSelected = currentVariant === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => updateSectionData('header', { variant: item.id })}
                            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${isSelected
                              ? 'border-primary bg-primary/5 dark:bg-primary/10 shadow-sm ring-1 ring-primary'
                              : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-900'
                              }`}
                          >
                            <div className="font-semibold text-sm text-gray-900 dark:text-gray-100 mb-0.5">{item.name}</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">{item.desc}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <Separator className="my-6" />

                  {/* Behavior & Display Toggles */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div className="p-4 rounded-xl border border-gray-100 dark:border-gray-700/60 bg-gray-50/50 dark:bg-gray-900/40 space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="header_sticky" className="font-medium cursor-pointer">{t('Sticky Header')}</Label>
                        <Switch
                          id="header_sticky"
                          checked={getSectionData('header').sticky !== false}
                          onCheckedChange={(checked) => updateSectionData('header', { sticky: Boolean(checked) })}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">{t('Keep header fixed on top while scrolling')}</p>
                    </div>

                    <div className="p-4 rounded-xl border border-gray-100 dark:border-gray-700/60 bg-gray-50/50 dark:bg-gray-900/40 space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="header_transparent" className="font-medium cursor-pointer">{t('Transparent Header')}</Label>
                        <Switch
                          id="header_transparent"
                          checked={getSectionData('header').transparent === true}
                          onCheckedChange={(checked) => updateSectionData('header', { transparent: Boolean(checked) })}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">{t('Transparent background at top of the page')}</p>
                    </div>

                    <div className="p-4 rounded-xl border border-gray-100 dark:border-gray-700/60 bg-gray-50/50 dark:bg-gray-900/40 space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="header_blur" className="font-medium cursor-pointer">{t('Backdrop Blur')}</Label>
                        <Switch
                          id="header_blur"
                          checked={getSectionData('header').blur_effect !== false}
                          onCheckedChange={(checked) => updateSectionData('header', { blur_effect: Boolean(checked) })}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">{t('Glassmorphism frosted glass blur effect')}</p>
                    </div>

                    <div className="p-4 rounded-xl border border-gray-100 dark:border-gray-700/60 bg-gray-50/50 dark:bg-gray-900/40 space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="header_login_toggle" className="font-medium cursor-pointer">{t('Login Button')}</Label>
                        <Switch
                          id="header_login_toggle"
                          checked={getSectionData('header').show_login !== false}
                          onCheckedChange={(checked) => updateSectionData('header', { show_login: Boolean(checked) })}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">{t('Show login link in header actions')}</p>
                    </div>
                  </div>

                  <Separator className="my-6" />

                  {/* CTA & Text Configuration */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div className="space-y-2">
                      <Label htmlFor="header_cta_text">{t('Primary CTA Button Text')}</Label>
                      <Input
                        id="header_cta_text"
                        value={getSectionData('header').cta_text ?? ''}
                        onChange={(e) => updateSectionData('header', { cta_text: e.target.value })}
                        placeholder={t('Get Started')}
                      />
                      <p className="text-xs text-muted-foreground">{t('Default is "Get Started". Leave empty for default.')}</p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="header_login_text">{t('Login Button Text')}</Label>
                      <Input
                        id="header_login_text"
                        value={getSectionData('header').login_text ?? ''}
                        onChange={(e) => updateSectionData('header', { login_text: e.target.value })}
                        placeholder={t('Login')}
                      />
                      <p className="text-xs text-muted-foreground">{t('Default is "Login". Leave empty for default.')}</p>
                    </div>
                  </div>

                  {/* Colors & Button Style */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <Label htmlFor="header_button_style">{t('Button Style')}</Label>
                      <Select
                        value={getSectionData('header').button_style || 'gradient'}
                        onValueChange={(value) => updateSectionData('header', { button_style: value })}
                      >
                        <SelectTrigger id="header_button_style" className="w-full">
                          <SelectValue placeholder={t('Select button style')} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="gradient">{t('Modern Gradient')}</SelectItem>
                          <SelectItem value="solid">{t('Solid Color')}</SelectItem>
                          <SelectItem value="outline">{t('Outline')}</SelectItem>
                          <SelectItem value="glass">{t('Glassmorphism')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Header background color and text color */}
                    {/*
                    <div className="space-y-3">
                      <Label htmlFor="header_background_color">{t('Background Color')}</Label>
                      <div className="flex gap-2">
                        <Input
                          id="header_background_color"
                          type="color"
                          value={getSectionData('header').background_color || '#ffffff'}
                          onChange={(e) => updateSectionData('header', { background_color: e.target.value })}
                          className="w-16 h-10 p-1 cursor-pointer"
                          disabled={getSectionData('header').transparent === true}
                        />
                        <Input
                          value={getSectionData('header').background_color || '#ffffff'}
                          onChange={(e) => updateSectionData('header', { background_color: e.target.value })}
                          placeholder="#ffffff"
                          disabled={getSectionData('header').transparent === true}
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="header_text_color">{t('Text Color')}</Label>
                      <div className="flex gap-2">
                        <Input
                          id="header_text_color"
                          type="color"
                          value={getSectionData('header').text_color || '#1f2937'}
                          onChange={(e) => updateSectionData('header', { text_color: e.target.value })}
                          className="w-16 h-10 p-1 cursor-pointer"
                        />
                        <Input
                          value={getSectionData('header').text_color || '#1f2937'}
                          onChange={(e) => updateSectionData('header', { text_color: e.target.value })}
                          placeholder="#1f2937"
                        />
                      </div>
                    </div>
                    */}
                  </div>
                </div>

                {/* Header Navigation Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg shrink-0">
                      <Globe className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Navigation')}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{t('Manage header navigation items')}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {(getSectionData('header').navigation || []).map((item: any, index: number) => {
                      const isPage = item.type === 'page';
                      const isOpenInNewTab = item.open_in_new_tab === true || item.open_in_new_tab === 1 || item.open_in_new_tab === '1' || item.open_in_new_tab === 'true';

                      return (
                        <div key={index} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-5 shadow-xs">
                          <div className="flex items-center justify-between mb-4">
                            <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                              {t('Item')} #{index + 1}
                            </span>
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              className="h-8 w-8 text-gray-500"
                              onClick={() => {
                                const newNav = (getSectionData('header').navigation || []).filter((_: any, i: number) => i !== index);
                                updateSectionData('header', { navigation: newNav });
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Menu Text */}
                            <div className="space-y-2">
                              <Label htmlFor={`nav_${index}_text`} className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                {t('Menu Text')} <span className="text-red-500">*</span>
                              </Label>
                              <Input
                                id={`nav_${index}_text`}
                                value={item.text || ''}
                                onChange={(e) => {
                                  const newNav = [...(getSectionData('header').navigation || [])];
                                  newNav[index] = { ...newNav[index], text: e.target.value };
                                  updateSectionData('header', { navigation: newNav });
                                }}
                                placeholder={t('About Us')}
                                className="h-10 rounded-lg border-gray-200 dark:border-gray-700 dark:bg-gray-900"
                              />
                            </div>

                            {/* Type */}
                            <div className="space-y-2">
                              <Label htmlFor={`nav_${index}_type`} className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                {t('Type')} <span className="text-red-500">*</span>
                              </Label>
                              <Select
                                value={item.type || 'link'}
                                onValueChange={(val) => {
                                  const newNav = [...(getSectionData('header').navigation || [])];
                                  newNav[index] = {
                                    ...newNav[index],
                                    type: val,
                                    url: '',
                                    page_id: '',
                                  };
                                  updateSectionData('header', { navigation: newNav });
                                }}
                              >
                                <SelectTrigger id={`nav_${index}_type`} className="h-10 rounded-lg border-gray-200 dark:border-gray-700 dark:bg-gray-900 cursor-pointer">
                                  <SelectValue placeholder={t('Select Type')} />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="link" className="cursor-pointer">{t('Link')}</SelectItem>
                                  <SelectItem value="page" className="cursor-pointer">{t('Page')}</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>

                            {/* URL/Page */}
                            <div className="space-y-2">
                              <Label htmlFor={`nav_${index}_url`} className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                {t('URL/Page')}
                              </Label>
                              {isPage ? (
                                <Select
                                  value={String(item.url || item.page_id || '')}
                                  onValueChange={(val) => {
                                    const newNav = [...(getSectionData('header').navigation || [])];
                                    const matched = customPages.find((p: any) => String(p.slug) === val || String(p.id) === val);
                                    newNav[index] = {
                                      ...newNav[index],
                                      url: val,
                                      page_id: val,
                                      text: newNav[index]?.text || (matched ? (matched.title || matched.name) : '')
                                    };
                                    updateSectionData('header', { navigation: newNav });
                                  }}
                                >
                                  <SelectTrigger id={`nav_${index}_url`} className="h-10 rounded-lg border-gray-200 dark:border-gray-700 dark:bg-gray-900 cursor-pointer">
                                    <SelectValue placeholder={t('Select Page')} />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {customPages.length > 0 ? (
                                      customPages.map((page: any) => (
                                        <SelectItem key={page.id} value={page.slug || String(page.id)} className="cursor-pointer">
                                          {page.title || page.name}
                                        </SelectItem>
                                      ))
                                    ) : (
                                      <SelectItem value="none" disabled>
                                        {t('No custom pages found')}
                                      </SelectItem>
                                    )}
                                  </SelectContent>
                                </Select>
                              ) : (
                                <Input
                                  id={`nav_${index}_url`}
                                  value={item.url || ''}
                                  onChange={(e) => {
                                    const newNav = [...(getSectionData('header').navigation || [])];
                                    newNav[index] = { ...newNav[index], url: e.target.value };
                                    updateSectionData('header', { navigation: newNav });
                                  }}
                                  placeholder="https://yourdomain.com/#about"
                                  className="h-10 rounded-lg border-gray-200 dark:border-gray-700 dark:bg-gray-900"
                                />
                              )}
                            </div>

                            {/* Open in New Tab*/}
                            <div className="space-y-2">
                                <Label htmlFor={`nav_open_new_tab_${index}`} className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                  {t('Open in New Tab')}
                                </Label>
                                <div className="flex items-center gap-2.5 h-10">
                                  <Switch
                                    id={`nav_open_new_tab_${index}`}
                                    checked={isOpenInNewTab}
                                    onCheckedChange={(checked) => {
                                      const newNav = [...(getSectionData('header').navigation || [])];
                                      newNav[index] = { ...newNav[index], open_in_new_tab: Boolean(checked) };
                                      updateSectionData('header', { navigation: newNav });
                                    }}
                                  />
                                  <Label
                                    htmlFor={`nav_open_new_tab_${index}`}
                                    className="text-sm text-gray-700 dark:text-gray-300 font-normal cursor-pointer select-none"
                                  >
                                    {t('Enable')}
                                  </Label>
                                </div>
                              </div>
                          </div>
                        </div>
                      );
                    })}

                    <Button
                      type="button"
                      variant="outline"
                      className="w-full border-2 cursor-pointer"
                      style={{ color: brandColor, borderColor: brandColor }}
                      onClick={() => {
                        const newNav = [...(getSectionData('header').navigation || [])];
                        newNav.push({
                          text: '',
                          type: 'link',
                          url: '',
                          open_in_new_tab: false,
                        });
                        updateSectionData('header', { navigation: newNav });
                      }}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      {t('Add Navigation Item')}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Hero Section */}
            {activeSection === 'hero' && (
              <div className="space-y-6">
                {/* Hero Layout Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700/50 sm:border-0 sm:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg shrink-0">
                        <Layout className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Hero Layout')}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{t('Configure hero section layout and dimensions')}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-gray-700/50">
                      <Label htmlFor="hero_section_toggle" className="text-sm cursor-pointer">{t('Enable Section')}</Label>
                      <Switch
                        id="hero_section_toggle"
                        checked={data.config_sections?.section_visibility?.hero !== false}
                        onCheckedChange={(checked) => updateSectionVisibility('hero', checked)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <Label htmlFor="hero_layout">{t('Layout Style')}</Label>
                      <Select
                        value={getSectionData('hero').layout || 'image-right'}
                        onValueChange={(value) => updateSectionData('hero', { layout: value })}
                      >
                        <SelectTrigger id="hero_layout" className="w-full">
                          <SelectValue placeholder={t('Select layout style')} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="centered">{t('Centered Showcase (Mockup Below)')}</SelectItem>
                          <SelectItem value="image-right">{t('Split Showcase (Content Left, Mockup Right)')}</SelectItem>
                          <SelectItem value="image-left">{t('Split Showcase (Mockup Left, Content Right)')}</SelectItem>
                          <SelectItem value="minimal-gradient">{t('Minimalist Clean (Gradient Glow)')}</SelectItem>
                          <SelectItem value="background-media">{t('Background Media (Cover Image)')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="hero_height">{t('Section Height')}</Label>
                      <Input
                        id="hero_height"
                        type="number"
                        value={getSectionData('hero').height || 600}
                        onChange={(e) => updateSectionData('hero', { height: parseInt(e.target.value) })}
                        min="300"
                        max="1000"
                      />
                      <p className="text-xs text-muted-foreground">
                        {t('Height in pixels (300-1000)')}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Hero Content Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg shrink-0">
                      <Type className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Hero Content')}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{t('Main headline and supporting text')}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-3">
                      <Label htmlFor="hero_title" className="text-sm font-medium text-gray-900 dark:text-gray-100 flex items-center gap-2">
                        <Type className="h-4 w-4 shrink-0" style={{ color: brandColor }} />
                        {t('Hero Title')}
                      </Label>
                      <Input
                        id="hero_title"
                        value={getSectionData('hero').title || ''}
                        onChange={(e) => updateSectionData('hero', { title: e.target.value })}
                        placeholder={t("Your main headline")}
                        className="h-10 border-gray-200 dark:border-gray-700 dark:bg-gray-900"
                        style={{ '--tw-ring-color': brandColor + '33' } as React.CSSProperties}
                      />
                      {errors.hero_title && (
                        <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 p-2 rounded-md border border-red-200">
                          <X className="h-4 w-4" />
                          {errors.hero_title}
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="hero_subtitle" className="text-sm font-medium text-gray-900 dark:text-gray-100 flex items-center gap-2">
                        <FileText className="h-4 w-4 shrink-0" style={{ color: brandColor }} />
                        {t('Hero Subtitle')}
                      </Label>
                      <Textarea
                        id="hero_subtitle"
                        value={getSectionData('hero').subtitle || ''}
                        onChange={(e) => updateSectionData('hero', { subtitle: e.target.value })}
                        placeholder={t("Supporting text for your headline")}
                        rows={3}
                        className="border-gray-200 dark:border-gray-700 dark:bg-gray-900 resize-none"
                        style={{ '--tw-ring-color': brandColor + '33' } as React.CSSProperties}
                      />
                      {errors.hero_subtitle && (
                        <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 p-2 rounded-md border border-red-200">
                          <X className="h-4 w-4" />
                          {errors.hero_subtitle}
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="hero_announcement_text">{t('Announcement Badge')}</Label>
                      <Input
                        id="hero_announcement_text"
                        value={getSectionData('hero').announcement_text || ''}
                        onChange={(e) => updateSectionData('hero', { announcement_text: e.target.value })}
                        placeholder={t("📢 New: Multi-Store WhatsApp Checkout & New Themes Launched!")}
                      />
                      <p className="text-xs text-muted-foreground">
                        {t('Small announcement text shown above the title')}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <Label htmlFor="hero_primary_button_text">{t('Primary Button Text')}</Label>
                        <Input
                          id="hero_primary_button_text"
                          value={getSectionData('hero').primary_button_text || ''}
                          onChange={(e) => updateSectionData('hero', { primary_button_text: e.target.value })}
                          placeholder={t("Start Free Trial")}
                        />
                      </div>

                      <div className="space-y-3">
                        <Label htmlFor="hero_primary_button_link">{t('Primary Button Link')}</Label>
                        <Input
                          id="hero_primary_button_link"
                          value={getSectionData('hero').primary_button_link || ''}
                          onChange={(e) => updateSectionData('hero', { primary_button_link: e.target.value })}
                          placeholder="https://example.com/register"
                        />
                        <p className="text-xs text-muted-foreground">
                          {t('Leave empty for default register page, or enter custom URL')}
                        </p>
                      </div>

                      <div className="space-y-3">
                        <Label htmlFor="hero_secondary_button_text">{t('Secondary Button Text')}</Label>
                        <Input
                          id="hero_secondary_button_text"
                          value={getSectionData('hero').secondary_button_text || ''}
                          onChange={(e) => updateSectionData('hero', { secondary_button_text: e.target.value })}
                          placeholder={t("Login")}
                        />
                      </div>

                      <div className="space-y-3">
                        <Label htmlFor="hero_secondary_button_link">{t('Secondary Button Link')}</Label>
                        <Input
                          id="hero_secondary_button_link"
                          value={getSectionData('hero').secondary_button_link || ''}
                          onChange={(e) => updateSectionData('hero', { secondary_button_link: e.target.value })}
                          placeholder="https://example.com/login"
                        />
                        <p className="text-xs text-muted-foreground">
                          {t('Leave empty for default login page, or enter custom URL')}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="hero_button_style">{t('CTA Button Style')}</Label>
                      <Select
                        value={getSectionData('hero').button_style || 'gradient'}
                        onValueChange={(value) => updateSectionData('hero', { button_style: value })}
                      >
                        <SelectTrigger id="hero_button_style" className="w-full">
                          <SelectValue placeholder={t('Select CTA button style')} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="gradient">{t('Modern Gradient')}</SelectItem>
                          <SelectItem value="solid">{t('Solid Color')}</SelectItem>
                          <SelectItem value="outline">{t('Outline')}</SelectItem>
                          <SelectItem value="glass">{t('Glassmorphism')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Hero Statistics Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg shrink-0">
                      <SettingsIcon className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Hero Statistics')}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{t('Add compelling statistics to your hero section')}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {(getSectionData('hero').stats || []).map((stat, index) => (
                      <div key={index} className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50/50 dark:bg-gray-900/50">
                        <div className="space-y-3">
                          <Label htmlFor={`hero_stats_${index}_value`}>{t('Value')}</Label>
                          <Input
                            id={`hero_stats_${index}_value`}
                            value={stat.value || ''}
                            onChange={(e) => {
                              const newStats = [...(getSectionData('hero').stats || [])];
                              newStats[index] = { ...newStats[index], value: e.target.value };
                              updateSectionData('hero', { stats: newStats });
                            }}
                            placeholder="10K+"
                          />
                        </div>
                        <div className="space-y-3">
                          <Label htmlFor={`hero_stats_${index}_label`}>{t('Label')}</Label>
                          <div className="flex gap-2">
                            <Input
                              id={`hero_stats_${index}_label`}
                              value={stat.label || ''}
                              onChange={(e) => {
                                const newStats = [...(getSectionData('hero').stats || [])];
                                newStats[index] = { ...newStats[index], label: e.target.value };
                                updateSectionData('hero', { stats: newStats });
                              }}
                              placeholder={t("Active Users")}
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="text-gray-500 shrink-0"
                              onClick={() => {
                                const newStats = (getSectionData('hero').stats || []).filter((_, i) => i !== index);
                                updateSectionData('hero', { stats: newStats });
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}

                    <Button
                      type="button"
                      variant="outline"
                      className="border-2 w-full sm:w-auto"
                      style={{ color: brandColor, borderColor: brandColor }}
                      onClick={() => {
                        const newStats = [...(getSectionData('hero').stats || []), { value: '', label: '' }];
                        updateSectionData('hero', { stats: newStats });
                      }}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      {t('Add Statistic')}
                    </Button>
                  </div>
                </div>

                {/* Hero Image Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-pink-100 dark:bg-pink-900/30 rounded-lg shrink-0">
                      <Image className="h-5 w-5 text-pink-600 dark:text-pink-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Hero Image')}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{t('Configure hero section imagery')}</p>
                    </div>
                  </div>

                  <div>
                    <MediaPicker
                      label={t('Hero Image')}
                      value={getDisplayUrl(getSectionData('hero').image || getImageUrl('/storage/placeholder/landing-page/dashboard.png'))}
                      onChange={(value) => {
                        updateSectionData('hero', { image: convertToRelativePath(value) });
                      }}
                      placeholder={t('Select hero image...')}
                    />
                  </div>
                </div>

                {/* Hero Preview Tabs Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700/50 sm:border-0 sm:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg shrink-0">
                        <Monitor className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Preview Images Tabs')}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{t('Interactive tab bar above mockup to switch screenshots dynamically')}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-gray-700/50">
                      <Label htmlFor="hero_preview_tabs_toggle" className="text-sm cursor-pointer">{t('Enable Tabs')}</Label>
                      <Switch
                        id="hero_preview_tabs_toggle"
                        checked={getSectionData('hero').show_preview_tabs === true}
                        onCheckedChange={(checked) => updateSectionData('hero', { show_preview_tabs: Boolean(checked) })}
                      />
                    </div>
                  </div>

                  {getSectionData('hero').show_preview_tabs === true && (
                    <div className="space-y-4">
                      {((getSectionData('hero').preview_tabs && getSectionData('hero').preview_tabs.length > 0)
                        ? getSectionData('hero').preview_tabs
                        : []
                      ).map((tab: any, index: number) => (
                        <div key={index} className="bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl p-4">
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300">
                              {t('Tab')} #{index + 1}
                            </span>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="text-gray-500 shrink-0 cursor-pointer"
                              onClick={() => {
                                const currentTabs = [...(getSectionData('hero').preview_tabs || [])];
                                const newTabs = currentTabs.filter((_, i) => i !== index);
                                updateSectionData('hero', { preview_tabs: newTabs });
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-3">
                              <Label htmlFor={`hero_tab_${index}_title`}>{t('Tab Title')}</Label>
                              <Input
                                id={`hero_tab_${index}_title`}
                                value={tab.title || ''}
                                onChange={(e) => {
                                  const currentTabs = [...(getSectionData('hero').preview_tabs || [])];
                                  currentTabs[index] = { ...currentTabs[index], title: e.target.value };
                                  updateSectionData('hero', { preview_tabs: currentTabs });
                                }}
                                placeholder={t("Data, Automation, Pipeline...")}
                                className="dark:bg-gray-900 dark:border-gray-700"
                              />
                            </div>

                            <div className="space-y-3">
                              <Label htmlFor={`hero_tab_${index}_link`}>{t('Tab Link / Header URL')}</Label>
                              <Input
                                id={`hero_tab_${index}_link`}
                                value={tab.link || ''}
                                onChange={(e) => {
                                  const currentTabs = [...(getSectionData('hero').preview_tabs || [])];
                                  currentTabs[index] = { ...currentTabs[index], link: e.target.value };
                                  updateSectionData('hero', { preview_tabs: currentTabs });
                                }}
                                placeholder={globalSettings?.base_url || 'url'}
                                className="dark:bg-gray-900 dark:border-gray-700"
                              />
                            </div>

                            <div className="space-y-3">
                              <MediaPicker
                                label={t('Tab Screenshot / Image')}
                                value={getDisplayUrl(tab.image || '')}
                                onChange={(value) => {
                                  const currentTabs = [...(getSectionData('hero').preview_tabs || [])];
                                  currentTabs[index] = { ...currentTabs[index], image: convertToRelativePath(value) };
                                  updateSectionData('hero', { preview_tabs: currentTabs });
                                }}
                                placeholder={t('Select tab image...')}
                              />
                            </div>
                          </div>
                        </div>
                      ))}

                      <Button
                        type="button"
                        variant="outline"
                        className="border-2 w-full sm:w-auto cursor-pointer"
                        style={{ color: brandColor, borderColor: brandColor }}
                        onClick={() => {
                          const currentTabs = [...(getSectionData('hero').preview_tabs || [])];
                          currentTabs.push({ title: `${t('Tab')} ${currentTabs.length + 1}`, image: '', link: '' });
                          updateSectionData('hero', { preview_tabs: currentTabs });
                        }}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        {t('Add Tab')}
                      </Button>
                    </div>
                  )}
                </div>

                {/* Hero Background & Colors Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-violet-100 dark:bg-violet-900/30 rounded-lg shrink-0">
                      <Palette className="h-5 w-5 text-violet-600 dark:text-violet-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Hero Background & Overlay')}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{t('Background style and shapes are applied globally from General Settings; configure hero media overlay here')}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <Label htmlFor="hero_overlay" className="cursor-pointer">{t('Background Overlay')}</Label>
                        <Switch
                          id="hero_overlay"
                          checked={getSectionData('hero').overlay === true}
                          onCheckedChange={(checked) => updateSectionData('hero', { overlay: Boolean(checked) })}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {t('Add overlay on background image')}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="hero_overlay_color">{t('Overlay Color')}</Label>
                      <Input
                        id="hero_overlay_color"
                        value={getSectionData('hero').overlay_color || 'rgba(0,0,0,0.5)'}
                        onChange={(e) => updateSectionData('hero', { overlay_color: e.target.value })}
                        placeholder="rgba(0,0,0,0.5)"
                        disabled={!getSectionData('hero').overlay}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Features Section */}
            {activeSection === 'features' && (
              <FeaturesSection
                data={data}
                setData={setData}
                errors={errors}
                handleInputChange={handleInputChange}
                getSectionData={getSectionData}
                updateSectionData={updateSectionData}
                updateSectionVisibility={updateSectionVisibility}
                t={t}
              />
            )}

            {/* Screenshots Section */}
            {activeSection === 'screenshots' && (
              <div className="space-y-6">
                {/* Screenshots Content Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700/50 sm:border-0 sm:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg shrink-0">
                        <Type className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Screenshots Content')}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{t('Section title and description')}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-gray-700/50">
                      <Label htmlFor="screenshots_section_toggle" className="text-sm cursor-pointer">{t('Enable Section')}</Label>
                      <Switch
                        id="screenshots_section_toggle"
                        checked={data.config_sections?.section_visibility?.screenshots !== false}
                        onCheckedChange={(checked) => updateSectionVisibility('screenshots', checked)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-3">
                      <Label htmlFor="screenshots_layout">{t('Layout Style')}</Label>
                      <Select
                        value={getSectionData('screenshots').layout || 'grid'}
                        onValueChange={(val) => updateSectionData('screenshots', { layout: val })}
                      >
                        <SelectTrigger id="screenshots_layout" className="cursor-pointer dark:bg-gray-900 dark:border-gray-700">
                          <SelectValue placeholder={t('Select layout')} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="scroll" className="cursor-pointer">{t('Scroll')}</SelectItem>
                          <SelectItem value="slider" className="cursor-pointer">{t('Slider')}</SelectItem>
                          <SelectItem value="grid" className="cursor-pointer">{t('Grid')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="screenshots_title">{t('Section Title')}</Label>
                      <Input
                        id="screenshots_title"
                        value={getSectionData('screenshots').title || ''}
                        onChange={(e) => updateSectionData('screenshots', { title: e.target.value })}
                        placeholder={t("See WhatsStore in Action")}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="screenshots_subtitle">{t('Section Subtitle')}</Label>
                      <Textarea
                        id="screenshots_subtitle"
                        value={getSectionData('screenshots').subtitle || ''}
                        onChange={(e) => updateSectionData('screenshots', { subtitle: e.target.value })}
                        placeholder={t("Explore our intuitive interface and powerful features...")}
                        rows={3}
                        className="dark:bg-gray-900 dark:border-gray-700 resize-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Screenshots Gallery Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg shrink-0">
                      <Monitor className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Screenshots Gallery')}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{t('Manage application screenshots')}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {(getSectionData('screenshots').screenshots_list || []).map((screenshot, index) => (
                      <div key={index} className="bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl p-5">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                            <span className="w-6 h-6 bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400 rounded-full flex items-center justify-center text-xs font-bold shrink-0">{index + 1}</span>
                            {t('Screenshot')} {index + 1}
                          </h4>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="text-gray-500 shrink-0"
                            onClick={() => {
                              const newScreenshots = (getSectionData('screenshots').screenshots_list || []).filter((_, i) => i !== index);
                              updateSectionData('screenshots', { screenshots_list: newScreenshots });
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="grid grid-cols-1 gap-4">
                          <div className="space-y-3">
                            <MediaPicker
                              label={t('Screenshot Image')}
                              value={getDisplayUrl(screenshot.src || '')}
                              onChange={(value) => {
                                const newScreenshots = [...(getSectionData('screenshots').screenshots_list || [])];
                                newScreenshots[index] = { ...newScreenshots[index], src: convertToRelativePath(value) };
                                updateSectionData('screenshots', { screenshots_list: newScreenshots });
                              }}
                              placeholder={t('Select screenshot image...')}
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-3">
                              <Label htmlFor={`screenshot_${index}_title`}>{t('Title')}</Label>
                              <Input
                                id={`screenshot_${index}_title`}
                                value={screenshot.title || ''}
                                onChange={(e) => {
                                  const newScreenshots = [...(getSectionData('screenshots').screenshots_list || [])];
                                  newScreenshots[index] = { ...newScreenshots[index], title: e.target.value };
                                  updateSectionData('screenshots', { screenshots_list: newScreenshots });
                                }}
                                placeholder={t("Dashboard Overview")}
                                className="dark:bg-gray-900 dark:border-gray-700"
                              />
                            </div>

                            <div className="space-y-3">
                              <Label htmlFor={`screenshot_${index}_alt`}>{t('Alt Text')}</Label>
                              <Input
                                id={`screenshot_${index}_alt`}
                                value={screenshot.alt || ''}
                                onChange={(e) => {
                                  const newScreenshots = [...(getSectionData('screenshots').screenshots_list || [])];
                                  newScreenshots[index] = { ...newScreenshots[index], alt: e.target.value };
                                  updateSectionData('screenshots', { screenshots_list: newScreenshots });
                                }}
                                placeholder={t("WhatsStore Dashboard Overview")}
                                className="dark:bg-gray-900 dark:border-gray-700"
                              />
                            </div>
                          </div>

                          <div className="space-y-3">
                            <Label htmlFor={`screenshot_${index}_description`}>{t('Description')}</Label>
                            <Textarea
                              id={`screenshot_${index}_description`}
                              value={screenshot.description || ''}
                              onChange={(e) => {
                                  const newScreenshots = [...(getSectionData('screenshots').screenshots_list || [])];
                                newScreenshots[index] = { ...newScreenshots[index], description: e.target.value };
                                updateSectionData('screenshots', { screenshots_list: newScreenshots });
                              }}
                              placeholder={t("Get a complete overview of store catalogs, orders, customers, and sales revenue in one unified dashboard.")}
                              rows={2}
                              className="dark:bg-gray-900 dark:border-gray-700 resize-none"
                            />
                          </div>
                        </div>
                      </div>
                    ))}

                    <Button
                      type="button"
                      variant="outline"
                      className="w-full border-2"
                      style={{ color: brandColor, borderColor: brandColor }}
                      onClick={() => {
                        const newScreenshots = [...(getSectionData('screenshots').screenshots_list || []), { src: '', alt: '', title: '', description: '' }];
                        updateSectionData('screenshots', { screenshots_list: newScreenshots });
                      }}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      {t('Add Screenshot')}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Themes Section */}
            {activeSection === 'themes' && (
              <div className="space-y-6">
                {/* Themes Content Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700/50 sm:border-0 sm:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg shrink-0">
                        <Palette className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Themes Section Content')}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{t('Configure store themes showcase and call to action')}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-gray-700/50">
                      <Label htmlFor="themes_section_toggle" className="text-sm cursor-pointer">{t('Enable Section')}</Label>
                      <Switch
                        id="themes_section_toggle"
                        checked={data.config_sections?.section_visibility?.themes !== false}
                        onCheckedChange={(checked) => updateSectionVisibility('themes', checked)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-3">
                      <Label htmlFor="themes_badge_text">{t('Badge / Pill Text')}</Label>
                      <Input
                        id="themes_badge_text"
                        value={getSectionData('themes').badge_text || ''}
                        onChange={(e) => updateSectionData('themes', { badge_text: e.target.value })}
                        placeholder={t('Storefront Designs')}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="themes_title">{t('Section Title')}</Label>
                      <Input
                        id="themes_title"
                        value={getSectionData('themes').title || ''}
                        onChange={(e) => updateSectionData('themes', { title: e.target.value })}
                        placeholder={t('Choose Your Store Theme')}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="themes_subtitle">{t('Section Subtitle')}</Label>
                      <Textarea
                        id="themes_subtitle"
                        value={getSectionData('themes').subtitle || ''}
                        onChange={(e) => updateSectionData('themes', { subtitle: e.target.value })}
                        placeholder={t('Select from our professionally designed, mobile-first themes tailored for instant WhatsApp commerce across every industry.')}
                        rows={3}
                        className="dark:bg-gray-900 dark:border-gray-700 resize-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Theme Selection Grid */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg shrink-0">
                      <Layout className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Select Themes to Display')}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{t('Click any theme card to toggle its visibility on the landing page')}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {getStoreThemes().map((theme) => {
                      const selectedThemes = getSectionData('themes').selected_themes || ['gadgets', 'fashion', 'bakery', 'home-decor', 'supermarket', 'car-accessories', 'toy'];
                      const isSelected = selectedThemes.includes(theme.id);
                      return (
                        <div
                          key={theme.id}
                          className={`relative cursor-pointer rounded-2xl border-2 transition-all p-3.5 ${
                            isSelected
                              ? 'border-primary bg-primary/5 dark:bg-primary/10 shadow-md ring-1 ring-primary'
                              : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-900'
                          }`}
                          onClick={() => {
                            const currentSelected = getSectionData('themes').selected_themes || ['gadgets', 'fashion', 'bakery', 'home-decor', 'supermarket', 'car-accessories', 'toy'];
                            const newSelected = isSelected
                              ? currentSelected.filter((id) => id !== theme.id)
                              : [...currentSelected, theme.id];
                            updateSectionData('themes', { selected_themes: newSelected });
                          }}
                        >
                          <div className="aspect-[16/10] bg-gray-100 dark:bg-gray-950 rounded-xl overflow-hidden mb-3 border border-gray-200/60 dark:border-gray-800">
                            <img
                              src={theme.thumbnail}
                              alt={theme.name}
                              className="w-full h-full object-cover object-top"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          </div>

                          <div className="flex items-center justify-between gap-2 mb-1">
                            <h4 className="font-bold text-sm text-gray-900 dark:text-gray-100 truncate">{theme.name}</h4>
                            {isSelected ? (
                              <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center shrink-0">
                                <Check className="w-3 h-3 text-white" />
                              </div>
                            ) : (
                              <div className="w-5 h-5 rounded-full border border-gray-300 dark:border-gray-600 shrink-0" />
                            )}
                          </div>

                          <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed">
                            {theme.description}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Call to Action Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg shrink-0">
                      <Sparkles className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Call to Action')}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{t('Configure CTA banner at the bottom of the themes section')}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-3">
                      <Label htmlFor="themes_cta_title">{t('CTA Title')}</Label>
                      <Input
                        id="themes_cta_title"
                        value={getSectionData('themes').cta_title || ''}
                        onChange={(e) => updateSectionData('themes', { cta_title: e.target.value })}
                        placeholder={t('Ready to Launch Your Store?')}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="themes_cta_description">{t('CTA Description')}</Label>
                      <Textarea
                        id="themes_cta_description"
                        value={getSectionData('themes').cta_description || ''}
                        onChange={(e) => updateSectionData('themes', { cta_description: e.target.value })}
                        placeholder={t('Choose your favorite theme and start building your online store today.')}
                        rows={3}
                        className="dark:bg-gray-900 dark:border-gray-700 resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <Label htmlFor="themes_primary_button_text">{t('Primary Button Text')}</Label>
                        <Input
                          id="themes_primary_button_text"
                          value={getSectionData('themes').primary_button_text || ''}
                          onChange={(e) => updateSectionData('themes', { primary_button_text: e.target.value })}
                          placeholder={t('Get Started Free')}
                          className="dark:bg-gray-900 dark:border-gray-700"
                        />
                      </div>

                      <div className="space-y-3">
                        <Label htmlFor="themes_secondary_button_text">{t('Secondary Button Text')}</Label>
                        <Input
                          id="themes_secondary_button_text"
                          value={getSectionData('themes').secondary_button_text || ''}
                          onChange={(e) => updateSectionData('themes', { secondary_button_text: e.target.value })}
                          placeholder={t('View All Features')}
                          className="dark:bg-gray-900 dark:border-gray-700"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* How It Works Section */}
            {activeSection === 'howitworks' && (
              <div className="space-y-6">
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700/50 sm:border-0 sm:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg shrink-0">
                        <Sparkles className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('How It Works Content')}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{t('Configure the Storefront-to-WhatsApp workflow section')}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <Label htmlFor="how_it_works_section_toggle" className="text-sm cursor-pointer">{t('Enable Section')}</Label>
                      <Switch
                        id="how_it_works_section_toggle"
                        checked={data.config_sections?.section_visibility?.how_it_works !== false}
                        onCheckedChange={(checked) => updateSectionVisibility('how_it_works', checked)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-3">
                      <Label htmlFor="how_it_works_badge_text">{t('Badge / Pill Text')}</Label>
                      <Input
                        id="how_it_works_badge_text"
                        value={getSectionData('how_it_works').badge_text || ''}
                        onChange={(e) => updateSectionData('how_it_works', { badge_text: e.target.value })}
                        placeholder={t('How WhatsStore Works')}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="how_it_works_title">{t('Section Title')}</Label>
                      <Input
                        id="how_it_works_title"
                        value={getSectionData('how_it_works').title || ''}
                        onChange={(e) => updateSectionData('how_it_works', { title: e.target.value })}
                        placeholder={t('Launch Your Store In Few Steps')}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="how_it_works_subtitle">{t('Section Subtitle')}</Label>
                      <Textarea
                        id="how_it_works_subtitle"
                        value={getSectionData('how_it_works').subtitle || ''}
                        onChange={(e) => updateSectionData('how_it_works', { subtitle: e.target.value })}
                        placeholder={t('Create your store with PWA settings, add products, enable payments, and go live in one click.')}
                        rows={3}
                        className="dark:bg-gray-900 dark:border-gray-700 resize-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Customer Journey Section */}
            {activeSection === 'customerjourney' && (
              <div className="space-y-6">
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700/50 sm:border-0 sm:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg shrink-0">
                        <ShoppingBag className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Customer Journey Content')}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{t('Configure the Customer Checkout to WhatsApp Order journey section')}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <Label htmlFor="customer_journey_section_toggle" className="text-sm cursor-pointer">{t('Enable Section')}</Label>
                      <Switch
                        id="customer_journey_section_toggle"
                        checked={data.config_sections?.section_visibility?.customer_journey !== false}
                        onCheckedChange={(checked) => updateSectionVisibility('customer_journey', checked)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <Label htmlFor="customer_journey_badge_text">{t('Badge / Pill Text')}</Label>
                        <Input
                          id="customer_journey_badge_text"
                          value={getSectionData('customer_journey').badge_text || ''}
                          onChange={(e) => updateSectionData('customer_journey', { badge_text: e.target.value })}
                          placeholder={t('Customer Journey')}
                          className="dark:bg-gray-900 dark:border-gray-700"
                        />
                      </div>

                      <div className="space-y-3">
                        <Label htmlFor="customer_journey_store_name">{t('Store Name')}</Label>
                        <Input
                          id="customer_journey_store_name"
                          value={getSectionData('customer_journey').store_name || ''}
                          onChange={(e) => updateSectionData('customer_journey', { store_name: e.target.value })}
                          placeholder={t('Urban Gadgets')}
                          className="dark:bg-gray-900 dark:border-gray-700"
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="customer_journey_store_url">{t('App / Store URL')}</Label>
                      <Input
                        id="customer_journey_store_url"
                        value={getSectionData('customer_journey').store_url || ''}
                        onChange={(e) => updateSectionData('customer_journey', { store_url: e.target.value })}
                        placeholder={t('https://store.urbangadgets.com')}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="customer_journey_title">{t('Section Title')}</Label>
                      <Input
                        id="customer_journey_title"
                        value={getSectionData('customer_journey').title || ''}
                        onChange={(e) => updateSectionData('customer_journey', { title: e.target.value })}
                        placeholder={t('Effortless Store Checkout')}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="customer_journey_subtitle">{t('Section Subtitle')}</Label>
                      <Textarea
                        id="customer_journey_subtitle"
                        value={getSectionData('customer_journey').subtitle || ''}
                        onChange={(e) => updateSectionData('customer_journey', { subtitle: e.target.value })}
                        placeholder={t('Browse products, sign in, and pay seamlessly via Stripe, PayPal, or WhatsApp.')}
                        rows={3}
                        className="dark:bg-gray-900 dark:border-gray-700 resize-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* WhyChooseUs Section */}
            {activeSection === 'whychooseus' && (
              <div className="space-y-6">
                {/* Why Choose Us Content Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700/50 sm:border-0 sm:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg shrink-0">
                        <Type className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Why Choose Us Content')}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{t('Main section title and description')}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-gray-700/50">
                      <Label htmlFor="why_choose_us_section_toggle" className="text-sm cursor-pointer">{t('Enable Section')}</Label>
                      <Switch
                        id="why_choose_us_section_toggle"
                        checked={data.config_sections?.section_visibility?.why_choose_us !== false}
                        onCheckedChange={(checked) => updateSectionVisibility('why_choose_us', checked)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-3">
                      <Label htmlFor="why_choose_us_title" className="text-sm font-medium text-gray-900 dark:text-gray-100 flex items-center gap-2">
                        <Type className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        {t('Section Title')}
                      </Label>
                      <Input
                        id="why_choose_us_title"
                        value={getSectionData('why_choose_us').title || ''}
                        onChange={(e) => updateSectionData('why_choose_us', { title: e.target.value })}
                        placeholder={t("Why Choose WhatsStore ? ")}
                        className="h-10 border-gray-200 dark:border-gray-700 dark:bg-gray-900 focus:border-emerald-500 focus:ring-emerald-500/20"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="why_choose_us_subtitle">{t('Section Subtitle')}</Label>
                      <Textarea
                        id="why_choose_us_subtitle"
                        value={getSectionData('why_choose_us').subtitle || ''}
                        onChange={(e) => updateSectionData('why_choose_us', { subtitle: e.target.value })}
                        placeholder={t("We're not just another digital business card platform...")}
                        rows={3}
                        className="dark:bg-gray-900 dark:border-gray-700 resize-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Reasons to Choose Us Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg shrink-0">
                      <Award className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Reasons to Choose Us')}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{t('Key benefits and advantages')}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {(getSectionData('why_choose_us').reasons || []).map((reason, index) => (
                      <div key={index} className="bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl p-5">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                            <span className="w-6 h-6 bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 rounded-full flex items-center justify-center text-xs font-bold shrink-0">{index + 1}</span>
                            {t('Reason')} {index + 1}
                          </h4>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="text-gray-500 shrink-0"
                            onClick={() => {
                              const newReasons = (getSectionData('why_choose_us').reasons || []).filter((_, i) => i !== index);
                              updateSectionData('why_choose_us', { reasons: newReasons });
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          <div className="space-y-3">
                            <Label htmlFor={`reason_${index}_title`}>{t('Title')}</Label>
                            <Input
                              id={`reason_${index}_title`}
                              value={reason.title || ''}
                              onChange={(e) => {
                                const newReasons = [...(getSectionData('why_choose_us').reasons || [])];
                                newReasons[index] = { ...newReasons[index], title: e.target.value };
                                updateSectionData('why_choose_us', { reasons: newReasons });
                              }}
                              placeholder={t("All-in-One Multi-Store Solution")}
                              className="dark:bg-gray-900 dark:border-gray-700"
                            />
                          </div>

                          <div className="space-y-3">
                            <Label htmlFor={`reason_${index}_icon`}>{t('Icon')}</Label>
                            <Select
                              value={reason.icon || 'clock'}
                              onValueChange={(value) => {
                                const newReasons = [...(getSectionData('why_choose_us').reasons || [])];
                                newReasons[index] = { ...newReasons[index], icon: value };
                                updateSectionData('why_choose_us', { reasons: newReasons });
                              }}
                            >
                              <SelectTrigger id={`reason_${index}_icon`} className="w-full">
                                <SelectValue placeholder={t('Select icon')} />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="clock">Clock</SelectItem>
                                <SelectItem value="users">Users</SelectItem>
                                <SelectItem value="zap">Zap</SelectItem>
                                <SelectItem value="check-circle">Check Circle</SelectItem>
                                <SelectItem value="star">Star</SelectItem>
                                <SelectItem value="shield">Shield</SelectItem>
                                <SelectItem value="heart">Heart</SelectItem>
                                <SelectItem value="award">Award</SelectItem>
                                <SelectItem value="layers">Layers</SelectItem>
                                <SelectItem value="bar-chart">Bar Chart</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
                            <Label htmlFor={`reason_${index}_description`}>{t('Description')}</Label>
                            <Textarea
                              id={`reason_${index}_description`}
                              value={reason.description || ''}
                              onChange={(e) => {
                                const newReasons = [...(getSectionData('why_choose_us').reasons || [])];
                                newReasons[index] = { ...newReasons[index], description: e.target.value };
                                updateSectionData('why_choose_us', { reasons: newReasons });
                              }}
                              placeholder={t("Manage online stores, catalogs, WhatsApp orders, and payments from a single unified platform...")}
                              rows={3}
                              className="dark:bg-gray-900 dark:border-gray-700 resize-none"
                            />
                          </div>
                        </div>
                      </div>
                    ))}

                    <Button
                      type="button"
                      variant="outline"
                      className="w-full border-2"
                      style={{ color: brandColor, borderColor: brandColor }}
                      onClick={() => {
                        const newReasons = [...(getSectionData('why_choose_us').reasons || []), { title: '', description: '', icon: 'clock' }];
                        updateSectionData('why_choose_us', { reasons: newReasons });
                      }}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      {t('Add Reason')}
                    </Button>
                  </div>
                </div>

                {/* Statistics Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-cyan-100 dark:bg-cyan-900/30 rounded-lg shrink-0">
                      <SettingsIcon className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Statistics Section')}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{t('Trust indicators and key metrics')}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 mb-6">
                    <div className="space-y-3">
                      <Label htmlFor="why_choose_us_stats_title">{t('Statistics Title')}</Label>
                      <Input
                        id="why_choose_us_stats_title"
                        value={getSectionData('why_choose_us').stats_title || ''}
                        onChange={(e) => updateSectionData('why_choose_us', { stats_title: e.target.value })}
                        placeholder={t("Trusted by Industry Leaders")}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="why_choose_us_stats_subtitle">{t('Statistics Subtitle')}</Label>
                      <Input
                        id="why_choose_us_stats_subtitle"
                        value={getSectionData('why_choose_us').stats_subtitle || ''}
                        onChange={(e) => updateSectionData('why_choose_us', { stats_subtitle: e.target.value })}
                        placeholder={t("Join the growing community of professionals")}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    {(() => {
                      const normalizeStatColor = (val?: string): string => {
                        if (!val) return brandColor || '#3b82f6';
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
                        const key = val.trim().toLowerCase();
                        return colorMap[key] || val;
                      };

                      return (getSectionData('why_choose_us').stats || []).map((stat, index) => {
                        const activeColor = normalizeStatColor(stat.color);
                        return (
                          <div key={index} className="bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl p-4 sm:p-5">
                            <div className="flex items-center justify-between mb-4">
                              <h4 className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2 text-sm">
                                <span
                                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-xs"
                                  style={{ backgroundColor: activeColor }}
                                >
                                  {index + 1}
                                </span>
                                <span>{t('Statistic')} {index + 1}</span>
                                {stat.value && (
                                  <span className="text-xs text-gray-500 dark:text-gray-400 font-normal">
                                    ({stat.value} — {stat.label || t('No label')})
                                  </span>
                                )}
                              </h4>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="text-gray-500 shrink-0"
                                onClick={() => {
                                  const newStats = (getSectionData('why_choose_us').stats || []).filter((_, i) => i !== index);
                                  updateSectionData('why_choose_us', { stats: newStats });
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
                              <div className="space-y-2 lg:col-span-3">
                                <Label htmlFor={`stat_${index}_value`}>{t('Value')}</Label>
                                <Input
                                  id={`stat_${index}_value`}
                                  value={stat.value || ''}
                                  onChange={(e) => {
                                    const newStats = [...(getSectionData('why_choose_us').stats || [])];
                                    newStats[index] = { ...newStats[index], value: e.target.value };
                                    updateSectionData('why_choose_us', { stats: newStats });
                                  }}
                                  placeholder="10K+"
                                  className="dark:bg-gray-900 dark:border-gray-700 h-9"
                                />
                              </div>
                              <div className="space-y-2 lg:col-span-4">
                                <Label htmlFor={`stat_${index}_label`}>{t('Label')}</Label>
                                <Input
                                  id={`stat_${index}_label`}
                                  value={stat.label || ''}
                                  onChange={(e) => {
                                    const newStats = [...(getSectionData('why_choose_us').stats || [])];
                                    newStats[index] = { ...newStats[index], label: e.target.value };
                                    updateSectionData('why_choose_us', { stats: newStats });
                                  }}
                                  placeholder={t('Active Users')}
                                  className="dark:bg-gray-900 dark:border-gray-700 h-9"
                                />
                              </div>
                              <div className="space-y-2 lg:col-span-5">
                                <Label htmlFor={`stat_${index}_color`}>{t('Color')}</Label>
                                <div className="flex gap-2">
                                  <Input
                                    id={`stat_${index}_color`}
                                    type="color"
                                    value={activeColor.startsWith('#') && activeColor.length === 7 ? activeColor : '#3b82f6'}
                                    onChange={(e) => {
                                      const newStats = [...(getSectionData('why_choose_us').stats || [])];
                                      newStats[index] = { ...newStats[index], color: e.target.value };
                                      updateSectionData('why_choose_us', { stats: newStats });
                                    }}
                                    className="w-16 h-9 p-1 cursor-pointer"
                                  />
                                  <Input
                                    value={stat.color || activeColor}
                                    onChange={(e) => {
                                      const newStats = [...(getSectionData('why_choose_us').stats || [])];
                                      newStats[index] = { ...newStats[index], color: e.target.value };
                                      updateSectionData('why_choose_us', { stats: newStats });
                                    }}
                                    placeholder="#3b82f6"
                                    className="dark:bg-gray-900 dark:border-gray-700 h-9"
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      });
                    })()}

                    <Button
                      type="button"
                      variant="outline"
                      className="w-full border-2"
                      style={{ color: brandColor, borderColor: brandColor }}
                      onClick={() => {
                        const newStats = [...(getSectionData('why_choose_us').stats || []), { value: '', label: '', color: brandColor || '#3b82f6' }];
                        updateSectionData('why_choose_us', { stats: newStats });
                      }}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      {t('Add Statistic')}
                    </Button>
                  </div>
                </div>

                {/* Call to Action Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-rose-100 dark:bg-rose-900/30 rounded-lg shrink-0">
                      <Type className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Call to Action')}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{t('Encourage user engagement')}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-3">
                      <Label htmlFor="why_choose_us_cta_title">{t('CTA Title')}</Label>
                      <Input
                        id="why_choose_us_cta_title"
                        value={getSectionData('why_choose_us').cta_title || ''}
                        onChange={(e) => updateSectionData('why_choose_us', { cta_title: e.target.value })}
                        placeholder={t("Ready to get started?")}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="why_choose_us_cta_subtitle">{t('CTA Subtitle')}</Label>
                      <Input
                        id="why_choose_us_cta_subtitle"
                        value={getSectionData('why_choose_us').cta_subtitle || ''}
                        onChange={(e) => updateSectionData('why_choose_us', { cta_subtitle: e.target.value })}
                        placeholder={t("Join thousands of satisfied users today")}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* About Section */}
            {activeSection === 'about' && (
              <AboutSection
                data={data}
                setData={setData}
                errors={errors}
                handleInputChange={handleInputChange}
                getSectionData={getSectionData}
                updateSectionData={updateSectionData}
                updateSectionVisibility={updateSectionVisibility}
                t={t}
              />
            )}

            {/* Team Section */}
            {activeSection === 'team' && (
              <div className="space-y-6">
                {/* Team Content Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700/50 sm:border-0 sm:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg shrink-0">
                        <Type className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Team Content')}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{t('Team section title and description')}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-gray-700/50">
                      <Label htmlFor="team_section_toggle" className="text-sm cursor-pointer">{t('Enable Section')}</Label>
                      <Switch
                        id="team_section_toggle"
                        checked={data.config_sections?.section_visibility?.team !== false}
                        onCheckedChange={(checked) => updateSectionVisibility('team', checked)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-3">
                      <Label htmlFor="team_badge_text">{t('Badge / Pill Text')}</Label>
                      <Input
                        id="team_badge_text"
                        value={getSectionData('team').badge_text || ''}
                        onChange={(e) => updateSectionData('team', { badge_text: e.target.value })}
                        placeholder={t("Our People")}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="team_title">{t('Team Title')}</Label>
                      <Input
                        id="team_title"
                        value={getSectionData('team').title || ''}
                        onChange={(e) => updateSectionData('team', { title: e.target.value })}
                        placeholder={t("Meet Our Team")}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="team_subtitle">{t('Team Subtitle')}</Label>
                      <Textarea
                        id="team_subtitle"
                        value={getSectionData('team').subtitle || ''}
                        onChange={(e) => updateSectionData('team', { subtitle: e.target.value })}
                        placeholder={t("We're a diverse team of innovators...")}
                        rows={3}
                        className="dark:bg-gray-900 dark:border-gray-700 resize-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Team Members Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg shrink-0">
                      <Users className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Team Members')}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{t('Add and manage team member profiles')}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {(getSectionData('team').members || []).map((member, index) => (
                      <div key={index} className="bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl p-5">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                            <span className="w-6 h-6 bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400 rounded-full flex items-center justify-center text-xs font-bold shrink-0">{index + 1}</span>
                            {t('Member')} {index + 1}
                          </h4>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="text-gray-500 shrink-0"
                            onClick={() => {
                              const newMembers = (getSectionData('team').members || []).filter((_, i) => i !== index);
                              updateSectionData('team', { members: newMembers });
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-3">
                            <Label htmlFor={`member_${index}_name`}>{t("Name")}</Label>
                            <Input
                              id={`member_${index}_name`}
                              value={member.name || ''}
                              onChange={(e) => {
                                const newMembers = [...(getSectionData('team').members || [])];
                                newMembers[index] = { ...newMembers[index], name: e.target.value };
                                updateSectionData('team', { members: newMembers });
                              }}
                              placeholder={t("John Doe")}
                              className="dark:bg-gray-900 dark:border-gray-700"
                            />
                          </div>

                          <div className="space-y-3">
                            <Label htmlFor={`member_${index}_role`}>{t('Role')}</Label>
                            <Input
                              id={`member_${index}_role`}
                              value={member.role || ''}
                              onChange={(e) => {
                                const newMembers = [...(getSectionData('team').members || [])];
                                newMembers[index] = { ...newMembers[index], role: e.target.value };
                                updateSectionData('team', { members: newMembers });
                              }}
                              placeholder={t("CEO & Founder")}
                              className="dark:bg-gray-900 dark:border-gray-700"
                            />
                          </div>

                          <div className="space-y-3 sm:col-span-2">
                            <MediaPicker
                              label={t('Profile Image')}
                              value={getDisplayUrl(member.image || '')}
                              onChange={(value) => {
                                const newMembers = [...(getSectionData('team').members || [])];
                                newMembers[index] = { ...newMembers[index], image: convertToRelativePath(value) };
                                updateSectionData('team', { members: newMembers });
                              }}
                              placeholder={t('Select profile image...')}
                            />
                          </div>

                          <div className="space-y-3 sm:col-span-2">
                            <Label htmlFor={`member_${index}_bio`}>{t('Bio')}</Label>
                            <Textarea
                              id={`member_${index}_bio`}
                              value={member.bio || ''}
                              onChange={(e) => {
                                const newMembers = [...(getSectionData('team').members || [])];
                                newMembers[index] = { ...newMembers[index], bio: e.target.value };
                                updateSectionData('team', { members: newMembers });
                              }}
                              placeholder={t("Brief description about the team member...")}
                              rows={2}
                              className="dark:bg-gray-900 dark:border-gray-700 resize-none"
                            />
                          </div>

                          <div className="space-y-3">
                            <Label htmlFor={`member_${index}_linkedin`}>{t('LinkedIn')}</Label>
                            <Input
                              id={`member_${index}_linkedin`}
                              value={member.linkedin || ''}
                              onChange={(e) => {
                                const newMembers = [...(getSectionData('team').members || [])];
                                newMembers[index] = { ...newMembers[index], linkedin: e.target.value };
                                updateSectionData('team', { members: newMembers });
                              }}
                              placeholder="https://linkedin.com/in/..."
                              className="dark:bg-gray-900 dark:border-gray-700"
                            />
                          </div>

                          <div className="space-y-3">
                            <Label htmlFor={`member_${index}_twitter`}>{t('Twitter / X')}</Label>
                            <Input
                              id={`member_${index}_twitter`}
                              value={member.twitter || ''}
                              onChange={(e) => {
                                const newMembers = [...(getSectionData('team').members || [])];
                                newMembers[index] = { ...newMembers[index], twitter: e.target.value };
                                updateSectionData('team', { members: newMembers });
                              }}
                              placeholder="https://x.com/..."
                              className="dark:bg-gray-900 dark:border-gray-700"
                            />
                          </div>

                          <div className="space-y-3 sm:col-span-2">
                            <Label htmlFor={`member_${index}_email`}>{t('Email')}</Label>
                            <Input
                              id={`member_${index}_email`}
                              value={member.email || ''}
                              onChange={(e) => {
                                const newMembers = [...(getSectionData('team').members || [])];
                                newMembers[index] = { ...newMembers[index], email: e.target.value };
                                updateSectionData('team', { members: newMembers });
                              }}
                              placeholder="john@company.com"
                              className="dark:bg-gray-900 dark:border-gray-700"
                            />
                          </div>
                        </div>
                      </div>
                    ))}

                    <Button
                      type="button"
                      variant="outline"
                      className="w-full border-2"
                      style={{ color: brandColor, borderColor: brandColor }}
                      onClick={() => {
                        const newMembers = [...(getSectionData('team').members || []), { name: '', role: '', bio: '', image: '', linkedin: '', twitter: '', email: '' }];
                        updateSectionData('team', { members: newMembers });
                      }}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      {t('Add Team Member')}
                    </Button>
                  </div>
                </div>

                {/* Join Team CTA Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700/50 sm:border-0 sm:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg shrink-0">
                        <Type className="h-5 w-5 text-green-600 dark:text-green-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Join Team CTA')}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{t('Call-to-action for team recruitment')}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-gray-700/50">
                      <Label htmlFor="team_cta_toggle" className="text-sm cursor-pointer">{t('Enable CTA')}</Label>
                      <Switch
                        id="team_cta_toggle"
                        checked={getSectionData('team').show_cta !== false && getSectionData('team').cta_enabled !== false}
                        onCheckedChange={(checked) => updateSectionData('team', { show_cta: Boolean(checked), cta_enabled: Boolean(checked) })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-3">
                      <Label htmlFor="team_cta_title">{t("CTA Title")}</Label>
                      <Input
                        id="team_cta_title"
                        value={getSectionData('team').cta_title || ''}
                        onChange={(e) => updateSectionData('team', { cta_title: e.target.value })}
                        placeholder={t("Want to Join Our Team?")}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="team_cta_description">{t('CTA Description')}</Label>
                      <Textarea
                        id="team_cta_description"
                        value={getSectionData('team').cta_description || ''}
                        onChange={(e) => updateSectionData('team', { cta_description: e.target.value })}
                        placeholder={t("We're always looking for talented individuals to shape the future of multi-store e-commerce.")}
                        rows={3}
                        className="dark:bg-gray-900 dark:border-gray-700 resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <Label htmlFor="team_cta_button_text">{t('Button Text')}</Label>
                        <Input
                          id="team_cta_button_text"
                          value={getSectionData('team').cta_button_text || ''}
                          onChange={(e) => updateSectionData('team', { cta_button_text: e.target.value })}
                          placeholder={t("View Open Positions")}
                          className="dark:bg-gray-900 dark:border-gray-700"
                        />
                      </div>

                      <div className="space-y-3">
                        <Label htmlFor="team_cta_button_link">{t('Button Link')}</Label>
                        <Input
                          id="team_cta_button_link"
                          value={getSectionData('team').cta_button_link || ''}
                          onChange={(e) => updateSectionData('team', { cta_button_link: e.target.value })}
                          placeholder="#contact"
                          className="dark:bg-gray-900 dark:border-gray-700"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Testimonials Section */}
            {activeSection === 'testimonials' && (
              <div className="space-y-6">
                {/* Testimonials Content Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700/50 sm:border-0 sm:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg shrink-0">
                        <Type className="h-5 w-5 text-green-600 dark:text-green-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Testimonials Content')}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{t('Section title and description')}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-gray-700/50">
                      <Label htmlFor="testimonials_section_toggle" className="text-sm cursor-pointer">{t('Enable Section')}</Label>
                      <Switch
                        id="testimonials_section_toggle"
                        checked={data.config_sections?.section_visibility?.testimonials !== false}
                        onCheckedChange={(checked) => updateSectionVisibility('testimonials', checked)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-3">
                      <Label htmlFor="testimonials_title">{t("Section Title")}</Label>
                      <Input
                        id="testimonials_title"
                        value={getSectionData('testimonials').title || ''}
                        onChange={(e) => updateSectionData('testimonials', { title: e.target.value })}
                        placeholder={t("What Our Clients Say")}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="testimonials_subtitle">{t("Section Subtitle")}</Label>
                      <Textarea
                        id="testimonials_subtitle"
                        value={getSectionData('testimonials').subtitle || ''}
                        onChange={(e) => updateSectionData('testimonials', { subtitle: e.target.value })}
                        placeholder={t("Don't just take our word for it...")}
                        rows={3}
                        className="dark:bg-gray-900 dark:border-gray-700 resize-none"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="testimonials_layout">{t('Layout Variant')}</Label>
                      <Select
                        value={getSectionData('testimonials').layout || 'featured'}
                        onValueChange={(value) => updateSectionData('testimonials', { layout: value })}
                      >
                        <SelectTrigger id="testimonials_layout" className="w-full">
                          <SelectValue placeholder={t('Select layout variant')} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="featured">{t('Featured Split Slider (Rating & Carousel)')}</SelectItem>
                          <SelectItem value="grid">{t('Cards Grid')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Trust Indicators Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700/50 sm:border-0 sm:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg shrink-0">
                        <SettingsIcon className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Trust Indicators')}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{t('Statistics that build credibility')}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-gray-700/50">
                      <Label htmlFor="testimonials_trust_stats_toggle" className="text-sm cursor-pointer">{t('Enable Bottom Trust Bar')}</Label>
                      <Switch
                        id="testimonials_trust_stats_toggle"
                        checked={getSectionData('testimonials').show_trust_stats !== false}
                        onCheckedChange={(checked) => updateSectionData('testimonials', { show_trust_stats: Boolean(checked) })}
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <Label htmlFor="testimonials_rating_score">{t('Rating Score')}</Label>
                        <Input
                          id="testimonials_rating_score"
                          value={getSectionData('testimonials').rating_score || ''}
                          onChange={(e) => updateSectionData('testimonials', { rating_score: e.target.value })}
                          placeholder="4.8/5"
                          className="dark:bg-gray-900 dark:border-gray-700"
                        />
                      </div>

                      <div className="space-y-3">
                        <Label htmlFor="testimonials_reviews_count">{t('Reviews Count Badge')}</Label>
                        <Input
                          id="testimonials_reviews_count"
                          value={getSectionData('testimonials').reviews_count || ''}
                          onChange={(e) => updateSectionData('testimonials', { reviews_count: e.target.value })}
                          placeholder={t("200+ Verified Reviews")}
                          className="dark:bg-gray-900 dark:border-gray-700"
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="testimonials_trust_description">{t('Rating Tagline')}</Label>
                      <Input
                        id="testimonials_trust_description"
                        value={getSectionData('testimonials').trust_description || ''}
                        onChange={(e) => updateSectionData('testimonials', { trust_description: e.target.value })}
                        placeholder={t('Customer experiences that speak for themselves')}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="testimonials_trust_title">{t('Trust Section Title')}</Label>
                      <Input
                        id="testimonials_trust_title"
                        value={getSectionData('testimonials').trust_title || ''}
                        onChange={(e) => updateSectionData('testimonials', { trust_title: e.target.value })}
                        placeholder={t("Trusted by Merchants & Entrepreneurs Worldwide")}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                      <p className="text-xs text-muted-foreground">{t('Metrics for the bottom trust bar (e.g. Companies Served, Customer Satisfaction). In the featured layout, the rating score is already displayed in the top rating card.')}</p>
                    </div>

                    {(getSectionData('testimonials').trust_stats || []).map((stat, index) => (
                      <div key={index} className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900/50">
                        <div className="space-y-3">
                          <Label htmlFor={`trust_stat_${index}_value`}>{t("Value")}</Label>
                          <Input
                            id={`trust_stat_${index}_value`}
                            value={stat.value || ''}
                            onChange={(e) => {
                              const newStats = [...(getSectionData('testimonials').trust_stats || [])];
                              newStats[index] = { ...newStats[index], value: e.target.value };
                              updateSectionData('testimonials', { trust_stats: newStats });
                            }}
                            placeholder="4.9/5"
                            className="dark:bg-gray-900 dark:border-gray-700"
                          />
                        </div>
                        <div className="space-y-3">
                          <Label htmlFor={`trust_stat_${index}_label`}>{t("Label")}</Label>
                          <Input
                            id={`trust_stat_${index}_label`}
                            value={stat.label || ''}
                            onChange={(e) => {
                              const newStats = [...(getSectionData('testimonials').trust_stats || [])];
                              newStats[index] = { ...newStats[index], label: e.target.value };
                              updateSectionData('testimonials', { trust_stats: newStats });
                            }}
                            placeholder={t("Average Rating")}
                            className="dark:bg-gray-900 dark:border-gray-700"
                          />
                        </div>
                        <div className="space-y-3">
                          <Label htmlFor={`trust_stat_${index}_color`}>{t("Color")}</Label>
                          <div className="flex gap-2">
                            <Select
                              value={stat.color || 'blue'}
                              onValueChange={(value) => {
                                const newStats = [...(getSectionData('testimonials').trust_stats || [])];
                                newStats[index] = { ...newStats[index], color: value };
                                updateSectionData('testimonials', { trust_stats: newStats });
                              }}
                            >
                              <SelectTrigger id={`trust_stat_${index}_color`} className="w-full">
                                <SelectValue placeholder={t('Select color')} />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="blue">{t('Blue')}</SelectItem>
                                <SelectItem value="green">{t('Green')}</SelectItem>
                                <SelectItem value="purple">{t('Purple')}</SelectItem>
                                <SelectItem value="orange">{t('Orange')}</SelectItem>
                                <SelectItem value="red">{t('Red')}</SelectItem>
                              </SelectContent>
                            </Select>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="text-gray-500 shrink-0"
                              onClick={() => {
                                const newStats = (getSectionData('testimonials').trust_stats || []).filter((_, i) => i !== index);
                                updateSectionData('testimonials', { trust_stats: newStats });
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}

                    <Button
                      type="button"
                      variant="outline"
                      className="w-full border-2"
                      style={{ color: brandColor, borderColor: brandColor }}
                      onClick={() => {
                        const newStats = [...(getSectionData('testimonials').trust_stats || []), { value: '', label: '', color: 'blue' }];
                        updateSectionData('testimonials', { trust_stats: newStats });
                      }}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      {t('Add Trust Statistic')}
                    </Button>
                  </div>
                </div>

                {/* Default Testimonials Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-lime-100 dark:bg-lime-900/30 rounded-lg shrink-0">
                      <Users className="h-5 w-5 text-lime-600 dark:text-lime-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Default Testimonials')}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{t('Customer reviews and feedback')}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {(getSectionData('testimonials').testimonials || []).map((testimonial, index) => (
                      <div key={index} className="bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl p-5">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                            <span className="w-6 h-6 bg-lime-100 dark:bg-lime-900/40 text-lime-600 dark:text-lime-400 rounded-full flex items-center justify-center text-xs font-bold shrink-0">{index + 1}</span>
                            {t('Testimonial')} {index + 1}
                          </h4>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="text-gray-500 shrink-0"
                            onClick={() => {
                              const newTestimonials = (getSectionData('testimonials').testimonials || []).filter((_, i) => i !== index);
                              updateSectionData('testimonials', { testimonials: newTestimonials });
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-3">
                            <Label htmlFor={`testimonial_${index}_name`}>{t("Name")}</Label>
                            <Input
                              id={`testimonial_${index}_name`}
                              value={testimonial.name || ''}
                              onChange={(e) => {
                                const newTestimonials = [...(getSectionData('testimonials').testimonials || [])];
                                newTestimonials[index] = { ...newTestimonials[index], name: e.target.value };
                                updateSectionData('testimonials', { testimonials: newTestimonials });
                              }}
                              placeholder={t("John Doe")}
                              className="dark:bg-gray-900 dark:border-gray-700"
                            />
                          </div>

                          <div className="space-y-3">
                            <Label htmlFor={`testimonial_${index}_role`}>{t("Role")}</Label>
                            <Input
                              id={`testimonial_${index}_role`}
                              value={testimonial.role || ''}
                              onChange={(e) => {
                                const newTestimonials = [...(getSectionData('testimonials').testimonials || [])];
                                newTestimonials[index] = { ...newTestimonials[index], role: e.target.value };
                                updateSectionData('testimonials', { testimonials: newTestimonials });
                              }}
                              placeholder={t("CEO")}
                              className="dark:bg-gray-900 dark:border-gray-700"
                            />
                          </div>

                          <div className="space-y-3">
                            <Label htmlFor={`testimonial_${index}_company`}>{t("Company")}</Label>
                            <Input
                              id={`testimonial_${index}_company`}
                              value={testimonial.company || ''}
                              onChange={(e) => {
                                const newTestimonials = [...(getSectionData('testimonials').testimonials || [])];
                                newTestimonials[index] = { ...newTestimonials[index], company: e.target.value };
                                updateSectionData('testimonials', { testimonials: newTestimonials });
                              }}
                              placeholder={t("Company Name")}
                              className="dark:bg-gray-900 dark:border-gray-700"
                            />
                          </div>

                          <div className="space-y-3">
                            <Label htmlFor={`testimonial_${index}_rating`}>{t('Rating')}</Label>
                            <Select
                              value={String(testimonial.rating || 5)}
                              onValueChange={(value) => {
                                const newTestimonials = [...(getSectionData('testimonials').testimonials || [])];
                                newTestimonials[index] = { ...newTestimonials[index], rating: parseInt(value) };
                                updateSectionData('testimonials', { testimonials: newTestimonials });
                              }}
                            >
                              <SelectTrigger id={`testimonial_${index}_rating`} className="w-full">
                                <SelectValue placeholder={t('Select rating')} />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="1">{t('1 Star')}</SelectItem>
                                <SelectItem value="2">{t('2 Stars')}</SelectItem>
                                <SelectItem value="3">{t('3 Stars')}</SelectItem>
                                <SelectItem value="4">{t('4 Stars')}</SelectItem>
                                <SelectItem value="5">{t('5 Stars')}</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-3 sm:col-span-2">
                            <MediaPicker
                              label={t('Avatar Image')}
                              value={getDisplayUrl(testimonial.avatar || '')}
                              onChange={(value) => {
                                const newTestimonials = [...(getSectionData('testimonials').testimonials || [])];
                                newTestimonials[index] = { ...newTestimonials[index], avatar: convertToRelativePath(value) };
                                updateSectionData('testimonials', { testimonials: newTestimonials });
                              }}
                              placeholder={t('Select avatar image...')}
                            />
                          </div>

                          <div className="space-y-3 sm:col-span-2">
                            <Label htmlFor={`testimonial_${index}_content`}>{t('Content')}</Label>
                            <Textarea
                              id={`testimonial_${index}_content`}
                              value={testimonial.content || ''}
                              onChange={(e) => {
                                const newTestimonials = [...(getSectionData('testimonials').testimonials || [])];
                                newTestimonials[index] = { ...newTestimonials[index], content: e.target.value };
                                updateSectionData('testimonials', { testimonials: newTestimonials });
                              }}
                              placeholder={t("Testimonial content...")}
                              rows={3}
                              className="dark:bg-gray-900 dark:border-gray-700 resize-none"
                            />
                          </div>
                        </div>
                      </div>
                    ))}

                    <Button
                      type="button"
                      variant="outline"
                      className="w-full border-2"
                      style={{ color: brandColor, borderColor: brandColor }}
                      onClick={() => {
                        const newTestimonials = [...(getSectionData('testimonials').testimonials || []), { name: '', role: '', company: '', content: '', rating: 5, avatar: '' }];
                        updateSectionData('testimonials', { testimonials: newTestimonials });
                      }}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      {t('Add Default Testimonial')}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Plans Section */}
            {activeSection === 'plans' && (
              <div className="space-y-6">
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700/50 sm:border-0 sm:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-violet-100 dark:bg-violet-900/30 rounded-lg shrink-0">
                        <Type className="h-5 w-5 text-violet-600 dark:text-violet-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Plans Section Content')}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{t('Pricing section title and description')}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-gray-700/50">
                      <Label htmlFor="plans_section_toggle" className="text-sm cursor-pointer">{t('Enable Section')}</Label>
                      <Switch
                        id="plans_section_toggle"
                        checked={data.config_sections?.section_visibility?.plans !== false}
                        onCheckedChange={(checked) => updateSectionVisibility('plans', checked)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-3">
                      <Label htmlFor="plans_title">{t("Section Title")}</Label>
                      <Input
                        id="plans_title"
                        value={getSectionData('plans').title || ''}
                        onChange={(e) => updateSectionData('plans', { title: e.target.value })}
                        placeholder={t("Choose Your Plan")}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="plans_subtitle">{t("Section Subtitle")}</Label>
                      <Textarea
                        id="plans_subtitle"
                        value={getSectionData('plans').subtitle || ''}
                        onChange={(e) => updateSectionData('plans', { subtitle: e.target.value })}
                        placeholder={t("Start with our free plan and upgrade as you grow...")}
                        rows={3}
                        className="dark:bg-gray-900 dark:border-gray-700 resize-none"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="plans_faq_text">{t('FAQ Text')}</Label>
                      <Input
                        id="plans_faq_text"
                        value={getSectionData('plans').faq_text || ''}
                        onChange={(e) => updateSectionData('plans', { faq_text: e.target.value })}
                        placeholder={t("Have questions about our plans? Reach out to our sales team for guidance.")}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 rounded-lg p-4">
                  <div className="flex items-start">
                    <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 mr-2 mt-0.5 shrink-0" />
                    <div>
                      <h4 className="text-sm font-medium mb-1 dark:text-gray-100" style={{ color: brandColor }}>{t('Plans Management')}</h4>
                      <p className="text-sm dark:text-gray-300" style={{ color: brandColor + 'cc' }}>
                        {t('The actual plans displayed on the landing page are managed through the Plans module. Go to Plans section to create, edit, or manage your subscription plans.')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* FAQ Section */}
            {activeSection === 'faq' && (
              <div className="space-y-6">
                {/* FAQ Section Content Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700/50 sm:border-0 sm:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-sky-100 dark:bg-sky-900/30 rounded-lg shrink-0">
                        <HelpCircle className="h-5 w-5 text-sky-600 dark:text-sky-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('FAQ Section Content')}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{t('Section title, subtitle and CTA')}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-gray-700/50">
                      <Label htmlFor="faq_section_toggle" className="text-sm cursor-pointer">{t('Enable Section')}</Label>
                      <Switch
                        id="faq_section_toggle"
                        checked={data.config_sections?.section_visibility?.faq !== false}
                        onCheckedChange={(checked) => updateSectionVisibility('faq', checked)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-3">
                      <Label htmlFor="faq_title">{t("Section Title")}</Label>
                      <Input
                        id="faq_title"
                        value={getSectionData('faq').title || ''}
                        onChange={(e) => updateSectionData('faq', { title: e.target.value })}
                        placeholder={t("Frequently Asked Questions")}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="faq_subtitle">{t("Section Subtitle")}</Label>
                      <Textarea
                        id="faq_subtitle"
                        value={getSectionData('faq').subtitle || ''}
                        onChange={(e) => updateSectionData('faq', { subtitle: e.target.value })}
                        placeholder={t("Got questions? We've got answers...")}
                        rows={3}
                        className="dark:bg-gray-900 dark:border-gray-700 resize-none"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="faq_cta_text">{t('CTA Text')}</Label>
                      <Input
                        id="faq_cta_text"
                        value={getSectionData('faq').cta_text || ''}
                        onChange={(e) => updateSectionData('faq', { cta_text: e.target.value })}
                        placeholder={t("Still have questions?")}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="faq_button_text">{t("Button Text")}</Label>
                      <Input
                        id="faq_button_text"
                        value={getSectionData('faq').button_text || ''}
                        onChange={(e) => updateSectionData('faq', { button_text: e.target.value })}
                        placeholder={t("Contact Support")}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>
                  </div>
                </div>

                {/* Default FAQs Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-slate-100 dark:bg-slate-900/30 rounded-lg shrink-0">
                      <HelpCircle className="h-5 w-5 text-slate-600 dark:text-slate-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Default FAQs')}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{t('Frequently asked questions and answers')}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {(getSectionData('faq').faqs || []).map((faq, index) => (
                      <div key={index} className="bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl p-5">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                            <span className="w-6 h-6 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-full flex items-center justify-center text-xs font-bold shrink-0">{index + 1}</span>
                            {t('FAQ')} {index + 1}
                          </h4>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="text-gray-500 shrink-0"
                            onClick={() => {
                              const newFaqs = (getSectionData('faq').faqs || []).filter((_, i) => i !== index);
                              updateSectionData('faq', { faqs: newFaqs });
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="space-y-4">
                          <div className="space-y-3">
                            <Label htmlFor={`faq_${index}_question`}>{t('Question')}</Label>
                            <Input
                              id={`faq_${index}_question`}
                              value={faq.question || ''}
                              onChange={(e) => {
                                const newFaqs = [...(getSectionData('faq').faqs || [])];
                                newFaqs[index] = { ...newFaqs[index], question: e.target.value };
                                updateSectionData('faq', { faqs: newFaqs });
                              }}
                              placeholder={t("How does WhatsStore work?")}
                              className="dark:bg-gray-900 dark:border-gray-700"
                            />
                          </div>

                          <div className="space-y-3">
                            <Label htmlFor={`faq_${index}_answer`}>{t('Answer')}</Label>
                            <Textarea
                              id={`faq_${index}_answer`}
                              value={faq.answer || ''}
                              onChange={(e) => {
                                const newFaqs = [...(getSectionData('faq').faqs || [])];
                                newFaqs[index] = { ...newFaqs[index], answer: e.target.value };
                                updateSectionData('faq', { faqs: newFaqs });
                              }}
                              placeholder={t("WhatsStore allows you to manage digital catalogs, multi-storefronts, WhatsApp orders, and payments all in one modern platform.")}
                              rows={3}
                              className="dark:bg-gray-900 dark:border-gray-700 resize-none"
                            />
                          </div>
                        </div>
                      </div>
                    ))}

                    <Button
                      type="button"
                      variant="outline"
                      className="w-full border-2"
                      style={{ color: brandColor, borderColor: brandColor }}
                      onClick={() => {
                        const newFaqs = [...(getSectionData('faq').faqs || []), { question: '', answer: '' }];
                        updateSectionData('faq', { faqs: newFaqs });
                      }}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      {t('Add FAQ')}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Newsletter Section */}
            {activeSection === 'newsletter' && (
              <div className="space-y-6">
                {/* Newsletter Content Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700/50 sm:border-0 sm:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg shrink-0">
                        <Type className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Newsletter Content')}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{t('Newsletter section title and description')}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-gray-700/50">
                      <Label htmlFor="newsletter_section_toggle" className="text-sm cursor-pointer">{t('Enable Section')}</Label>
                      <Switch
                        id="newsletter_section_toggle"
                        checked={data.config_sections?.section_visibility?.newsletter !== false}
                        onCheckedChange={(checked) => updateSectionVisibility('newsletter', checked)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-3">
                      <Label htmlFor="newsletter_title">{t("Section Title")}</Label>
                      <Input
                        id="newsletter_title"
                        value={getSectionData('newsletter').title || ''}
                        onChange={(e) => updateSectionData('newsletter', { title: e.target.value })}
                        placeholder={t("Stay Updated with WhatsStore")}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="newsletter_subtitle">{t("Section Subtitle")}</Label>
                      <Textarea
                        id="newsletter_subtitle"
                        value={getSectionData('newsletter').subtitle || ''}
                        onChange={(e) => updateSectionData('newsletter', { subtitle: e.target.value })}
                        placeholder={t("Get the latest updates, eCommerce growth tips...")}
                        rows={3}
                        className="dark:bg-gray-900 dark:border-gray-700 resize-none"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="newsletter_privacy_text">{t('Privacy Text')}</Label>
                      <Input
                        id="newsletter_privacy_text"
                        value={getSectionData('newsletter').privacy_text || ''}
                        onChange={(e) => updateSectionData('newsletter', { privacy_text: e.target.value })}
                        placeholder={t("No spam, unsubscribe at any time...")}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>
                  </div>
                </div>

                {/* Newsletter Benefits Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg shrink-0">
                      <Award className="h-5 w-5 text-red-600 dark:text-red-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Newsletter Benefits')}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{t('Benefits of subscribing to newsletter')}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {(getSectionData('newsletter').benefits || []).map((benefit, index) => (
                      <div key={index} className="bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl p-5">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                            <span className="w-6 h-6 bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center text-xs font-bold shrink-0">{index + 1}</span>
                            {t('Benefit')} {index + 1}
                          </h4>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="text-gray-500 shrink-0"
                            onClick={() => {
                              const newBenefits = (getSectionData('newsletter').benefits || []).filter((_, i) => i !== index);
                              updateSectionData('newsletter', { benefits: newBenefits });
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          <div className="space-y-3">
                            <Label htmlFor={`benefit_${index}_icon`}>{t('Icon (Emoji)')}</Label>
                            <Input
                              id={`benefit_${index}_icon`}
                              value={benefit.icon || ''}
                              onChange={(e) => {
                                const newBenefits = [...(getSectionData('newsletter').benefits || [])];
                                newBenefits[index] = { ...newBenefits[index], icon: e.target.value };
                                updateSectionData('newsletter', { benefits: newBenefits });
                              }}
                              placeholder="📧"
                              maxLength={2}
                              className="dark:bg-gray-900 dark:border-gray-700"
                            />
                          </div>

                          <div className="space-y-3">
                            <Label htmlFor={`benefit_${index}_title`}>Title</Label>
                            <Input
                              id={`benefit_${index}_title`}
                              value={benefit.title || ''}
                              onChange={(e) => {
                                const newBenefits = [...(getSectionData('newsletter').benefits || [])];
                                newBenefits[index] = { ...newBenefits[index], title: e.target.value };
                                updateSectionData('newsletter', { benefits: newBenefits });
                              }}
                              placeholder={t("Weekly Updates")}
                              className="dark:bg-gray-900 dark:border-gray-700"
                            />
                          </div>

                          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
                            <Label htmlFor={`benefit_${index}_description`}>{t("Description")}</Label>
                            <Input
                              id={`benefit_${index}_description`}
                              value={benefit.description || ''}
                              onChange={(e) => {
                                const newBenefits = [...(getSectionData('newsletter').benefits || [])];
                                newBenefits[index] = { ...newBenefits[index], description: e.target.value };
                                updateSectionData('newsletter', { benefits: newBenefits });
                              }}
                              placeholder={t("Stay informed about the latest WhatsStore features, themes, and improvements.")}
                              className="dark:bg-gray-900 dark:border-gray-700"
                            />
                          </div>
                        </div>
                      </div>
                    ))}

                    <Button
                      type="button"
                      variant="outline"
                      className="w-full border-2"
                      style={{ color: brandColor, borderColor: brandColor }}
                      onClick={() => {
                        const newBenefits = [...(getSectionData('newsletter').benefits || []), { icon: '📧', title: '', description: '' }];
                        updateSectionData('newsletter', { benefits: newBenefits });
                      }}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      {t('Add Benefit')}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Contact Section */}
            {activeSection === 'contact' && (
              <div className="space-y-6">
                {/* Contact Section Content Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700/50 sm:border-0 sm:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-teal-100 dark:bg-teal-900/30 rounded-lg shrink-0">
                        <Type className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Contact Section Content')}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{t('Contact section titles and descriptions')}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-gray-700/50">
                      <Label htmlFor="contact_section_toggle" className="text-sm cursor-pointer">{t('Enable Section')}</Label>
                      <Switch
                        id="contact_section_toggle"
                        checked={data.config_sections?.section_visibility?.contact !== false}
                        onCheckedChange={(checked) => updateSectionVisibility('contact', checked)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-3">
                      <Label htmlFor="contact_title">{t("Section Title")}</Label>
                      <Input
                        id="contact_title"
                        value={getSectionData('contact').title || ''}
                        onChange={(e) => updateSectionData('contact', { title: e.target.value })}
                        placeholder={t("Get in Touch")}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="contact_subtitle">{t("Section Subtitle")}</Label>
                      <Textarea
                        id="contact_subtitle"
                        value={getSectionData('contact').subtitle || ''}
                        onChange={(e) => updateSectionData('contact', { subtitle: e.target.value })}
                        placeholder={t("Have questions about WhatsStore SaaS ?...")}
                        rows={3}
                        className="dark:bg-gray-900 dark:border-gray-700 resize-none"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="contact_form_title">{t('Form Title')}</Label>
                      <Input
                        id="contact_form_title"
                        value={getSectionData('contact').form_title || ''}
                        onChange={(e) => updateSectionData('contact', { form_title: e.target.value })}
                        placeholder={t("Send us a Message")}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="contact_info_title">{t('Contact Info Title')}</Label>
                      <Input
                        id="contact_info_title"
                        value={getSectionData('contact').info_title || ''}
                        onChange={(e) => updateSectionData('contact', { info_title: e.target.value })}
                        placeholder={t("Contact Information")}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="contact_info_description">{t('Contact Info Description')}</Label>
                      <Textarea
                        id="contact_info_description"
                        value={getSectionData('contact').info_description || ''}
                        onChange={(e) => updateSectionData('contact', { info_description: e.target.value })}
                        placeholder={t("We're here to help and answer any question...")}
                        rows={3}
                        className="dark:bg-gray-900 dark:border-gray-700 resize-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Contact Information Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg shrink-0">
                      <Phone className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Contact Information')}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{t('Company contact details')}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <Label htmlFor="contact_email">{t('Email Address')}</Label>
                      <Input
                        id="contact_email"
                        name="contact_email"
                        value={data.contact_email || ''}
                        onChange={handleInputChange}
                        placeholder="support@whatsstore.com"
                        type="email"
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="contact_phone">{t('Phone Number')}</Label>
                      <Input
                        id="contact_phone"
                        name="contact_phone"
                        value={data.contact_phone || ''}
                        onChange={handleInputChange}
                        placeholder={t("+1 (555) 123-4567")}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>

                    <div className="space-y-3 sm:col-span-2">
                      <Label htmlFor="contact_address">{t('Address')}</Label>
                      <Textarea
                        id="contact_address"
                        name="contact_address"
                        value={data.contact_address || ''}
                        onChange={handleInputChange}
                        placeholder={t("123 Business Ave, Suite 100, San Francisco, CA 94105")}
                        rows={2}
                        className="dark:bg-gray-900 dark:border-gray-700 resize-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Contact FAQs Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg shrink-0">
                      <FileText className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Contact FAQs')}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{t('Contact-related frequently asked questions')}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {(getSectionData('contact').faqs || []).map((faq, index) => (
                      <div key={index} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg space-y-4 bg-gray-50 dark:bg-gray-900/50">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium text-gray-900 dark:text-gray-100 flex items-center gap-2">
                            <span className="w-6 h-6 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 rounded-full flex items-center justify-center text-xs font-bold shrink-0">{index + 1}</span>
                            {t("FAQ")} {index + 1}
                          </h4>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="text-gray-500 shrink-0"
                            onClick={() => {
                              const newFaqs = (getSectionData('contact').faqs || []).filter((_, i) => i !== index);
                              updateSectionData('contact', { faqs: newFaqs });
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="space-y-4">
                          <div className="space-y-3">
                            <Label htmlFor={`contact_faq_${index}_question`}>Question</Label>
                            <Input
                              id={`contact_faq_${index}_question`}
                              value={faq.question || ''}
                              onChange={(e) => {
                                const newFaqs = [...(getSectionData('contact').faqs || [])];
                                newFaqs[index] = { ...newFaqs[index], question: e.target.value };
                                updateSectionData('contact', { faqs: newFaqs });
                              }}
                              placeholder={t("How quickly do you respond?")}
                              className="dark:bg-gray-900 dark:border-gray-700"
                            />
                          </div>

                          <div className="space-y-3">
                            <Label htmlFor={`contact_faq_${index}_answer`}>Answer</Label>
                            <Textarea
                              id={`contact_faq_${index}_answer`}
                              value={faq.answer || ''}
                              onChange={(e) => {
                                const newFaqs = [...(getSectionData('contact').faqs || [])];
                                newFaqs[index] = { ...newFaqs[index], answer: e.target.value };
                                updateSectionData('contact', { faqs: newFaqs });
                              }}
                              placeholder={t("We typically respond within 24 hours...")}
                              rows={2}
                              className="dark:bg-gray-900 dark:border-gray-700 resize-none"
                            />
                          </div>
                        </div>
                      </div>
                    ))}

                    <Button
                      type="button"
                      variant="outline"
                      className="w-full border-2"
                      style={{ color: brandColor, borderColor: brandColor }}
                      onClick={() => {
                        const newFaqs = [...(getSectionData('contact').faqs || []), { question: '', answer: '' }];
                        updateSectionData('contact', { faqs: newFaqs });
                      }}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      {t('Add Contact FAQ')}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Footer Section */}
            {activeSection === 'footer' && (
              <div className="space-y-6">
                {/* Footer Content Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700/50 sm:border-0 sm:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg shrink-0">
                        <Type className="h-5 w-5 text-gray-600 dark:text-gray-300" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Footer Content')}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{t('Footer description and newsletter content')}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-gray-700/50">
                      <Label htmlFor="footer_section_toggle" className="text-sm cursor-pointer">{t('Enable Section')}</Label>
                      <Switch
                        id="footer_section_toggle"
                        checked={data.config_sections?.section_visibility?.footer !== false}
                        onCheckedChange={(checked) => updateSectionVisibility('footer', checked)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-3">
                      <Label htmlFor="footer_description">{t('Company Description')}</Label>
                      <Textarea
                        id="footer_description"
                        value={getSectionData('footer').description || ''}
                        onChange={(e) => updateSectionData('footer', { description: e.target.value })}
                        placeholder={t("Transforming professional networking...")}
                        rows={3}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="footer_newsletter_title">{t('Newsletter Title')}</Label>
                      <Input
                        id="footer_newsletter_title"
                        value={getSectionData('footer').newsletter_title || ''}
                        onChange={(e) => updateSectionData('footer', { newsletter_title: e.target.value })}
                        placeholder={t("Stay Updated with Our Latest Features")}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="footer_newsletter_subtitle">{t('Newsletter Subtitle')}</Label>
                      <Input
                        id="footer_newsletter_subtitle"
                        value={getSectionData('footer').newsletter_subtitle || ''}
                        onChange={(e) => updateSectionData('footer', { newsletter_subtitle: e.target.value })}
                        placeholder={t("Join our newsletter for product updates...")}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>
                  </div>
                </div>

                {/* Social Links Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg shrink-0">
                      <Globe className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Social Links')}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{t('Social media links and profiles')}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {(getSectionData('footer').social_links || []).map((social, index) => (
                      <div key={index} className="bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl p-5">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                            <span className="w-6 h-6 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center text-xs font-bold shrink-0">{index + 1}</span>
                            {t('Social Link')} {index + 1}
                          </h4>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="text-gray-500 shrink-0"
                            onClick={() => {
                              const newSocials = (getSectionData('footer').social_links || []).filter((_, i) => i !== index);
                              updateSectionData('footer', { social_links: newSocials });
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="space-y-3">
                            <Label htmlFor={`social_${index}_name`}>{t("Name")}</Label>
                            <Input
                              id={`social_${index}_name`}
                              value={social.name || ''}
                              onChange={(e) => {
                                const newSocials = [...(getSectionData('footer').social_links || [])];
                                newSocials[index] = { ...newSocials[index], name: e.target.value };
                                updateSectionData('footer', { social_links: newSocials });
                              }}
                              placeholder={t("Facebook")}
                              className="dark:bg-gray-900 dark:border-gray-700"
                            />
                          </div>

                          <div className="space-y-3">
                            <Label htmlFor={`social_${index}_icon`}>{t("Icon")}</Label>
                            <Select
                              value={social.icon || 'Facebook'}
                              onValueChange={(value) => {
                                const newSocials = [...(getSectionData('footer').social_links || [])];
                                newSocials[index] = { ...newSocials[index], icon: value };
                                updateSectionData('footer', { social_links: newSocials });
                              }}
                            >
                              <SelectTrigger id={`social_${index}_icon`} className="w-full">
                                <SelectValue placeholder={t('Select icon')} />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Facebook">Facebook</SelectItem>
                                <SelectItem value="Twitter">Twitter</SelectItem>
                                <SelectItem value="Linkedin">LinkedIn</SelectItem>
                                <SelectItem value="Instagram">Instagram</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-3">
                            <Label htmlFor={`social_${index}_href`}>{t("URL")}</Label>
                            <Input
                              id={`social_${index}_href`}
                              value={social.href || ''}
                              onChange={(e) => {
                                const newSocials = [...(getSectionData('footer').social_links || [])];
                                newSocials[index] = { ...newSocials[index], href: e.target.value };
                                updateSectionData('footer', { social_links: newSocials });
                              }}
                              placeholder="https://facebook.com/..."
                              className="dark:bg-gray-900 dark:border-gray-700"
                            />
                          </div>
                        </div>
                      </div>
                    ))}

                    <Button
                      type="button"
                      variant="outline"
                      className="w-full border-2"
                      style={{ color: brandColor, borderColor: brandColor }}
                      onClick={() => {
                        const newSocials = [...(getSectionData('footer').social_links || []), { name: '', icon: 'Facebook', href: '' }];
                        updateSectionData('footer', { social_links: newSocials });
                      }}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      {t('Add Social Link')}
                    </Button>
                  </div>
                </div>

                {/* Footer Links Subsection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg shrink-0">
                      <FileText className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t("Footer Links")}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{t("Footer navigation links by category")}</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    {['product', 'company', 'support', 'legal'].map((category) => (
                      <div key={category} className="space-y-4">
                        <div className="space-y-3">
                          <Label htmlFor={`${category}_title`}>{t("Section Title")}</Label>
                          <Input
                            id={`${category}_title`}
                            value={getSectionData('footer').section_titles?.[category] || ''}
                            onChange={(e) => {
                              const newTitles = { ...getSectionData('footer').section_titles };
                              newTitles[category] = e.target.value;
                              updateSectionData('footer', { section_titles: newTitles });
                            }}
                            placeholder={category.charAt(0).toUpperCase() + category.slice(1)}
                            className="dark:bg-gray-900 dark:border-gray-700"
                          />
                        </div>
                        <h4 className="font-medium text-gray-900 dark:text-gray-100">{getSectionData('footer').section_titles?.[category] || category.charAt(0).toUpperCase() + category.slice(1)} Links</h4>
                        {(getSectionData('footer').links?.[category] || []).map((link: any, index: number) => (
                          <div key={index} className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50/50 dark:bg-gray-900/50">
                            <div className="space-y-3">
                              <Label htmlFor={`${category}_${index}_name`}>{t("Name")}</Label>
                              <Input
                                id={`${category}_${index}_name`}
                                value={link.name || ''}
                                onChange={(e) => {
                                  const newLinks = { ...getSectionData('footer').links };
                                  if (!newLinks[category]) newLinks[category] = [];
                                  newLinks[category][index] = { ...newLinks[category][index], name: e.target.value };
                                  updateSectionData('footer', { links: newLinks });
                                }}
                                placeholder={t("Features")}
                                className="dark:bg-gray-900 dark:border-gray-700"
                              />
                            </div>
                            <div className="space-y-3">
                              <Label htmlFor={`${category}_${index}_href`}>{t("URL")}</Label>
                              <div className="flex gap-2">
                                <Input
                                  id={`${category}_${index}_href`}
                                  value={link.href || ''}
                                  onChange={(e) => {
                                    const newLinks = { ...getSectionData('footer').links };
                                    if (!newLinks[category]) newLinks[category] = [];
                                    newLinks[category][index] = { ...newLinks[category][index], href: e.target.value };
                                    updateSectionData('footer', { links: newLinks });
                                  }}
                                  placeholder="#features"
                                  className="dark:bg-gray-900 dark:border-gray-700 flex-1 min-w-0"
                                />
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  className="text-gray-500 shrink-0"
                                  onClick={() => {
                                    const newLinks = { ...getSectionData('footer').links };
                                    if (newLinks[category]) {
                                      newLinks[category] = newLinks[category].filter((_: any, i: number) => i !== index);
                                      updateSectionData('footer', { links: newLinks });
                                    }
                                  }}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="border-2 w-full sm:w-auto"
                          style={{ color: brandColor, borderColor: brandColor }}
                          onClick={() => {
                            const newLinks = { ...getSectionData('footer').links };
                            if (!newLinks[category]) newLinks[category] = [];
                            newLinks[category].push({ name: '', href: '' });
                            updateSectionData('footer', { links: newLinks });
                          }}
                        >
                          <Plus className="h-4 w-4 mr-2 shrink-0" />
                          <span className="truncate">{t("Add")} {getSectionData('footer').section_titles?.[category] || category.charAt(0).toUpperCase() + category.slice(1)} {t("Link")}</span>
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Design Section */}
            {activeSection === 'design' && (
              <div className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center">
                    <Palette className="h-5 w-5 mr-2 text-muted-foreground" />
                    <h3 className="text-base font-medium">{t("Colors & Theme")}</h3>
                  </div>
                  <Separator className="my-2" />

                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-3">
                      <Label htmlFor="primary_color">{t("Primary Color")}</Label>
                      <div className="flex gap-2">
                        <Input
                          id="primary_color"
                          type="color"
                          value={data.config_sections?.theme?.primary_color || '#3b82f6'}
                          onChange={(e) => updateThemeData({ primary_color: e.target.value })}
                          className="w-16 h-10 p-1 cursor-pointer"
                        />
                        <Input
                          value={data.config_sections?.theme?.primary_color || '#3b82f6'}
                          onChange={(e) => updateThemeData({ primary_color: e.target.value })}
                          placeholder="#3b82f6"
                        />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <Label htmlFor="secondary_color">{t("Secondary Color")}</Label>
                      <div className="flex gap-2">
                        <Input
                          id="secondary_color"
                          type="color"
                          value={data.config_sections?.theme?.secondary_color || '#8b5cf6'}
                          onChange={(e) => updateThemeData({ secondary_color: e.target.value })}
                          className="w-16 h-10 p-1 cursor-pointer"
                        />
                        <Input
                          value={data.config_sections?.theme?.secondary_color || '#8b5cf6'}
                          onChange={(e) => updateThemeData({ secondary_color: e.target.value })}
                          placeholder="#8b5cf6"
                        />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <Label htmlFor="accent_color">{t("Accent Color")}</Label>
                      <div className="flex gap-2">
                        <Input
                          id="accent_color"
                          type="color"
                          value={data.config_sections?.theme?.accent_color || '#10b77f'}
                          onChange={(e) => updateThemeData({ accent_color: e.target.value })}
                          className="w-16 h-10 p-1 cursor-pointer"
                        />
                        <Input
                          value={data.config_sections?.theme?.accent_color || '#10b77f'}
                          onChange={(e) => updateThemeData({ accent_color: e.target.value })}
                          placeholder="#10b77f"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center">
                    <Image className="h-5 w-5 mr-2 text-muted-foreground" />
                    <h3 className="text-base font-medium">{t("Images & Logos")}</h3>
                  </div>
                  <Separator className="my-2" />

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <MediaPicker
                        label={t("Logo (Light)")}
                        value={getDisplayUrl(data.config_sections?.theme?.logo_light || '')}
                        onChange={(value) => {
                          updateThemeData({ logo_light: convertToRelativePath(value) });
                        }}
                        placeholder={t("Select light logo...")}
                      />
                    </div>
                    <div className="space-y-3">
                      <MediaPicker
                        label={t("Logo (Dark)")}
                        value={getDisplayUrl(data.config_sections?.theme?.logo_dark || '')}
                        onChange={(value) => {
                          updateThemeData({ logo_dark: convertToRelativePath(value) });
                        }}
                        placeholder={t("Select dark logo...")}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Change Order Section */}
            {activeSection === 'order' && (
              <div className="space-y-6">
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-indigo-100 rounded-lg">
                      <ArrowUpDown className="h-5 w-5 text-indigo-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{t('Section Order')}</h3>
                      <p className="text-sm text-gray-500">{t('Drag and drop to reorder sections on your landing page')}</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {(data.config_sections?.section_order || []).map((sectionKey, index) => {
                      const sectionNames = {
                        header: t('Header'),
                        hero: t('Hero'),
                        features: t('Features'),
                        screenshots: t('Screenshots'),
                        themes: t('Themes'),
                        how_it_works: t('How It Works'),
                        customer_journey: t('Customer Journey'),
                        why_choose_us: t('Why Choose Us'),
                        about: t('About'),
                        team: t('Team'),
                        testimonials: t('Testimonials'),
                        plans: t('Plans'),
                        faq: t('FAQ'),
                        newsletter: t('Newsletter'),
                        contact: t('Contact'),
                        footer: t('Footer')
                      };

                      const isEnabled = data.config_sections?.section_visibility?.[sectionKey] !== false;

                      return (
                        <div
                          key={sectionKey}
                          draggable
                          onDragStart={(e) => handleDragStart(e, index)}
                          onDragOver={handleDragOver}
                          onDrop={(e) => handleDrop(e, index)}
                          className={`flex items-start sm:items-center gap-3 p-4 border rounded-lg cursor-move transition-all hover:shadow-md ${isEnabled ? 'bg-white border-gray-200' : 'bg-gray-50 border-gray-300 opacity-60'
                            }`}
                        >
                          <GripVertical className="h-5 w-5 text-gray-400 mt-1 sm:mt-0 shrink-0" />
                          <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold shrink-0">
                                {index + 1}
                              </span>
                              <div className="min-w-0">
                                <h4 className="font-medium text-gray-900 truncate">{sectionNames[sectionKey] || sectionKey}</h4>
                                <p className="text-sm text-gray-500">
                                  {isEnabled ? t('Enabled') : t('Disabled')}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center justify-between sm:justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-gray-700/50 shrink-0">
                              <Label htmlFor={`toggle_${sectionKey}`} className="text-sm cursor-pointer">{t('Enable')}</Label>
                              <Switch
                                id={`toggle_${sectionKey}`}
                                checked={isEnabled}
                                onCheckedChange={(checked) => updateSectionVisibility(sectionKey, checked)}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-start">
                      <Info className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
                      <div>
                        <h4 className="text-sm font-medium text-blue-900 mb-1">{t('How to reorder')}</h4>
                        <p className="text-sm text-blue-700">
                          {t('Click and drag any section to change its position. Disabled sections will still appear in the order but won\'t be visible on the landing page.')}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Advanced Section */}
            {activeSection === 'advanced' && (
              <div className="space-y-6">

                <div className="space-y-4">
                  <div className="flex items-center">
                    <Code className="h-5 w-5 mr-2 text-muted-foreground" />
                    <h3 className="text-base font-medium">{t("Custom CSS")}</h3>
                  </div>
                  <Separator className="my-2" />

                  <div className="space-y-3">
                    <Label htmlFor="custom_css">{t("Custom CSS")}</Label>
                    <Textarea
                      id="custom_css"
                      value={data.config_sections?.custom_css || ''}
                      onChange={(e) => setData('config_sections', { ...data.config_sections, custom_css: e.target.value })}
                      placeholder={t("Add your custom CSS here")}
                      rows={6}
                      className="font-mono text-sm"
                    />
                    <p className="text-xs text-muted-foreground">
                      {t('Add custom CSS to override default styles')}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center">
                    <Code className="h-5 w-5 mr-2 text-muted-foreground" />
                    <h3 className="text-base font-medium">{t('Custom JavaScript')}</h3>
                  </div>
                  <Separator className="my-2" />

                  <div className="space-y-3">
                    <Label htmlFor="custom_js">{t('Custom JavaScript')}</Label>
                    <Textarea
                      id="custom_js"
                      value={data.config_sections?.custom_js || ''}
                      onChange={(e) => setData('config_sections', { ...data.config_sections, custom_js: e.target.value })}
                      placeholder={t("Add your custom JavaScript here")}
                      rows={6}
                      className="font-mono text-sm"
                    />
                    <p className="text-xs text-muted-foreground">
                      {t('Add custom JavaScript for advanced functionality')}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </SettingsSection>
      <Toaster />
    </PageTemplate>
  );
}