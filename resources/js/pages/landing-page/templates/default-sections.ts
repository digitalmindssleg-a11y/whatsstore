export const defaultLandingPageSections = {
  sections: [
    {
      key: 'header',
      variant: 'floating',
      sticky: true,
      transparent: true,
      blur_effect: false,
      background_color: '#ffffff',
      text_color: '#1f2937',
      button_style: 'gradient',
      cta_text: 'Get Started',
      login_text: 'Login',
      show_login: true,
      navigation: [
        {
          text: 'About Us',
          type: 'link',
          url: '#about',
          open_in_new_tab: false,
          page_id: 'about-us'
        },
        {
          text: 'Privacy Policy',
          type: 'page',
          url: 'privacy-policy',
          open_in_new_tab: false,
          page_id: 'privacy-policy'
        },
        {
          text: 'Terms of Service',
          type: 'page',
          url: 'terms-of-service',
          open_in_new_tab: false,
          page_id: 'terms-of-service'
        },
        {
          text: 'Refund Policy',
          type: 'page',
          url: 'refund-policy',
          open_in_new_tab: false,
          page_id: 'refund-policy'
        },
        {
          text: 'FAQ',
          type: 'link',
          url: '#faq',
          open_in_new_tab: false,
          page_id: 'faq'
        },
        {
          text: 'Contact Us',
          type: 'link',
          url: '#contact',
          open_in_new_tab: false,
          page_id: 'contact-us'
        },
        {
          text: 'Features',
          type: 'link',
          url: '#features',
          open_in_new_tab: false,
          page_id: 'features'
        },
        {
          text: 'Themes',
          type: 'link',
          url: '#themes',
          open_in_new_tab: false,
          page_id: 'themes'
        },
        {
          text: 'How It Works',
          type: 'link',
          url: '#how_it_works',
          open_in_new_tab: false,
          page_id: 'how-it-works'
        },
        {
          text: 'Pricing',
          type: 'link',
          url: '#pricing',
          open_in_new_tab: false,
          page_id: 'pricing'
        }
      ]
    },
    {
      key: 'hero',
      title: 'Launch Your Online Store in Minutes',
      subtitle: 'Create and manage multiple online stores with our powerful e-commerce platform and sell effortlessly on WhatsApp.',
      announcement_text: '🚀 New: WhatsApp Multi-Store Live Orders & Catalog Launched!',
      primary_button_text: 'Start Free Trial',
      primary_button_link: '',
      secondary_button_text: 'Login',
      secondary_button_link: '',
      image: '',
      show_preview_tabs: true,
      overlay: false,
      button_style: 'gradient',
      layout: 'centered',
      height: 600,
      preview_tabs: [
        {
          title: 'Store Dashboard',
          image: '/storage/placeholder/landing-page/dashboard.png',
          link: '/dashboard'
        },
        {
          title: 'Store Builder',
          image: '/storage/placeholder/landing-page/stores.png',
          link: '/stores'
        },
        {
          title: 'Product Catalog',
          image: '/storage/placeholder/landing-page/products.png',
          link: '/products'
        },
        {
          title: 'Order Management',
          image: '/storage/placeholder/landing-page/orders.png',
          link: '/orders'
        }
      ],
      stats: [
        { value: '15K+', label: 'Active Stores' },
        { value: '50+', label: 'Countries' },
        { value: '99%', label: 'Satisfaction' }
      ]
    },
    {
      key: 'features',
      title: 'Empowering Businesses with Smart WhatsApp E-commerce',
      description: 'All-in-one multi-store platform to manage products, orders, inventory, and WhatsApp sales with ease.',
      background_color: '#ffffff',
      layout: 'ecosystem',
      columns: 3,
      image: '',
      show_icons: true,
      features_list: [
        {
          title: 'Multi-Store Management',
          description: 'Create and manage unlimited online stores from one centralized dashboard with ease.',
          icon: 'store'
        },
        {
          title: 'WhatsApp Ordering',
          description: 'Direct WhatsApp ordering with automated order confirmations and customer chat.',
          icon: 'message-circle'
        },
        {
          title: '7+ Professional Themes',
          description: 'Choose from beautifully designed themes for fashion, electronics, bakery, and more.',
          icon: 'palette'
        },
        {
          title: '30+ Payment Gateways',
          description: 'Accept payments globally with Stripe, PayPal, Razorpay, Cashfree, and more.',
          icon: 'credit-card'
        },
        {
          title: 'Inventory Management',
          description: 'Track stock levels, manage variants, and automate stock alerts across stores.',
          icon: 'package'
        },
        {
          title: 'Advanced Analytics',
          description: 'Real-time analytics for revenue, orders, customer behavior, and store growth.',
          icon: 'bar-chart-2'
        }
      ]
    },
    {
      key: 'screenshots',
      title: 'See WhatsStore in Action',
      subtitle: 'Discover how our modern multi-store platform helps you manage online stores, products, orders, and WhatsApp sales — all in one place.',
      layout: 'scroll',
      screenshots_list: [
        {
          src: '/storage/placeholder/landing-page/dashboard.png',
          alt: 'WhatsStore Dashboard Overview',
          title: 'Dashboard Overview',
          description: 'Get a complete overview of all your stores, revenue analytics, and recent orders in one unified dashboard.'
        },
        {
          src: '/storage/placeholder/landing-page/stores.png',
          alt: 'Store Builder Interface',
          title: 'Store Builder & Themes',
          description: 'Intuitive store customization with multiple responsive themes and branding options.'
        },
        {
          src: '/storage/placeholder/landing-page/products.png',
          alt: 'Product Catalog Management',
          title: 'Product Management',
          description: 'Easily add, organize, and manage products, variations, categories, and inventory.'
        },
        {
          src: '/storage/placeholder/landing-page/orders.png',
          alt: 'WhatsApp Order Management',
          title: 'Order Management',
          description: 'Process and track customer orders received through WhatsApp and direct online checkout.'
        },
        {
          src: '/storage/placeholder/landing-page/analytics.png',
          alt: 'Analytics & Reports',
          title: 'Analytics & Reports',
          description: 'In-depth insights into sales trends, best-selling items, and customer conversion rates.'
        },
        {
          src: '/storage/placeholder/landing-page/themes.png',
          alt: 'Responsive Store Themes',
          title: 'Theme Customizer',
          description: 'Tailor store themes for gadgets, fashion, groceries, and dining with seamless mobile design.'
        }
      ]
    },
    {
      key: 'themes',
      badge_text: 'Storefront Designs',
      title: 'Choose Your Store Theme',
      subtitle: 'Select from our professionally designed, mobile-first themes tailored for instant WhatsApp commerce across every industry.',
      selected_themes: ['gadgets', 'fashion', 'bakery', 'home-decor', 'supermarket', 'car-accessories', 'toy'],
      cta_title: 'Ready to Launch Your Store?',
      cta_description: 'Choose your favorite theme and start selling on WhatsApp today. You can always change themes or customize colors later.',
      primary_button_text: 'Get Started Free',
      secondary_button_text: 'Explore Features'
    },
    {
      key: 'how_it_works',
      badge_text: 'How WhatsStore Works',
      title: 'Launch Your Store In Few Steps',
      subtitle: 'Create your store with PWA settings, add products, enable payments, and go live in one click.'
    },
    {
      key: 'customer_journey',
      badge_text: 'Customer Journey',
      title: 'Effortless Store Checkout',
      subtitle: 'Browse products, sign in, and pay seamlessly via Stripe, PayPal, or WhatsApp.',
      store_name: 'Urban Gadgets',
      store_url: ''
    },
    {
      key: 'why_choose_us',
      title: 'Why Choose WhatsStore?',
      subtitle: 'We are not just another digital store builder. We deliver an end-to-end commerce system built specifically for conversational sales.',
      reasons: [
        {
          title: 'Multi-Store Architecture',
          description: 'Manage unlimited brands, stores, and regional branches from a single unified superadmin account.',
          icon: 'store'
        },
        {
          title: 'Zero Transaction Fees',
          description: 'Keep 100% of your hard-earned profits with clean, transparent SaaS pricing without hidden fees.',
          icon: 'dollar-sign'
        },
        {
          title: 'WhatsApp Native Checkout',
          description: 'Convert more mobile shoppers with instant, prefilled WhatsApp checkout cart messages.',
          icon: 'smartphone'
        },
        {
          title: 'Enterprise Security & Speed',
          description: 'High-speed cloud delivery, encrypted checkout, and robust role-based access control.',
          icon: 'shield-check'
        }
      ],
      stats: [
        { value: '10K+', label: 'Active Users', color: '#10b77f' },
        { value: '50+', label: 'Countries', color: '#3b82f6' },
        { value: '99%', label: 'Customer Satisfaction', color: '#8b5cf6' },
        { value: '24/7', label: 'Dedicated Support', color: '#f59e0b' }
      ],
      stats_title: 'Trusted by Merchants Globally',
      stats_subtitle: 'Powering thousands of successful WhatsApp stores worldwide.',
      cta_title: 'Ready to Transform Your Sales?',
      cta_subtitle: 'Join thousands of successful merchants growing their businesses with WhatsStore today.',
      cta_button_text: 'Start Free Trial',
      cta_button_link: ''
    },
    {
      key: 'about',
      badge_text: 'About Our Platform',
      title: 'About WhatsStore',
      description: 'We are passionate about simplifying multi-store e-commerce for businesses of all sizes.',
      story_title: 'Revolutionizing Multi-Store E-commerce & WhatsApp Selling',
      story_highlight: 'Over 15,000 stores launched across 50+ countries.',
      story_content: 'Founded by e-commerce pioneers and tech innovators, WhatsStore was created to eliminate the complexities of running multiple online shops. Today, thousands of merchants across 50+ countries trust WhatsStore to manage catalogs, accept global payments, and sell effortlessly on WhatsApp.',
      layout: 'bento',
      image: '/images/about-whatsstore.svg',
      image_position: 'background',
      background_color: '#f9fafb',
      image_title: 'eCommerce Innovation',
      image_subtitle: 'Building the future of social commerce',
      image_icon: '🛍️',
      stats: [
        { value: '5+ Years', label: 'eCommerce Experience', color: '#10b77f' },
        { value: '15K+', label: 'Active Stores', color: '#12bbca' },
        { value: '120K+', label: 'Orders Processed', color: '#8b5cf6' }
      ],
      values_title: 'Our Core Values',
      values_subtitle: 'The principles that guide our platform and empower your business every day',
      values: [
        {
          title: 'Our Mission',
          description: 'To empower entrepreneurs with smart, scalable, and user-friendly WhatsApp-integrated multi-store solutions.',
          icon: 'target',
          color: '#10b77f'
        },
        {
          title: 'Our Values',
          description: 'Innovation, reliability, and merchant success are at the heart of everything we build.',
          icon: 'heart',
          color: '#3b82f6'
        },
        {
          title: 'Our Commitment',
          description: 'Delivering secure, high-uptime multi-store management with world-class support.',
          icon: 'award',
          color: '#f59e0b'
        },
        {
          title: 'Our Vision',
          description: 'A future where every entrepreneur effortlessly reaches global customers through automated social commerce.',
          icon: 'lightbulb',
          color: '#8b5cf6'
        }
      ]
    },
    {
      key: 'team',
      badge_text: 'Our Team',
      title: 'Meet the Minds Behind WhatsStore',
      subtitle: 'We are a dedicated group of designers, engineers, and e-commerce strategists building the future of messaging commerce.',
      members: [
        {
          name: 'David Reynolds',
          role: 'Founder & CEO',
          bio: '10+ years in scalable e-commerce infrastructure and merchant tools.',
          avatar: '',
          linkedin: 'https://linkedin.com',
          twitter: 'https://twitter.com',
          email: 'david@whatsstore.com',
          github: 'https://github.com'
        },
        {
          name: 'Sarah Chen',
          role: 'Head of Product Design',
          bio: 'Passionate about mobile-first UI/UX and conversational checkout workflows.',
          avatar: '',
          linkedin: 'https://linkedin.com',
          twitter: 'https://twitter.com',
          email: 'sarah@whatsstore.com',
          github: 'https://github.com'
        },
        {
          name: 'Michael Patel',
          role: 'Lead Architect',
          bio: 'Specialist in high-concurrency cloud architecture and multi-tenant SaaS systems.',
          avatar: '',
          linkedin: 'https://linkedin.com',
          twitter: 'https://twitter.com',
          email: 'michael@whatsstore.com',
          github: 'https://github.com'
        },
        {
          name: 'Elena Rostova',
          role: 'Customer Success Lead',
          bio: 'Dedicated to helping merchants onboard, launch, and scale their stores effortlessly.',
          avatar: '',
          linkedin: 'https://linkedin.com',
          twitter: 'https://twitter.com',
          email: 'elena@whatsstore.com',
          github: 'https://github.com'
        }
      ],
      show_cta: true,
      cta_title: 'Want to Join Our Team?',
      cta_description: "We're always looking for talented individuals to shape the future of multi-store e-commerce and WhatsApp commerce.",
      cta_button_text: 'View Open Positions',
      cta_button_link: '#contact'
    },
    {
      key: 'testimonials',
      title: 'What Store Owners Say',
      subtitle: 'Read authentic feedback from entrepreneurs who transformed their business using WhatsStore.',
      layout: 'featured',
      trust_title: 'Trusted by Merchants Worldwide',
      trust_description: 'Rated 4.9/5 by over 1,200 store owners across fashion, electronics, bakery, and retail.',
      rating_score: '4.9/5',
      reviews_count: '1,200+',
      show_trust_stats: true,
      trust_stats: [
        { value: '4.9/5', label: 'Average Customer Rating', color: 'orange' },
        { value: '99.4%', label: 'Positive Feedback', color: 'green' },
        { value: '10K+', label: 'Stores Active', color: 'blue' }
      ],
      default_testimonials: [
        {
          name: 'Alex Thompson',
          role: 'Store Owner',
          company: 'Fashion Hub',
          content: 'WhatsStore revolutionized how I sell on WhatsApp! The multi-store dashboard and automated cart messages saved us dozens of hours weekly.',
          rating: 5,
          avatar: ''
        },
        {
          name: 'Maria Garcia',
          role: 'E-commerce Manager',
          company: 'Electronics Plus',
          content: 'The 7+ professional themes and built-in payment gateways let us launch 3 stores in under an hour. Sales increased by 40% in month one!',
          rating: 5,
          avatar: ''
        },
        {
          name: 'James Wilson',
          role: 'Founder',
          company: 'Sweet Delights Bakery',
          content: 'Our bakery customers love ordering cakes directly into WhatsApp with the product variations. Clean, beautiful, and super easy to manage.',
          rating: 5,
          avatar: ''
        }
      ]
    },
    {
      key: 'plans',
      title: 'Choose the Right Plan for Your Business',
      subtitle: 'Transparent pricing with everything included. Upgrade or downgrade anytime.',
      faq_text: 'Have questions about enterprise features or custom domains? Reach out to our team.'
    },
    {
      key: 'faq',
      badge_text: 'Common Questions',
      title: 'Frequently Asked Questions',
      subtitle: 'Everything you need to know about setting up, managing, and scaling your WhatsApp store.',
      cta_text: 'Still have questions?',
      button_text: 'Contact Our Support',
      default_faqs: [
        {
          question: 'How does WhatsStore work?',
          answer: 'WhatsStore allows you to create customizable online storefronts with rich product catalogs. Customers browse your products, add items to their cart, and checkout directly into WhatsApp or pay via online payment gateways.',
          category: 'General'
        },
        {
          question: 'Can I connect my own custom domain?',
          answer: 'Yes! Depending on your plan, you can connect your own custom domain (e.g., yourstore.com) or use a customizable subdomain with free SSL included.',
          category: 'Domain & Setup'
        },
        {
          question: 'Which payment gateways are supported?',
          answer: 'WhatsStore supports 30+ popular payment gateways including Stripe, PayPal, Razorpay, Cashfree, Paystack, Flutterwave, and Bank Transfer, plus Cash on Delivery.',
          category: 'Payments'
        },
        {
          question: 'Can I manage multiple stores from one account?',
          answer: 'Absolutely! Our multi-store architecture lets you launch and oversee multiple stores from a single unified superadmin dashboard.',
          category: 'Features'
        },
        {
          question: 'Do I need coding or technical skills?',
          answer: 'Not at all. You can select pre-built themes, add your products, upload your logo, and launch your storefront in minutes without writing a single line of code.',
          category: 'General'
        }
      ]
    },
    {
      key: 'newsletter',
      title: 'Stay Ahead in E-Commerce',
      subtitle: 'Subscribe to our newsletter for exclusive storefront design tips, growth strategies, and feature updates.',
      privacy_text: 'We respect your privacy. No spam, unsubscribe anytime.',
      benefits: [
        {
          icon: '📧',
          title: 'Weekly E-commerce Tips',
          description: 'Actionable tactics to increase conversions and average order value.'
        },
        {
          icon: '💡',
          title: 'Theme & Feature Releases',
          description: 'Be the first to know when new store themes and tools arrive.'
        },
        {
          icon: '📊',
          title: 'Industry Insights & Benchmarks',
          description: 'Proven data to optimize your conversational commerce strategy.'
        }
      ]
    },
    {
      key: 'contact',
      title: 'Get in Touch with Our Team',
      subtitle: 'Have a question about our platform or want help choosing the right plan? We are here to help.',
      form_title: 'Send us a Message',
      info_title: 'Direct Contact Details',
      info_description: 'Reach out to our sales and technical support teams. We typically respond within 24 hours.'
    },
    {
      key: 'footer',
      description: 'Empowering ambitious entrepreneurs worldwide with cutting-edge multi-store eCommerce and conversational WhatsApp selling.',
      newsletter_title: 'Stay Connected',
      newsletter_subtitle: 'Join 15,000+ merchants receiving our weekly growth insights.',
      links: {
        product: [
          { name: 'Features', href: '#features' },
          { name: 'Themes', href: '#themes' },
          { name: 'Screenshots', href: '#screenshots' },
          { name: 'Pricing Plans', href: '#plans' }
        ],
        company: [
          { name: 'About Us', href: '#about' },
          { name: 'Our Team', href: '#team' },
          { name: 'Why Choose Us', href: '#why_choose_us' },
          { name: 'Contact Us', href: '#contact' }
        ],
        support: [
          { name: 'FAQ', href: '#faq' },
          { name: 'Help Center', href: '#contact' },
          { name: 'Terms of Service', href: '#contact' },
          { name: 'Privacy Policy', href: '#contact' }
        ],
        legal: [
          { name: 'Privacy Policy', href: '#contact' },
          { name: 'Terms of Service', href: '#contact' },
          { name: 'Refund Policy', href: '#contact' },
          { name: 'Cookie Policy', href: '#contact' }
        ]
      },
      social_links: [
        { name: 'Facebook', icon: 'Facebook', href: '#' },
        { name: 'Twitter', icon: 'Twitter', href: '#' },
        { name: 'LinkedIn', icon: 'Linkedin', href: '#' },
        { name: 'Instagram', icon: 'Instagram', href: '#' }
      ],
      section_titles: {
        product: 'Product',
        company: 'Company',
        support: 'Support',
        legal: 'Legal'
      }
    }
  ],
  theme: {
    bg_type: 'gradient',
    bg_shape: 'strips',
    gradient_direction: 'diagonal',
    primary_color: '#10b77f',
    secondary_color: '#12bbca',
    accent_color: '#0ea434',
    logo_light: '',
    logo_dark: '',
    favicon: ''
  },
  custom_css: '',
  custom_js: '',
  section_order: [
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
    'footer'
  ],
  section_visibility: {
    header: true,
    hero: true,
    features: true,
    screenshots: true,
    themes: true,
    how_it_works: true,
    customer_journey: true,
    why_choose_us: true,
    about: true,
    team: true,
    testimonials: true,
    plans: true,
    faq: true,
    newsletter: true,
    contact: true,
    footer: true
  }
};
