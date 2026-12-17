<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LandingPageSetting extends Model
{
    protected $fillable = [
        'company_name', 'contact_email', 'contact_phone', 'contact_address', 'config_sections',
    ];

    protected $attributes = [
        'company_name' => 'WhatsStore SaaS',
        'contact_email' => 'support@whatsstore.com',
        'contact_phone' => '+1 (555) 123-4567',
        'contact_address' => 'San Francisco, CA',
    ];

    protected $casts = [
        'config_sections' => 'array',
    ];

    public static function getSettings()
    {
        $settings = self::first();

        if (! $settings) {
            $appUrl = config('app.url');

            $defaultConfig = [
                'sections' => [
                    [
                        'key' => 'header',
                        'variant' => 'floating',
                        'sticky' => true,
                        'transparent' => true,
                        'blur_effect' => false,
                        'background_color' => '#ffffff',
                        'text_color' => '#1f2937',
                        'button_style' => 'gradient',
                        'cta_text' => 'Get Started',
                        'login_text' => 'Login',
                        'show_login' => true,
                        'navigation' => [
                            [
                                'text' => 'About Us',
                                'type' => 'link',
                                'url' => $appUrl . '/#about',
                                'open_in_new_tab' => false,
                                'page_id' => null,
                            ],
                            [
                                'text' => 'Privacy Policy',
                                'type' => 'page',
                                'url' => 'privacy-policy',
                                'open_in_new_tab' => false,
                                'page_id' => 'privacy-policy',
                            ],
                            [
                                'text' => 'Terms of Service',
                                'type' => 'page',
                                'url' => 'terms-of-service',
                                'open_in_new_tab' => false,
                                'page_id' => 'terms-of-service',
                            ],
                            [
                                'text' => 'Refund Policy',
                                'type' => 'page',
                                'url' => 'refund-policy',
                                'open_in_new_tab' => false,
                                'page_id' => 'refund-policy',
                            ],
                            [
                                'text' => 'FAQ',
                                'type' => 'link',
                                'url' => $appUrl . '/#faq',
                                'open_in_new_tab' => false,
                                'page_id' => null,
                            ],
                            [
                                'text' => 'Contact Us',
                                'type' => 'link',
                                'url' => $appUrl . '/#contact',
                                'open_in_new_tab' => false,
                                'page_id' => null,
                            ],
                        ],
                    ],
                    [
                        'key' => 'hero',
                        'title' => 'Launch Your Online Store in Minutes',
                        'subtitle' => 'Create and manage multiple online stores with our powerful e-commerce platform and sell effortlessly on WhatsApp.',
                        'announcement_text' => '🚀 New: WhatsApp Multi-Store Live Orders & Catalog Launched!',
                        'primary_button_text' => 'Start Free Trial',
                        'primary_button_link' => null,
                        'secondary_button_text' => 'Login',
                        'secondary_button_link' => null,
                        'image' => null,
                        'show_preview_tabs' => true,
                        'overlay' => false,
                        'button_style' => 'gradient',
                        'preview_tabs' => [
                            [
                                'title' => 'Store Dashboard',
                                'image' => '/storage/placeholder/landing-page/dashboard.png',
                                'link' => $appUrl . '/dashboard',
                            ],
                            [
                                'title' => 'Store Builder',
                                'image' => '/storage/placeholder/landing-page/stores.png',
                                'link' => $appUrl . '/stores',
                            ],
                            [
                                'title' => 'Product Catalog',
                                'image' => '/storage/placeholder/landing-page/products.png',
                                'link' => $appUrl . '/products',
                            ],
                            [
                                'title' => 'Order Management',
                                'image' => '/storage/placeholder/landing-page/orders.png',
                                'link' => $appUrl . '/orders',
                            ],
                        ],
                        'text_color' => '#1f2937',
                        'background_color' => '#f8fafc',
                        'layout' => 'centered',
                        'height' => 600,
                        'stats' => [
                            ['value' => '15K+', 'label' => 'Active Stores'],
                            ['value' => '50+', 'label' => 'Countries'],
                            ['value' => '99%', 'label' => 'Satisfaction'],
                        ],
                    ],
                    [
                        'key' => 'features',
                        'title' => 'Empowering Businesses with Smart WhatsApp E-commerce',
                        'description' => 'All-in-one multi-store platform to manage products, orders, inventory, and WhatsApp sales with ease.',
                        'layout' => 'ecosystem',
                        'columns' => 3,
                        'image' => null,
                        'show_icons' => true,
                        'features_list' => [
                            [
                                'title' => 'Multi-Store Management',
                                'description' => 'Create and manage unlimited online stores from one centralized dashboard with ease.',
                                'icon' => 'store',
                            ],
                            [
                                'title' => 'WhatsApp Ordering',
                                'description' => 'Direct WhatsApp ordering with automated order confirmations and customer chat.',
                                'icon' => 'message-circle',
                            ],
                            [
                                'title' => '7+ Professional Themes',
                                'description' => 'Choose from beautifully designed themes for fashion, electronics, bakery, and more.',
                                'icon' => 'palette',
                            ],
                            [
                                'title' => '30+ Payment Gateways',
                                'description' => 'Accept payments globally with Stripe, PayPal, Razorpay, Cashfree, and more.',
                                'icon' => 'credit-card',
                            ],
                            [
                                'title' => 'Inventory Management',
                                'description' => 'Track stock levels, manage variants, and automate stock alerts across stores.',
                                'icon' => 'package',
                            ],
                            [
                                'title' => 'Advanced Analytics',
                                'description' => 'Real-time analytics for revenue, orders, customer behavior, and store growth.',
                                'icon' => 'bar-chart-2',
                            ],
                        ],
                    ],
                    [
                        'key' => 'screenshots',
                        'title' => 'See WhatsStore in Action',
                        'subtitle' => 'Discover how our modern multi-store platform helps you manage online stores, products, orders, and WhatsApp sales — all in one place.',
                        'layout' => 'scroll',
                        'screenshots_list' => [
                            [
                                'src' => '/storage/placeholder/landing-page/dashboard.png',
                                'alt' => 'WhatsStore Dashboard Overview',
                                'title' => 'Dashboard Overview',
                                'description' => 'Get a complete overview of all your stores, revenue analytics, and recent orders in one unified dashboard.',
                            ],
                            [
                                'src' => '/storage/placeholder/landing-page/stores.png',
                                'alt' => 'Store Builder Interface',
                                'title' => 'Store Builder & Themes',
                                'description' => 'Intuitive store customization with multiple responsive themes and branding options.',
                            ],
                            [
                                'src' => '/storage/placeholder/landing-page/products.png',
                                'alt' => 'Product Catalog Management',
                                'title' => 'Product Management',
                                'description' => 'Easily add, organize, and manage products, variations, categories, and inventory.',
                            ],
                            [
                                'src' => '/storage/placeholder/landing-page/orders.png',
                                'alt' => 'WhatsApp Order Management',
                                'title' => 'Order Management',
                                'description' => 'Process and track customer orders received through WhatsApp and direct online checkout.',
                            ],
                            [
                                'src' => '/storage/placeholder/landing-page/analytics.png',
                                'alt' => 'Analytics & Reports',
                                'title' => 'Analytics & Reports',
                                'description' => 'In-depth insights into sales trends, best-selling items, and customer conversion rates.',
                            ],
                            [
                                'src' => '/storage/placeholder/landing-page/themes.png',
                                'alt' => 'Responsive Store Themes',
                                'title' => 'Theme Customizer',
                                'description' => 'Tailor store themes for gadgets, fashion, groceries, and dining with seamless mobile design.',
                            ],
                        ],
                    ],
                    [
                        'key' => 'themes',
                        'badge_text' => 'Storefront Designs',
                        'title' => 'Choose Your Perfect Store Theme',
                        'subtitle' => 'Select from our collection of professionally designed themes, each crafted for specific business categories to maximize your success.',
                        'selected_themes' => [
                            'fashion',
                            'home-decor',
                            'bakery',
                            'supermarket',
                            'car-accessories',
                            'toy',
                        ],
                        'cta_title' => 'Ready to Launch Your Store Empire?',
                        'cta_description' => 'Pick your favorite theme and start building your first store in minutes. Switch themes anytime as your business grows and evolves.',
                        'primary_button_text' => 'Start Building Now',
                        'secondary_button_text' => 'Explore Features',
                    ],
                    [
                        'key' => 'how_it_works',
                        'badge_text' => 'How WhatsStore Works',
                        'title' => 'Launch Your Store In Few Steps',
                        'subtitle' => 'Create your store with PWA settings, add products, enable payments, and go live in one click.',
                    ],
                    [
                        'key' => 'customer_journey',
                        'badge_text' => 'Customer Journey',
                        'title' => 'Effortless Store Checkout',
                        'subtitle' => 'Browse products, sign in, and pay seamlessly via Stripe, PayPal, or WhatsApp.',
                        'store_name' => 'Urban Gadgets',
                        'store_url' => '',
                    ],
                    [
                        'key' => 'why_choose_us',
                        'title' => 'Why Choose WhatsStore?',
                        'subtitle' => 'Smart, simple, and powerful multi-store e-commerce solutions for every entrepreneur.',
                        'cta_title' => 'Ready to Build Your Store Empire?',
                        'cta_subtitle' => 'Join thousands of successful merchants selling online and on WhatsApp today.',
                        'stats_title' => 'Trusted by E-commerce Entrepreneurs',
                        'stats_subtitle' => 'Join thousands of growing merchants scaling their online stores effortlessly.',
                        'reasons' => [
                            [
                                'title' => 'All-in-One Multi-Store Solution',
                                'description' => 'Manage unlimited stores, catalogs, inventory, and customers from a single powerful dashboard.',
                                'icon' => 'layers',
                            ],
                            [
                                'title' => 'Instant WhatsApp Checkout',
                                'description' => 'Turn WhatsApp into a high-converting sales channel with automatic cart and order messaging.',
                                'icon' => 'zap',
                            ],
                            [
                                'title' => 'Data-Driven Growth Insights',
                                'description' => 'Make informed business decisions with real-time revenue, visitor, and order analytics.',
                                'icon' => 'bar-chart',
                            ],
                            [
                                'title' => 'Secure & Enterprise-Grade',
                                'description' => 'Keep transactions and customer data safe with SSL encryption, 99.9% uptime, and daily backups.',
                                'icon' => 'shield',
                            ],
                        ],
                        'stats' => [
                            ['value' => '15K+', 'label' => 'Active Stores Managed', 'color' => '#10b77f'],
                            ['value' => '50+', 'label' => 'Countries Worldwide', 'color' => '#12bbca'],
                            ['value' => '99%', 'label' => 'Customer Satisfaction', 'color' => '#0ea434'],
                        ],
                    ],
                    [
                        'key' => 'about',
                        'title' => 'About WhatsStore',
                        'layout' => 'bento',
                        'description' => 'We are passionate about simplifying multi-store e-commerce for businesses of all sizes.',
                        'story_title' => 'Revolutionizing Multi-Store E-commerce & WhatsApp Selling',
                        'story_highlight' => 'Over 15,000 stores launched across 50+ countries.',
                        'story_content' => 'Founded by e-commerce pioneers and tech innovators, WhatsStore was created to eliminate the complexities of running multiple online shops. Today, thousands of merchants across 50+ countries trust WhatsStore to manage catalogs, accept global payments, and sell effortlessly on WhatsApp.',
                        'image' => '/images/about-whatsstore.svg',
                        'background_color' => '#f9fafb',
                        'image_position' => 'background',
                        'badge_text' => 'About Our Platform',
                        'image_title' => 'eCommerce Innovation',
                        'image_subtitle' => 'Building the future of social commerce',
                        'image_icon' => '🛍️',
                        'stats' => [
                            ['value' => '5+ Years', 'label' => 'eCommerce Experience', 'color' => '#10b77f'],
                            ['value' => '15K+', 'label' => 'Active Stores', 'color' => '#12bbca'],
                            ['value' => '120K+', 'label' => 'Orders Processed', 'color' => '#8b5cf6'],
                        ],
                        'values_title' => 'Our Core Values',
                        'values_subtitle' => 'The principles that guide our platform and empower your business every day',
                        'values' => [
                            [
                                'title' => 'Our Mission',
                                'description' => 'To empower entrepreneurs with smart, scalable, and user-friendly WhatsApp-integrated multi-store solutions.',
                                'icon' => 'target',
                                'color' => '#10b77f',
                            ],
                            [
                                'title' => 'Our Values',
                                'description' => 'Innovation, reliability, and merchant success are at the heart of everything we build.',
                                'icon' => 'heart',
                                'color' => '#3b82f6',
                            ],
                            [
                                'title' => 'Our Commitment',
                                'description' => 'Delivering secure, high-uptime multi-store management with world-class support.',
                                'icon' => 'award',
                                'color' => '#f59e0b',
                            ],
                            [
                                'title' => 'Our Vision',
                                'description' => 'A future where every entrepreneur effortlessly reaches global customers through automated social commerce.',
                                'icon' => 'lightbulb',
                                'color' => '#8b5cf6',
                            ],
                        ],
                    ],
                    [
                        'key' => 'team',
                        'title' => 'Meet Our Team',
                        'subtitle' => 'We\'re a dedicated team of e-commerce and technology experts.',
                        'cta_title' => 'Want to Join Our Team?',
                        'cta_description' => 'We\'re always looking for talented individuals to shape the future of multi-store e-commerce and WhatsApp commerce.',
                        'cta_button_text' => 'View Open Positions',
                        'show_cta' => true,
                        'cta_enabled' => true,
                        'cta_button_link' => '#contact',
                        'badge_text' => 'Our People',
                        'members' => [
                            [
                                'name' => 'Alex Rodriguez',
                                'role' => 'CEO & Founder',
                                'bio' => 'E-commerce visionary with 12+ years building scalable multi-tenant SaaS platforms.',
                                'image' => '',
                                'linkedin' => '#',
                                'twitter' => '#',
                                'email' => 'alex@whatsstore.com',
                            ],
                            [
                                'name' => 'Sarah Chen',
                                'role' => 'CTO & Co-Founder',
                                'bio' => 'Full-stack architect specializing in cloud infrastructure, store builders, and API integrations.',
                                'image' => '',
                                'linkedin' => '#',
                                'twitter' => '#',
                                'email' => 'sarah@whatsstore.com',
                            ],
                            [
                                'name' => 'Michael Thompson',
                                'role' => 'Head of Product',
                                'bio' => 'Product strategist with deep expertise in conversion optimization and merchant UX.',
                                'image' => '',
                                'linkedin' => '#',
                                'twitter' => '#',
                                'email' => 'michael@whatsstore.com',
                            ],
                            [
                                'name' => 'Emily Davis',
                                'role' => 'VP of Engineering',
                                'bio' => 'Engineering leader passionate about real-time sync, high availability, and store performance.',
                                'image' => '',
                                'linkedin' => '#',
                                'twitter' => '#',
                                'email' => 'emily@whatsstore.com',
                            ],
                        ],
                    ],
                    [
                        'key' => 'testimonials',
                        'title' => 'Why Businesses Trust Us? Hear It From Them!',
                        'subtitle' => 'Hear how merchants across industries are transforming their business with WhatsStore.',
                        'rating_score' => '4.9/5',
                        'reviews_count' => '500+ Verified Reviews',
                        'trust_title' => 'Trusted by E-commerce Merchants Worldwide',
                        'trust_description' => 'Customer experiences that speak for themselves',
                        'trust_stats' => [
                            ['value' => '15K+', 'label' => 'Stores Powered', 'color' => 'green'],
                        ],
                        'testimonials' => [
                            [
                                'name' => 'Maria Rodriguez',
                                'role' => 'Fashion Store Owner',
                                'company' => 'Bella Boutique',
                                'content' => 'WhatsStore transformed my business! I now manage 4 fashion stores effortlessly from one dashboard. Sales increased 300% in 6 months thanks to direct WhatsApp ordering.',
                                'rating' => 5,
                            ],
                            [
                                'name' => 'James Chen',
                                'role' => 'Electronics Retailer',
                                'company' => 'TechHub Pro',
                                'content' => 'The multi-store analytics and inventory syncing are incredible. I can track performance across all 7 of my electronics stores in real-time. A true game changer!',
                                'rating' => 5,
                            ],
                            [
                                'name' => 'Sophie Williams',
                                'role' => 'Home Decor Entrepreneur',
                                'company' => 'Cozy Living Co',
                                'content' => 'Started with 1 store, now running 5 successful home decor shops. The theme options and customer management made scaling so simple and profitable.',
                                'rating' => 5,
                            ],
                            [
                                'name' => 'David Martinez',
                                'role' => 'Bakery & Cafe Owner',
                                'company' => 'Artisan Bakes',
                                'content' => 'The WhatsApp catalog feature allows our local customers to browse fresh daily bakes and place orders instantly. It feels personal, fast, and delightful.',
                                'rating' => 5,
                            ],
                            [
                                'name' => 'Lisa Anderson',
                                'role' => 'Supermarket Merchant',
                                'company' => 'GreenGrocer Direct',
                                'content' => 'Handling thousands of SKUs across multiple locations was painful before WhatsStore. Now automated stock alerts and quick checkout keep our stores running smoothly.',
                                'rating' => 5,
                            ],
                            [
                                'name' => 'Robert Miller',
                                'role' => 'Car Accessories Brand',
                                'company' => 'AutoGear Supply',
                                'content' => 'Integrating 30+ payment gateways and multi-currency support let us expand into regional markets within weeks. The platform is rock-solid and secure.',
                                'rating' => 5,
                            ],
                        ],
                    ],
                    [
                        'key' => 'plans',
                        'title' => 'Choose Your WhatsStore Plan',
                        'subtitle' => 'Start with our free plan and upgrade as your store network grows.',
                        'faq_text' => 'Have questions about our plans? Reach out to our sales team for guidance.',
                    ],
                    [
                        'key' => 'faq',
                        'title' => 'Frequently Asked Questions',
                        'subtitle' => 'Got questions? We\'ve got answers.',
                        'cta_text' => 'Still have questions?',
                        'button_text' => 'Contact Support',
                        'faqs' => [
                            [
                                'question' => 'How does WhatsStore multi-store management work?',
                                'answer' => 'WhatsStore allows you to create and manage multiple online stores from a single unified dashboard. Each store can have its own theme, domain, product catalog, and payment settings while sharing centralized analytics and customer data.',
                            ],
                            [
                                'question' => 'How does WhatsApp integration and ordering work?',
                                'answer' => 'Customers can browse your product catalog, select items, and checkout directly into WhatsApp with an automated cart summary. You can then confirm orders, communicate with customers, and share tracking updates seamlessly.',
                            ],
                            [
                                'question' => 'Can I use different themes for each store?',
                                'answer' => 'Yes! WhatsStore includes 7+ professionally designed themes for fashion, gadgets, bakery, supermarket, car accessories, and home decor. You can customize branding, colors, and layouts for each store individually.',
                            ],
                            [
                                'question' => 'What payment gateways are supported?',
                                'answer' => 'WhatsStore supports 30+ major payment gateways including Stripe, PayPal, Razorpay, Cashfree, Mercado Pago, Paystack, bank transfers, and Cash on Delivery (COD).',
                            ],
                            [
                                'question' => 'Can I manage inventory across multiple stores?',
                                'answer' => 'Yes. Our centralized inventory system tracks stock levels in real time, manages product variants, and sends automatic low-stock notifications to prevent overselling.',
                            ],
                            [
                                'question' => 'Is my store and customer data secure?',
                                'answer' => 'Absolutely. WhatsStore uses enterprise-grade SSL encryption, secure credential vaults, automated backups, and 99.9% uptime architecture to keep your data protected.',
                            ],
                            [
                                'question' => 'What plans are available and can I upgrade anytime?',
                                'answer' => 'We offer flexible monthly and yearly subscription plans tailored to beginners and large retail enterprises. You can upgrade, downgrade, or change plans at any time from your superadmin dashboard.',
                            ],
                        ],
                    ],
                    [
                        'key' => 'newsletter',
                        'title' => 'Stay Updated with WhatsStore',
                        'subtitle' => 'Get the latest e-commerce insights, WhatsApp sales strategies, and feature announcements.',
                        'privacy_text' => 'No spam, unsubscribe at any time.',
                        'benefits' => [
                            [
                                'icon' => '📧',
                                'title' => 'Weekly Tips',
                                'description' => 'Actionable strategies to boost conversions and scale multiple stores.',
                            ],
                            [
                                'icon' => '🚀',
                                'title' => 'Feature Updates',
                                'description' => 'First access to new integrations, themes, and dashboard tools.',
                            ],
                            [
                                'icon' => '📊',
                                'title' => 'Growth Trends',
                                'description' => 'Receive analytics insights and industry benchmarks directly to your inbox.',
                            ],
                        ],
                    ],
                    [
                        'key' => 'contact',
                        'title' => 'Get in Touch',
                        'subtitle' => 'Have questions about WhatsStore? We\'d love to hear from you.',
                        'layout' => 'split',
                        'form_title' => 'Send us a Message',
                        'info_title' => 'Contact Information',
                        'background_color' => '#f9fafb',
                        'info_description' => 'We\'re here to help and answer any questions you might have about launching or scaling your online stores.',
                        'email' => 'support@whatsstore.com',
                        'phone' => '+1 (555) 123-4567',
                        'address' => 'San Francisco, CA',
                        'faqs' => [],
                    ],
                    [
                        'key' => 'footer',
                        'description' => 'Empowering entrepreneurs to create, manage, and scale multiple WhatsApp-powered online stores.',
                        'newsletter_title' => 'Stay Updated',
                        'newsletter_subtitle' => 'Join our newsletter for e-commerce tips and product updates',
                        'links' => [
                            'product' => [
                                ['name' => 'Features', 'href' => $appUrl . '/#features'],
                                ['name' => 'Pricing', 'href' => $appUrl . '/#pricing'],
                                ['name' => 'Store Themes', 'href' => $appUrl . '/#themes'],
                            ],
                            'company' => [
                                ['name' => 'About Us', 'href' => $appUrl . '/#about'],
                                ['name' => 'Contact', 'href' => $appUrl . '/#contact'],
                            ],
                            'support' => [
                                ['name' => 'Help Center', 'href' => $appUrl . '/#contact'],
                                ['name' => 'FAQ', 'href' => $appUrl . '/#faq'],
                                ['name' => 'Refund Policy', 'href' => $appUrl . '/page/refund-policy'],
                            ],
                            'legal' => [
                                ['name' => 'Terms of Service', 'href' => $appUrl . '/page/terms-of-service'],
                                ['name' => 'Privacy Policy', 'href' => $appUrl . '/page/privacy-policy'],
                            ],
                        ],
                        'social_links' => [
                            ['name' => 'Facebook', 'icon' => 'Facebook', 'href' => '#'],
                            ['name' => 'Twitter', 'icon' => 'Twitter', 'href' => '#'],
                            ['name' => 'LinkedIn', 'icon' => 'Linkedin', 'href' => '#'],
                        ],
                        'section_titles' => [
                            'product' => 'Product',
                            'company' => 'Company',
                            'support' => 'Support',
                            'legal' => 'Legal',
                        ],
                    ],
                ],
                'theme' => [
                    'bg_type' => 'gradient',
                    'bg_shape' => 'strips',
                    'gradient_direction' => 'diagonal',
                    'primary_color' => '#10b77f',
                    'secondary_color' => '#12bbca',
                    'accent_color' => '#0ea434',
                    'logo_light' => null,
                    'logo_dark' => null,
                    'favicon' => null,
                ],
                'seo' => [
                    'meta_title' => 'WhatsStore SaaS - Multi-Store WhatsApp E-commerce Platform',
                    'meta_keywords' => 'whatsstore, multi-store, ecommerce, whatsapp store, online store builder, saas ecommerce',
                    'meta_description' => 'Build and manage multiple online stores with WhatsStore SaaS. Professional themes, WhatsApp ordering, and 30+ payment gateways.',
                ],
                'custom_css' => '',
                'custom_js' => '',
                'section_order' => [
                    'header',
                    'hero',
                    'features',
                    'screenshots',
                    'themes',
                    'how_it_works',
                    'customer_journey',
                    'why_choose_us',
                    'about',
                    'team',
                    'testimonials',
                    'plans',
                    'faq',
                    'newsletter',
                    'contact',
                    'footer',
                ],
                'section_visibility' => [
                    'header' => true,
                    'hero' => true,
                    'features' => true,
                    'screenshots' => true,
                    'themes' => true,
                    'how_it_works' => true,
                    'customer_journey' => true,
                    'why_choose_us' => true,
                    'about' => true,
                    'team' => true,
                    'testimonials' => true,
                    'plans' => true,
                    'faq' => true,
                    'newsletter' => true,
                    'contact' => true,
                    'footer' => true,
                ],
            ];

            $settings = self::create([
                'company_name' => 'WhatsStore SaaS',
                'contact_email' => 'support@whatsstore.com',
                'contact_phone' => '+1 (555) 123-4567',
                'contact_address' => 'San Francisco, CA',
                'config_sections' => $defaultConfig,
            ]);
        }

        return $settings;
    }
}
