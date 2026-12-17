import React from 'react';
import { usePage, Head } from '@inertiajs/react';
import Header from './components/Header';
import Footer from './components/Footer';
import { useFavicon } from '@/hooks/use-favicon';
import { getImageUrl } from '@/utils/image-helper';

interface CustomPage {
  id: number;
  title: string;
  slug: string;
  content: string;
  meta_title?: string;
  meta_description?: string;
  is_active: boolean;
}

interface CustomPageData {
  id: number;
  title: string;
  slug: string;
}

interface PageProps {
  page: CustomPage;
  customPages: CustomPageData[];
  settings: {
    company_name: string;
    contact_email?: string;
    contact_phone?: string;
    contact_address?: string;
    config_sections?: {
      sections?: Array<{
        key: string;
        [key: string]: any;
      }>;
    };
    [key: string]: any;
  };
  superadminLogoDark?: string;
  superadminLogoLight?: string;
}

export default function CustomPage() {
  // Custom CSS to fix styling issues
  const customCSS = `
    /* Fix form inputs */
    .custom-page-content input:focus, 
    .custom-page-content textarea:focus {
      --tw-ring-color: var(--primary-color) !important;
      border-color: var(--primary-color) !important;
    }
    
    /* Fix color issues */
    .custom-page-content .bg-blue-50 { background-color: rgba(var(--primary-color-rgb), 0.1) !important; }
    .custom-page-content .bg-purple-50 { background-color: rgba(var(--secondary-color-rgb), 0.1) !important; }
    .custom-page-content .bg-green-50 { background-color: rgba(var(--accent-color-rgb), 0.1) !important; }
    .custom-page-content .bg-red-50 { background-color: rgba(var(--accent-color-rgb), 0.1) !important; }
    
    .custom-page-content .text-blue-600 { color: var(--primary-color) !important; }
    .custom-page-content .text-purple-600 { color: var(--secondary-color) !important; }
    .custom-page-content .text-green-600 { color: var(--accent-color) !important; }
    .custom-page-content .text-red-600 { color: var(--accent-color) !important; }
    
    .custom-page-content .border-blue-500 { border-color: var(--primary-color) !important; }
    .custom-page-content .border-purple-500 { border-color: var(--secondary-color) !important; }
    .custom-page-content .border-green-500 { border-color: var(--accent-color) !important; }
    .custom-page-content .border-red-500 { border-color: var(--accent-color) !important; }
    
    .custom-page-content .bg-blue-600 { background-color: var(--primary-color) !important; }
    .custom-page-content .bg-purple-600 { background-color: var(--secondary-color) !important; }
    .custom-page-content .bg-green-600 { background-color: var(--accent-color) !important; }
    .custom-page-content .bg-red-500 { background-color: var(--accent-color) !important; }
    
    /* Fix border colors */
    .custom-page-content .border-blue-200 { border-color: rgba(var(--primary-color-rgb), 0.2) !important; }
    .custom-page-content .border-green-200 { border-color: rgba(var(--accent-color-rgb), 0.2) !important; }
    
    /* Fix hover states */
    .custom-page-content .hover\:bg-blue-700:hover { background-color: var(--primary-color) !important; opacity: 0.9; }
    
    /* Fix form button */
    .custom-page-content .bg-blue-600 { background-color: var(--primary-color) !important; }

    .prose h1, .prose h2, .prose h3, .prose h4, .prose h5, .prose h6 {
      color: #1f2937;
      font-weight: 600;
      margin-top: 2rem;
      margin-bottom: 1rem;
    }

    /* Dark mode heading and content fixes */
    .dark .prose h1, .dark .prose h2, .dark .prose h3, .dark .prose h4, .dark .prose h5, .dark .prose h6,
    html.dark .prose h1, html.dark .prose h2, html.dark .prose h3, html.dark .prose h4, html.dark .prose h5, html.dark .prose h6,
    body.dark .prose h1, body.dark .prose h2, body.dark .prose h3, body.dark .prose h4, body.dark .prose h5, body.dark .prose h6,
    .dark .custom-page-content h1, .dark .custom-page-content h2, .dark .custom-page-content h3, .dark .custom-page-content h4, .dark .custom-page-content h5, .dark .custom-page-content h6,
    html.dark .custom-page-content h1, html.dark .custom-page-content h2, html.dark .custom-page-content h3, html.dark .custom-page-content h4, html.dark .custom-page-content h5, html.dark .custom-page-content h6 {
      color: #f9fafb !important;
    }
    
    .prose h1 { font-size: 2.25rem; }
    .prose h2 { font-size: 1.875rem; }
    .prose h3 { font-size: 1.5rem; }
    
    .prose p {
      margin-bottom: 1.5rem;
      line-height: 1.75;
    }

    .dark .prose p, html.dark .prose p, body.dark .prose p,
    .dark .custom-page-content p, html.dark .custom-page-content p {
      color: #d1d5db !important;
    }
    
    .prose ul, .prose ol {
      margin: 1.5rem 0;
      padding-left: 1.5rem;
    }
    
    .prose li {
      margin-bottom: 0.5rem;
    }

    .dark .prose li, html.dark .prose li, body.dark .prose li,
    .dark .custom-page-content li, html.dark .custom-page-content li {
      color: #d1d5db !important;
    }

    .dark .prose strong, html.dark .prose strong, body.dark .prose strong,
    .dark .prose b, html.dark .prose b, body.dark .prose b,
    .dark .custom-page-content strong, html.dark .custom-page-content strong,
    .dark .custom-page-content b, html.dark .custom-page-content b {
      color: #ffffff !important;
    }
    
    .prose a {
      color: var(--primary-color);
      text-decoration: underline;
    }
    
    .prose blockquote {
      border-left: 4px solid var(--primary-color);
      padding-left: 1rem;
      margin: 1.5rem 0;
      font-style: italic;
      background-color: #f9fafb;
      padding: 1rem;
    }

    .dark .prose blockquote, html.dark .prose blockquote, body.dark .prose blockquote {
      border-left: 4px solid var(--primary-color) !important;
      background-color: #1f2937 !important;
      color: #e5e7eb !important;
    }
    
    .prose img {
      max-width: 100%;
      height: auto;
      border-radius: 0.5rem;
      margin: 1.5rem 0;
    }
  `;

  const pageProps = usePage<PageProps>();
  const { page, customPages = [], settings, superadminLogoDark, superadminLogoLight } = pageProps.props;
  const { auth, superadminSettings } = pageProps.props as any;
  const globalSettings = (pageProps.props as any).globalSettings;
  const userLanguage = (usePage().props as any).userLanguage;

  // Use Superadmin Settings from the 'settings' table for SEO
  const pageTitle = superadminSettings?.metaTitle || superadminSettings?.titleText || 'WhatsStore - Build Your Online Store';
  const metaDescription = superadminSettings?.metaDescription || 'Create beautiful, professional online stores with WhatsStore. Everything you need to start selling online.';
  const metaKeywords = superadminSettings?.metaKeywords || '';
  const metaImage = superadminSettings?.metaImage ? getImageUrl(superadminSettings.metaImage) : '';

  const primaryColor = settings?.config_sections?.theme?.primary_color || '#10b77f';
  const secondaryColor = settings?.config_sections?.theme?.secondary_color || '#12bbca';
  const accentColor = settings?.config_sections?.theme?.accent_color || '#0ea434';
  useFavicon();

  // RTL Support for landing page - Apply immediately and persist
    const applyRTLDirection = React.useCallback(() => {
      const isDemo = globalSettings?.is_demo || false;
      const currentLang = userLanguage || globalSettings?.defaultLanguage || 'en';;
      const isRTLLanguage = ['ar', 'he'].includes(currentLang);
      let dir = 'ltr';
  
      const getCookie = (name: string): string | null => {
        if (typeof document === 'undefined') return null;
        const value = `; ${document.cookie}`;
        const parts = value.split(`; ${name}=`);
        if (parts.length === 2) {
          const cookieValue = parts.pop()?.split(';').shift();
          return cookieValue ? decodeURIComponent(cookieValue) : null;
        }
        return null;
      };
  
      // Check RTL setting from cookies/globalSettings
      const layoutDirection = isDemo ? getCookie('layoutPosition') : globalSettings?.layoutDirection;
      const isRTLSetting = layoutDirection === 'right';
  
      // Apply RTL if: 1) Language is ar/he OR 2) RTL setting is enabled
      if (isRTLLanguage || isRTLSetting) {
        dir = 'rtl';
      }
  
      // Apply direction immediately
      document.documentElement.dir = dir;
      document.documentElement.setAttribute('dir', dir);
      document.body.dir = dir;
  
      return dir;
    }, [userLanguage, globalSettings?.defaultLanguage, globalSettings?.is_demo, globalSettings?.layoutDirection]);
  
    // Apply RTL on mount and when dependencies change
    React.useLayoutEffect(() => {
      const direction = applyRTLDirection();
  
      // Ensure direction persists after any DOM changes
      const observer = new MutationObserver(() => {
        if (document.documentElement.dir !== direction) {
          document.documentElement.dir = direction;
          document.documentElement.setAttribute('dir', direction);
        }
      });
  
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['dir']
      });
  
      return () => observer.disconnect();
    }, [applyRTLDirection]);

  return (
    <>
      <Head>
        <title>{page.meta_title || page.title}</title>
        {page.meta_description && (
          <meta name="description" content={page.meta_description} />
        )}
        {metaKeywords && <meta name="keywords" content={metaKeywords} />}
        {metaImage && <meta property="og:image" content={metaImage} />}
        {metaImage && <meta name="twitter:image" content={metaImage} />}
        <style>{customCSS}</style>
      </Head>

      <div
        className="min-h-screen bg-white dark:bg-gray-900 transition-colors duration-200"
        style={{
          '--primary-color': primaryColor,
          '--secondary-color': secondaryColor,
          '--accent-color': accentColor,
          '--primary-color-rgb': primaryColor.replace('#', '').match(/.{2}/g)?.map(x => parseInt(x, 16)).join(', ') || '59, 130, 246',
          '--secondary-color-rgb': secondaryColor.replace('#', '').match(/.{2}/g)?.map(x => parseInt(x, 16)).join(', ') || '139, 92, 246',
          '--accent-color-rgb': accentColor.replace('#', '').match(/.{2}/g)?.map(x => parseInt(x, 16)).join(', ') || '16, 185, 129'
        } as React.CSSProperties}
      >
        <Header
          settings={settings}
          customPages={customPages}
          sectionData={settings?.config_sections?.sections?.find(s => s.key === 'header') || {}}
          brandColor={primaryColor}
          superadminLogoDark={superadminLogoDark}
          superadminLogoLight={superadminLogoLight}
          user={auth?.user}
        />

        <main className="pt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="max-w-4xl mx-auto">
              <header className="text-center mb-12">
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">{page.title}</h1>
                <div className="w-24 h-1 mx-auto rounded-full"
                style={{
                    background: `linear-gradient(to right, ${primaryColor}, ${accentColor})`,
                  }}
                ></div>
              </header>

              <article className="prose prose-lg dark:prose-invert max-w-none">
                <div
                  className="text-gray-700 dark:text-gray-300 leading-relaxed custom-page-content"
                  dangerouslySetInnerHTML={{ __html: page.content }}
                />
              </article>
            </div>
          </div>
        </main>

        <Footer
          settings={settings}
          sectionData={settings?.config_sections?.sections?.find(s => s.key === 'footer') || {}}
          brandColor={primaryColor}
          superadminLogoLight={superadminLogoLight}
        />
      </div>
    </>
  );
}