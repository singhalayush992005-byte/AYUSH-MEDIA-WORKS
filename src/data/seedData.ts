import type {
  AiKnowledgeDoc,
  BlogPost,
  CategoryItem,
  MediaItem,
  PortfolioItem,
  SeoSetting,
  ServiceDetailExtras,
  ServiceItem,
  SiteSettings,
  StoreProduct,
  TestimonialItem,
} from '../types/models';

export const BOOTSTRAP_ADMIN_EMAIL = 'singhalayush992005@gmail.com';

export const GENERATED_IMAGES = {
  heroStudio: '/src/assets/images/hero_agency_studio_1798698956963.jpg',
  aboutTeam: '/src/assets/images/about_team_strategy_1798698959154.jpg',
  portfolioEcommerce: '/src/assets/images/portfolio_ecommerce_growth_1798698959783.jpg',
  portfolioFintech: '/src/assets/images/portfolio_fintech_web_1798698960040.jpg',
  portfolioBrand: '/src/assets/images/portfolio_brand_identity_1798698960173.jpg',
  blogSeo: '/src/assets/images/blog_seo_strategy_1798698959932.jpg',
};

export const SITE_ROUTES = [
  { path: '/', label: 'Home', changefreq: 'weekly', priority: '1.0' },
  { path: '/about', label: 'About Us', changefreq: 'monthly', priority: '0.8' },
  { path: '/services', label: 'Our Services', changefreq: 'weekly', priority: '0.9' },
  { path: '/services/seo-services', label: 'SEO Services', changefreq: 'weekly', priority: '0.9' },
  { path: '/services/social-media-marketing', label: 'Social Media Marketing', changefreq: 'weekly', priority: '0.9' },
  { path: '/services/website-designing', label: 'Website Designing', changefreq: 'weekly', priority: '0.9' },
  { path: '/services/google-ads-ppc', label: 'Google Ads and PPC', changefreq: 'weekly', priority: '0.9' },
  { path: '/services/graphic-designing', label: 'Graphic Designing', changefreq: 'weekly', priority: '0.8' },
  { path: '/services/content-marketing', label: 'Content Marketing', changefreq: 'weekly', priority: '0.8' },
  { path: '/portfolio', label: 'Portfolio', changefreq: 'weekly', priority: '0.8' },
  { path: '/blog', label: 'Blog', changefreq: 'weekly', priority: '0.8' },
  { path: '/testimonials', label: 'Testimonials', changefreq: 'monthly', priority: '0.7' },
  { path: '/store', label: 'Digital Store', changefreq: 'weekly', priority: '0.9' },
  { path: '/contact', label: 'Contact Us', changefreq: 'monthly', priority: '0.9' },
  { path: '/privacy-policy', label: 'Privacy Policy', changefreq: 'yearly', priority: '0.3' },
  { path: '/terms-and-conditions', label: 'Terms and Conditions', changefreq: 'yearly', priority: '0.3' },
];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 'main',
  brandName: 'Ayush Media Works',
  domain: 'ayushmediaworks.com',
  contactEmail: 'hello@ayushmediaworks.com',
  contactPhone: '+91 98765 43210',
  address: 'New Delhi, India · Serving clients globally',
  heroHeadline: 'Performance marketing, built on clean data and sharp design.',
  heroSubheadline:
    'Ayush Media Works helps ambitious businesses grow qualified traffic, lower acquisition costs, and turn website visitors into lasting revenue.',
  statsClients: '140+',
  statsCampaigns: '480+',
  statsRetention: '93%',
  statsRoas: '4.6x',
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'seo-services',
    slug: 'seo-services',
    title: 'SEO Services',
    shortTitle: 'SEO',
    tagline: 'Technical precision and authoritative content that earn durable organic rankings.',
    description:
      'We audit crawl architecture, Core Web Vitals, internal linking, and search intent before publishing high-converting service pages and editorial hubs designed to capture bottom-of-funnel demand.',
    startingPrice: 'From $850 / month',
    timeline: '90-day initial roadmap',
    seoTitle: 'SEO Services — Technical & Organic Growth | Ayush Media Works',
    seoDescription:
      'Grow qualified organic traffic with technical SEO audits, on-page optimization, local SEO, and authority link building by Ayush Media Works.',
    orderIndex: 1,
    featured: true,
  },
  {
    id: 'social-media-marketing',
    slug: 'social-media-marketing',
    title: 'Social Media Marketing',
    shortTitle: 'Social Media',
    tagline: 'Channel-native content calendars and paid social funnels that build genuine demand.',
    description:
      'From Instagram and LinkedIn positioning to Meta acquisition campaigns, we pair crisp creative direction with weekly audience testing so every post contributes to brand recall and measurable inquiries.',
    startingPrice: 'From $750 / month',
    timeline: 'Monthly sprint cadence',
    seoTitle: 'Social Media Marketing Agency | Ayush Media Works',
    seoDescription:
      'Build audience trust and drive inquiries with organic social strategy, short-form creative, and Meta paid social campaigns by Ayush Media Works.',
    orderIndex: 2,
    featured: true,
  },
  {
    id: 'website-designing',
    slug: 'website-designing',
    title: 'Website Designing',
    shortTitle: 'Web Design',
    tagline: 'Fast, responsive, conversion-focused websites engineered for Core Web Vitals.',
    description:
      'We design and develop accessible, mobile-first business websites, SaaS marketing sites, and e-commerce storefronts with clean information hierarchy, structured schema, and effortless lead capture.',
    startingPrice: 'From $1,900 / project',
    timeline: '3–6 weeks delivery',
    seoTitle: 'Website Designing & Development | Ayush Media Works',
    seoDescription:
      'Custom, mobile-first, SEO-ready websites built for speed and conversions by the design and engineering team at Ayush Media Works.',
    orderIndex: 3,
    featured: true,
  },
  {
    id: 'google-ads-ppc',
    slug: 'google-ads-ppc',
    title: 'Google Ads and PPC',
    shortTitle: 'Google Ads',
    tagline: 'High-intent paid search and remarketing campaigns tuned for qualified pipeline.',
    description:
      'Stop paying for irrelevant clicks. We structure tight keyword themes, negative keyword lists, custom landing pages, and server-side conversion tracking to maximize return on ad spend.',
    startingPrice: 'From $800 / month + ad spend',
    timeline: 'Launch within 10 business days',
    seoTitle: 'Google Ads & PPC Management | Ayush Media Works',
    seoDescription:
      'Lower your cost per acquisition with intent-driven Google Search, Shopping, Display, and remarketing campaigns managed by Ayush Media Works.',
    orderIndex: 4,
    featured: true,
  },
  {
    id: 'graphic-designing',
    slug: 'graphic-designing',
    title: 'Graphic Designing',
    shortTitle: 'Graphic Design',
    tagline: 'Cohesive visual identities, ad creatives, and collateral built to stand out cleanly.',
    description:
      'We craft brand identity systems, pitch decks, social campaign templates, packaging graphics, and high-CTR display ads rooted in clear typography, grid discipline, and balanced color.',
    startingPrice: 'From $600 / package',
    timeline: '1–2 weeks turnaround',
    seoTitle: 'Graphic Designing & Brand Identity | Ayush Media Works',
    seoDescription:
      'Distinctive brand identity systems, marketing collateral, and performance ad creatives crafted by designers at Ayush Media Works.',
    orderIndex: 5,
    featured: false,
  },
  {
    id: 'content-marketing',
    slug: 'content-marketing',
    title: 'Content Marketing',
    shortTitle: 'Content',
    tagline: 'Research-backed editorial hubs, landing copy, and case studies that convert.',
    description:
      'We turn real customer questions into authoritative blog articles, comparison guides, email sequences, and sales enablement assets that rank organically and shorten sales cycles.',
    startingPrice: 'From $700 / month',
    timeline: 'Bi-weekly publishing cycle',
    seoTitle: 'Content Marketing & Editorial Strategy | Ayush Media Works',
    seoDescription:
      'Attract and educate buyers with SEO-informed editorial strategy, conversion copywriting, and case studies from Ayush Media Works.',
    orderIndex: 6,
    featured: false,
  },
];

export const SERVICE_EXTRAS: Record<string, ServiceDetailExtras> = {
  'seo-services': {
    deliverables: [
      'Full technical crawl, indexing, and Core Web Vitals remediation audit',
      'Keyword research mapped to commercial and informational search intent',
      'On-page meta titles, schema markup (JSON-LD), and internal link architecture',
      'Local SEO and Google Business Profile optimization',
      'White-hat digital PR outreach and monthly ranking reports',
    ],
    outcomes: [
      { label: 'Audit & Roadmap', value: 'Week 2', note: 'Prioritized technical & content backlog' },
      { label: 'Reporting Cadence', value: 'Monthly', note: 'Traffic, rankings, and qualified lead attribution' },
      { label: 'Contract Structure', value: 'Flexible', note: 'Transparent 90-day starting sprint' },
    ],
    process: [
      { step: '01. Technical Audit', detail: 'Benchmark crawl health, page speed, structured data, and competitor visibility.' },
      { step: '02. Search Architecture', detail: 'Organize service clusters, canonical paths, and internal linking maps.' },
      { step: '03. Content & Authority', detail: 'Publish intent-matched pages and earn relevant editorial mentions.' },
      { step: '04. Measure & Refine', detail: 'Track Search Console impressions, CTR, and conversions monthly.' },
    ],
    faqs: [
      {
        question: 'How long does SEO take to show measurable results?',
        answer: 'Technical fixes and indexing gains often appear within 4–6 weeks, while compounding organic lead growth typically builds over 3 to 6 months.',
      },
      {
        question: 'Do you optimize for Google Search Console and Core Web Vitals?',
        answer: 'Yes. Every SEO engagement integrates GA4 and Google Search Console monitoring alongside LCP, INP, and CLS remediation.',
      },
    ],
  },
  'social-media-marketing': {
    deliverables: [
      'Platform positioning across LinkedIn, Instagram, Facebook, and YouTube Shorts',
      'Monthly content calendar with copywriting and creative direction',
      'Paid social campaign setup, audience segmentation, and retargeting funnels',
      'Community management guidelines and inquiry escalation flow',
      'Engagement, reach, and attributed lead reporting',
    ],
    outcomes: [
      { label: 'Creative Sprint', value: 'Weekly', note: 'Iterative testing on hooks and formats' },
      { label: 'Channels Covered', value: '4 Core', note: 'LinkedIn, Instagram, Facebook, YouTube' },
      { label: 'Asset Delivery', value: '20–30 / mo', note: 'Tailored graphics, carousels, and short scripts' },
    ],
    process: [
      { step: '01. Audience Mapping', detail: 'Identify where your buyers spend time and what proof triggers action.' },
      { step: '02. Creative System', detail: 'Build visual templates and editorial pillars reflecting your brand.' },
      { step: '03. Distribution & Paid Boost', detail: 'Publish consistently and amplify winning creatives via Meta & LinkedIn Ads.' },
      { step: '04. Optimization', detail: 'Shift budget toward formats generating qualified messages and clicks.' },
    ],
    faqs: [
      {
        question: 'Do you manage both organic content and paid social ads?',
        answer: 'Yes. We align organic brand building with paid retargeting and lead-generation funnels so creative assets compound across both.',
      },
    ],
  },
  'website-designing': {
    deliverables: [
      'UX wireframes, sitemap architecture, and responsive design system',
      'Mobile-first React/Next.js or headless CMS engineering',
      'WCAG AA contrast, keyboard navigation, and accessible forms',
      'Built-in SEO metadata, XML sitemap, robots.txt, and JSON-LD schema',
      'GA4 conversion event setup and launch QA across breakpoints',
    ],
    outcomes: [
      { label: 'Delivery Window', value: '3–6 Wks', note: 'From discovery kickoff to live launch' },
      { label: 'Device Targets', value: '100%', note: 'Tested across desktop, tablet, and mobile' },
      { label: 'Speed Standard', value: 'CWV Ready', note: 'Lean bundle size and optimized imagery' },
    ],
    process: [
      { step: '01. Discovery & Wireframes', detail: 'Define conversion goals, page structure, and core user journeys.' },
      { step: '02. Visual Design', detail: 'Craft typography, palette, responsive layouts, and interactive components.' },
      { step: '03. Build & Integrations', detail: 'Connect CMS, lead forms, analytics, and automated notifications.' },
      { step: '04. QA & Launch', detail: 'Validate speed, accessibility, redirects, and search indexing readiness.' },
    ],
    faqs: [
      {
        question: 'Will I be able to edit blogs and pages myself after launch?',
        answer: 'Yes. Every site ships with a clean admin dashboard so your team can update services, blogs, SEO tags, and portfolio entries anytime.',
      },
    ],
  },
  'google-ads-ppc': {
    deliverables: [
      'Account audit, wasted-spend elimination, and tight campaign restructuring',
      'High-intent search, Shopping, Performance Max, and remarketing setup',
      'Negative keyword governance and ad-copy A/B testing',
      'Dedicated conversion landing page recommendations',
      'Server-verified GA4 and Google Ads conversion tracking',
    ],
    outcomes: [
      { label: 'Campaign Launch', value: '10 Days', note: 'Structured build, tracking, and QA' },
      { label: 'Review Rhythm', value: 'Weekly', note: 'Bid, query, and creative optimization' },
      { label: 'Tracking Accuracy', value: 'Full Funnel', note: 'Calls, forms, and qualified lead status' },
    ],
    process: [
      { step: '01. Search Demand Audit', detail: 'Analyze keyword CPCs, auction insights, and landing page fit.' },
      { step: '02. Campaign Build', detail: 'Segment campaigns by intent and align ad copy directly to page headlines.' },
      { step: '03. Conversion Tracking', detail: 'Verify every form, click-to-call, and booked discovery call event.' },
      { step: '04. Scale Winners', detail: 'Reallocate spend into high-converting terms and trim underperformers.' },
    ],
    faqs: [
      {
        question: 'Is ad spend included in the monthly management fee?',
        answer: 'No. Ad spend is paid directly by you to Google Ads for complete transparency; our management fee covers strategy, tracking, and ongoing optimization.',
      },
    ],
  },
  'graphic-designing': {
    deliverables: [
      'Primary logo marks, wordmarks, typography pairing, and color guidelines',
      'Paid social and display ad creative packs in multi-ratio sizes',
      'Executive pitch decks, brochures, and trade show collateral',
      'Social media template systems ready for rapid internal publishing',
      'Source files exported for print and digital web standards',
    ],
    outcomes: [
      { label: 'Turnaround', value: '1–2 Wks', note: 'Fast iterative review milestones' },
      { label: 'Revisions', value: '2–3 Rounds', note: 'Collaborative sign-off at every stage' },
      { label: 'File Ownership', value: '100% Client', note: 'Editable vector and web-ready exports' },
    ],
    process: [
      { step: '01. Brand Brief', detail: 'Clarify positioning, target audience, and visual references.' },
      { step: '02. Concept Direction', detail: 'Present cohesive visual directions grounded in real mockups.' },
      { step: '03. Refinement', detail: 'Polish typography, spacing, and color contrast across touchpoints.' },
      { step: '04. Brand Handoff', detail: 'Deliver organized asset kits and usage guidelines.' },
    ],
    faqs: [
      {
        question: 'Can you design assets that match our existing brand guidelines?',
        answer: 'Absolutely. We routinely work inside established brand systems while elevating hierarchy, readability, and campaign conversion clarity.',
      },
    ],
  },
  'content-marketing': {
    deliverables: [
      'Editorial calendar tied to search demand and sales objections',
      'Long-form SEO blog posts, service guides, and product comparisons',
      'Case study interviewing, structuring, and outcome copywriting',
      'Email nurture sequences and lead-magnet outlines',
      'Internal linking and schema markup integration for every article',
    ],
    outcomes: [
      { label: 'Publishing Rhythm', value: 'Bi-Weekly', note: 'Consistent editorial momentum' },
      { label: 'SEO Alignment', value: 'Built In', note: 'Structured headings, meta tags, and FAQs' },
      { label: 'Tone Standard', value: 'Human-First', note: 'Clear, authoritative, jargon-free copy' },
    ],
    process: [
      { step: '01. Topic Research', detail: 'Mine customer calls, Search Console gaps, and competitor outlines.' },
      { step: '02. Editorial Briefs', detail: 'Align on angle, proof points, keywords, and internal links.' },
      { step: '03. Drafting & Review', detail: 'Produce well-structured prose reviewed by subject matter specialists.' },
      { step: '04. Distribute & Refresh', detail: 'Repurpose across social/email and refresh aging articles quarterly.' },
    ],
    faqs: [
      {
        question: 'Do you handle publishing and SEO metadata directly?',
        answer: 'Yes. We format headings, add descriptive image alt text, configure meta titles/descriptions, and connect internal links cleanly.',
      },
    ],
  },
};

export const DEFAULT_PORTFOLIO: PortfolioItem[] = [
  {
    id: 'velvet-oak-ecommerce',
    slug: 'velvet-oak-ecommerce',
    title: 'Organic Search & Paid Shopping Overhaul for Velvet & Oak',
    client: 'Velvet & Oak Home Goods',
    category: 'SEO Services',
    summary:
      'Rebuilt category taxonomy, fixed Core Web Vitals, and restructured Google Shopping feeds to scale qualified e-commerce revenue.',
    challenge:
      'Rising cost-per-click and slow mobile product pages were eroding contribution margin while organic traffic plateaued across high-intent furniture terms.',
    solution:
      'Executed a technical SEO migration, compressed media assets, introduced structured product schema, and segmented Shopping campaigns by margin tier.',
    metricHeadline: '+148% Organic Revenue',
    metricSubtext: 'Achieved over 6 months alongside a 29% reduction in blended CAC',
    imageUrl: GENERATED_IMAGES.portfolioEcommerce,
    featured: true,
    orderIndex: 1,
  },
  {
    id: 'meridian-finserve-web',
    slug: 'meridian-finserve-web',
    title: 'Conversion-Focused Web Platform & Google Ads Funnel',
    client: 'Meridian FinServe',
    category: 'Website Designing',
    summary:
      'Designed a streamlined B2B advisory website paired with intent-specific Google Search landing pages to accelerate qualified demo bookings.',
    challenge:
      'Their legacy site hid service clarity behind dense jargon, resulting in high bounce rates on mobile and weak paid search conversion efficiency.',
    solution:
      'Re-architected site navigation, crafted concise value-led copy, improved mobile load performance, and connected direct consultation scheduling.',
    metricHeadline: '3.4x Qualified Demos',
    metricSubtext: 'Measured 90 days post-launch across organic and paid search',
    imageUrl: GENERATED_IMAGES.portfolioFintech,
    featured: true,
    orderIndex: 2,
  },
  {
    id: 'aura-wellness-identity',
    slug: 'aura-wellness-identity',
    title: 'Brand Identity System & Social Launch for Aura Wellness',
    client: 'Aura Wellness Labs',
    category: 'Graphic Designing',
    summary:
      'Developed cohesive print packaging, brand typography, and high-clarity Instagram and LinkedIn campaign kits for a multi-city product launch.',
    challenge:
      'Inconsistent visual collateral across retail packaging and digital ads weakened brand recognition during a competitive market expansion.',
    solution:
      'Created a disciplined navy-and-stone identity system, modular social templates, and launch collateral built for readability at every screen size.',
    metricHeadline: '+210% Branded Search',
    metricSubtext: 'Lift in direct and branded search volume within 4 months of launch',
    imageUrl: GENERATED_IMAGES.portfolioBrand,
    featured: true,
    orderIndex: 3,
  },
];

export const DEFAULT_BLOGS: BlogPost[] = [
  {
    id: 'technical-seo-checklist-2026',
    slug: 'technical-seo-checklist-2026',
    title: 'The Technical SEO Checklist Every Growing Website Needs Before Scaling Content',
    category: 'SEO',
    excerpt:
      'Before publishing dozens of new blog posts, fix crawl efficiency, canonical signals, structured data, and mobile Core Web Vitals.',
    content: `Publishing strong content on a weak technical foundation slows down every ranking gain. At Ayush Media Works, every organic growth program begins with four practical checks.

First, verify indexability and canonical URLs. Confirm that only valuable landing pages return HTTP 200 status codes, duplicate filtered URLs point back to their canonical parent, and your XML sitemap lists live routes cleanly.

Second, protect Core Web Vitals on mobile. Serve appropriately sized imagery, avoid layout shifts from late-loading banners, and keep JavaScript bundles lean so visitors reach your primary headline immediately.

Third, strengthen internal linking. Every service landing page should connect naturally to supporting case studies, FAQs, and educational guides using descriptive anchor text.

Finally, layer structured data (JSON-LD) carefully. Organization, Service, Article, and Breadcrumb schema help search engines interpret your expertise accurately and earn richer snippets.`,
    authorName: 'Ayush Singhal',
    coverImage: GENERATED_IMAGES.blogSeo,
    readTime: '5 min read',
    published: true,
    publishedAt: '2026-11-18',
    seoTitle: 'Technical SEO Checklist for 2026 | Ayush Media Works',
    seoDescription:
      'Fix crawl errors, canonical URLs, Core Web Vitals, and schema markup before scaling content with this practical checklist from Ayush Media Works.',
  },
  {
    id: 'structuring-google-ads-for-roi',
    slug: 'structuring-google-ads-for-roi',
    title: 'How to Structure Google Ads Campaigns for Qualified Leads Instead of Empty Clicks',
    category: 'Paid Search',
    excerpt:
      'Learn how tight intent segmentation, negative keywords, and aligned landing pages lower wasted spend in competitive search auctions.',
    content: `Many businesses assume Google Ads fails because clicks are expensive. In practice, poor campaign architecture and mismatched landing pages usually drive the loss.

Start by separating high-intent commercial queries from broad informational research. When someone searches for a specific service plus timeline or location, send them directly to a matching service landing page—never a generic homepage.

Maintain a disciplined negative keyword review rhythm every week. Filtering irrelevant modifiers frees up substantial budget for queries that convert into real sales calls.

Track downstream lead quality instead of raw form fills. By feeding qualified and won lead outcomes back into your bidding strategy, Google Ads gradually prioritizes prospects who resemble your best clients.`,
    authorName: 'Priya Nair',
    coverImage: GENERATED_IMAGES.portfolioEcommerce,
    readTime: '4 min read',
    published: true,
    publishedAt: '2026-10-29',
    seoTitle: 'Structuring Google Ads for Qualified Leads | Ayush Media Works',
    seoDescription:
      'Eliminate wasted PPC spend with tight intent segmentation, negative keywords, and conversion tracking frameworks from Ayush Media Works.',
  },
  {
    id: 'design-systems-that-convert',
    slug: 'design-systems-that-convert',
    title: 'Why Clean Visual Hierarchy Outperforms Cluttered Landing Pages',
    category: 'Web Design',
    excerpt:
      'Removing badge clutter, clarifying one primary action per section, and pairing readable typography lifts form completion rates immediately.',
    content: `When visitors land on an agency or SaaS page, they evaluate credibility in seconds. Competing banners, floating badges, and vague buzzwords increase cognitive friction and hide what you actually offer.

Clear hierarchy solves this effortlessly. Anchor every viewport around one plain-language value proposition, support it with adjacent proof (real numbers and attributable client quotes), and offer a single clear primary button.

Typography and spacing do more heavy lifting than decorative gradients. Using balanced headlines, comfortable body measure, and crisp hairline dividers gives your brand the calm confidence buyers associate with senior execution.`,
    authorName: 'Rohan Mehta',
    coverImage: GENERATED_IMAGES.portfolioFintech,
    readTime: '4 min read',
    published: true,
    publishedAt: '2026-10-08',
    seoTitle: 'Clean Visual Hierarchy for High-Converting Websites | Ayush Media Works',
    seoDescription:
      'Discover why clear typography, claim-to-proof adjacency, and restraint outperform cluttered landing pages.',
  },
];

export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'test-velvet-oak',
    authorName: 'Ananya Verma',
    role: 'Co-Founder',
    company: 'Velvet & Oak Home Goods',
    quote:
      'Before working with Ayush Media Works, our ad spend kept climbing while organic traffic stayed flat. Within six months their technical SEO overhaul and feed cleanup transformed our acquisition economics.',
    serviceUsed: 'SEO Services & Google Ads',
    outcome: '+148% organic revenue in 6 months',
    rating: 5,
    featured: true,
  },
  {
    id: 'test-meridian',
    authorName: 'Siddharth Rao',
    role: 'VP of Marketing',
    company: 'Meridian FinServe',
    quote:
      'They stripped away bloated messaging and built a fast, disciplined website paired with crisp search campaigns. Our sales team immediately noticed higher-intent discovery calls.',
    serviceUsed: 'Website Designing & PPC',
    outcome: '3.4x qualified demo bookings in 90 days',
    rating: 5,
    featured: true,
  },
  {
    id: 'test-aura',
    authorName: 'Meera Kapoor',
    role: 'Brand Director',
    company: 'Aura Wellness Labs',
    quote:
      'Their visual identity work gave our retail packaging and digital channels one unmistakable voice. Everything delivered on schedule with zero hand-holding.',
    serviceUsed: 'Graphic Designing & Social Media',
    outcome: '+210% lift in branded search',
    rating: 5,
    featured: true,
  },
];

export const DEFAULT_CATEGORIES: CategoryItem[] = [
  { id: 'cat-seo', name: 'SEO', slug: 'seo', type: 'blog' },
  { id: 'cat-ppc', name: 'Paid Search', slug: 'paid-search', type: 'blog' },
  { id: 'cat-web', name: 'Web Design', slug: 'web-design', type: 'blog' },
  { id: 'cat-social', name: 'Social Media', slug: 'social-media', type: 'portfolio' },
  { id: 'cat-brand', name: 'Brand Identity', slug: 'brand-identity', type: 'portfolio' },
];

export const DEFAULT_MEDIA: MediaItem[] = [
  {
    id: 'media-hero-studio',
    title: 'Agency Studio Hero',
    url: GENERATED_IMAGES.heroStudio,
    altText: 'Modern architectural digital marketing agency studio at twilight',
    category: 'Hero',
  },
  {
    id: 'media-about-team',
    title: 'Strategy Team Collaboration',
    url: GENERATED_IMAGES.aboutTeam,
    altText: 'Marketing strategists reviewing brand layouts around an oak table',
    category: 'About',
  },
  {
    id: 'media-ecommerce',
    title: 'Velvet & Oak Case Study',
    url: GENERATED_IMAGES.portfolioEcommerce,
    altText: 'Minimalist analytics laptop alongside homeware swatches on slate stone',
    category: 'Portfolio',
  },
  {
    id: 'media-fintech',
    title: 'Meridian FinServe Platform',
    url: GENERATED_IMAGES.portfolioFintech,
    altText: 'Frameless studio monitor displaying dark-navy and cyan web interface',
    category: 'Portfolio',
  },
  {
    id: 'media-brand',
    title: 'Aura Wellness Identity',
    url: GENERATED_IMAGES.portfolioBrand,
    altText: 'Luxury embossed navy and violet brand identity stationery flat lay',
    category: 'Portfolio',
  },
  {
    id: 'media-blog-seo',
    title: 'SEO Editorial Feature',
    url: GENERATED_IMAGES.blogSeo,
    altText: 'Minimalist strategist desk with laptop and glass prism refracting light',
    category: 'Blog',
  },
];

export const DEFAULT_KNOWLEDGE_BASE: AiKnowledgeDoc[] = [
  {
    id: 'kb-overview',
    title: 'About Ayush Media Works',
    category: 'Company',
    content:
      'Ayush Media Works (ayushmediaworks.com) is a full-service digital marketing agency focused on measurable growth through SEO, Social Media Marketing, Website Designing, Google Ads & PPC, Graphic Designing, and Content Marketing. Contact email: hello@ayushmediaworks.com. Phone: +91 98765 43210. Office: New Delhi, India, serving clients worldwide.',
    sourceUrl: '/about',
    approved: true,
  },
  {
    id: 'kb-seo-pricing',
    title: 'SEO Services & Starting Investment',
    category: 'Services',
    content:
      'SEO Services at Ayush Media Works start from $850/month with a 90-day initial roadmap. Includes technical crawl audit, Core Web Vitals remediation, keyword mapping, on-page meta optimization, JSON-LD schema markup, local SEO, internal linking architecture, and monthly GA4 & Search Console reporting.',
    sourceUrl: '/services/seo-services',
    approved: true,
  },
  {
    id: 'kb-social-pricing',
    title: 'Social Media Marketing Scope',
    category: 'Services',
    content:
      'Social Media Marketing starts from $750/month on a monthly sprint cadence across LinkedIn, Instagram, Facebook, and YouTube Shorts. Includes monthly content calendar, 20–30 tailored creative assets, paid social retargeting funnels, and weekly performance reviews.',
    sourceUrl: '/services/social-media-marketing',
    approved: true,
  },
  {
    id: 'kb-web-pricing',
    title: 'Website Designing & Delivery Timeline',
    category: 'Services',
    content:
      'Website Designing projects start from $1,900 with a typical 3–6 week delivery window. Every website is mobile-first, accessible, Core Web Vitals ready, SEO-structured with XML sitemap and JSON-LD schema, and includes an admin CMS dashboard.',
    sourceUrl: '/services/website-designing',
    approved: true,
  },
  {
    id: 'kb-ppc-pricing',
    title: 'Google Ads and PPC Management',
    category: 'Services',
    content:
      'Google Ads and PPC management starts from $800/month plus client ad spend paid directly to Google. Campaigns launch within 10 business days with tight intent segmentation, negative keyword governance, landing page guidance, and full-funnel conversion tracking.',
    sourceUrl: '/services/google-ads-ppc',
    approved: true,
  },
  {
    id: 'kb-graphic-content',
    title: 'Graphic Designing and Content Marketing',
    category: 'Services',
    content:
      'Graphic Designing packages start from $600 (1–2 weeks turnaround, 2–3 revision rounds, full file ownership). Content Marketing starts from $700/month with bi-weekly SEO-aligned publishing of articles, case studies, and email sequences.',
    sourceUrl: '/services',
    approved: true,
  },
  {
    id: 'kb-faq-consultation',
    title: 'Consultations, Audits & Custom Proposals',
    category: 'FAQ',
    content:
      'Prospective clients can request a complimentary discovery call or website audit through the Contact Us page (/contact) or by sharing their name, email, and service interest with AMW Smart Assistant. Custom proposals are tailored to business goals, competition, and target market.',
    sourceUrl: '/contact',
    approved: true,
  },
  {
    id: 'kb-case-studies',
    title: 'Verified Portfolio Case Studies',
    category: 'Portfolio',
    content:
      'Verified case studies include Velvet & Oak Home Goods (+148% organic revenue in 6 months alongside a 29% reduction in blended CAC), Meridian FinServe (3.4x qualified demo bookings in 90 days post-launch), and Aura Wellness Labs (+210% lift in branded search within 4 months).',
    sourceUrl: '/portfolio',
    approved: true,
  },
];

export const DEFAULT_SEO_SETTINGS: SeoSetting[] = SITE_ROUTES.map((route) => ({
  id: route.path === '/' ? 'home' : route.path.replace(/^\/+/, '').replace(/\//g, '-'),
  pageKey: route.path === '/' ? 'home' : route.path.replace(/^\/+/, '').replace(/\//g, '-'),
  path: route.path,
  title:
    route.path === '/'
      ? 'Ayush Media Works — Digital Marketing, SEO & Web Agency'
      : `${route.label} | Ayush Media Works`,
  description:
    route.path === '/'
      ? 'Ayush Media Works delivers technical SEO, Google Ads & PPC, social media marketing, web design, branding, and content strategy built for measurable growth.'
      : `Explore ${route.label} at Ayush Media Works — transparent strategy, clean execution, and measurable digital growth.`,
  canonicalUrl: `https://ayushmediaworks.com${route.path}`,
  ga4MeasurementId: '',
  gscVerificationCode: '',
}));

export const DEFAULT_STORE_PRODUCTS: StoreProduct[] = [
  {
    id: 'prod-seo-audit-kit',
    slug: 'complete-technical-seo-audit-kit',
    name: 'Complete Technical SEO Audit Kit',
    category: 'Audit Kits',
    shortDescription: '120-point crawl, Core Web Vitals, schema markup, and internal linking audit workbook with walkthrough Loom.',
    description:
      'Built directly from the framework our specialists run for client engagements, this audit kit helps your team diagnose crawl traps, duplicate canonicals, structured data gaps, and speed bottlenecks quickly with a prioritized 90-day remediation sheet.',
    priceUsd: 79,
    compareAtPriceUsd: 129,
    deliveryFormat: 'Notion + Google Sheets + PDF Checklist',
    highlights: [
      '120-point technical, on-page, and Core Web Vitals scorecard',
      'Ready-to-paste JSON-LD schema templates (Org, Service, FAQ, Article)',
      'Search Console diagnostic SOP and priority impact matrix',
      'Lifetime updates as search standards evolve',
    ],
    imageUrl: GENERATED_IMAGES.blogSeo,
    featured: true,
    active: true,
    orderIndex: 1,
  },
  {
    id: 'prod-google-ads-starter',
    slug: 'google-ads-launch-starter-pack',
    name: 'Google Ads Launch Starter Pack',
    category: 'Starter Packs',
    shortDescription: 'Campaign structure blueprint, 500+ negative keyword list, ad copy matrix, and conversion tracking QA guide.',
    description:
      'Eliminate wasted ad spend from day one. Launch tight high-intent search campaigns faster using our proven account naming rules, responsive search ad testing sheets, and server-side GA4 conversion checklist.',
    priceUsd: 99,
    compareAtPriceUsd: 149,
    deliveryFormat: 'Google Sheets + PDF Playbook',
    highlights: [
      'Intent-segmented campaign architecture template',
      '500+ vetted negative keyword starter library across B2B & e-commerce',
      'Responsive Search Ad copy matrix with headline angle prompts',
      'GA4 & Google Ads enhanced conversion verification SOP',
    ],
    imageUrl: GENERATED_IMAGES.portfolioEcommerce,
    featured: true,
    active: true,
    orderIndex: 2,
  },
  {
    id: 'prod-landing-page-templates',
    slug: 'high-converting-landing-page-kit',
    name: 'High-Converting Landing Page Kit',
    category: 'Templates',
    shortDescription: '6 clean, mobile-first wireframe layouts and conversion copy blocks designed for service and SaaS teams.',
    description:
      'Skip blank-page friction when launching new PPC or product campaigns. Includes modular hero, proof strip, comparison table, FAQ, and consultation form sections engineered around visual clarity and readability.',
    priceUsd: 69,
    compareAtPriceUsd: 99,
    deliveryFormat: 'Figma Components + Copy Guide',
    highlights: [
      '6 desktop & mobile wireframe templates tuned for lead capture',
      'Annotation callouts showing claim-to-proof placement rules',
      'Typography scale and WCAG AA color contrast pairings',
      'Direct handoff notes for React, Tailwind, and Webflow teams',
    ],
    imageUrl: GENERATED_IMAGES.portfolioFintech,
    featured: true,
    active: true,
    orderIndex: 3,
  },
  {
    id: 'prod-social-content-vault',
    slug: 'social-media-content-calendar-vault',
    name: 'Social Media Content Calendar Vault',
    category: 'Templates',
    shortDescription: '90-day LinkedIn & Instagram editorial planner, 60 carousel frameworks, and performance reporting tracker.',
    description:
      'Keep your organic channels consistent and aligned to real commercial goals. Plan posts, map audience objections, track weekly hook performance, and brief designers cleanly in one structured workspace.',
    priceUsd: 49,
    compareAtPriceUsd: 79,
    deliveryFormat: 'Notion Template + Editable Slide Deck',
    highlights: [
      '90-day multi-channel posting calendar (LinkedIn, Instagram, Shorts)',
      '60 proven educational and proof-led hook & carousel outlines',
      'Canva/Figma-ready brand layout ratio spec sheet',
      'Monthly KPI dashboard tracking reach, saves, and DMs',
    ],
    imageUrl: GENERATED_IMAGES.portfolioBrand,
    featured: false,
    active: true,
    orderIndex: 4,
  },
  {
    id: 'prod-brand-discovery-guide',
    slug: 'brand-positioning-messaging-playbook',
    name: 'Brand Positioning & Messaging Playbook',
    category: 'Guides',
    shortDescription: 'Step-by-step workshop guide to sharpen value propositions, audience personas, and sales pitch decks.',
    description:
      'A crisp executive workbook used at the start of every Ayush Media Works redesign. Helps founders and marketing leads turn vague agency jargon into clear positioning that buyers trust immediately.',
    priceUsd: 39,
    deliveryFormat: 'Interactive PDF + Slide Template',
    highlights: [
      'Competitive messaging gap audit worksheet',
      'Value proposition & homepage headline formula cards',
      '12-slide agency & startup pitch deck outline',
      'Tone-of-voice guardrail checklist for internal writers',
    ],
    imageUrl: GENERATED_IMAGES.aboutTeam,
    featured: false,
    active: true,
    orderIndex: 5,
  },
  {
    id: 'prod-growth-sprint-bundle',
    slug: '90-day-digital-growth-sprint-bundle',
    name: '90-Day Digital Growth Sprint Bundle',
    category: 'Starter Packs',
    shortDescription: 'One-time done-with-you audit + full SEO Kit, Google Ads Pack, and Landing Page Wireframes bundle.',
    description:
      'Ideal for founders preparing a major launch or turnaround. Includes all four of our core digital playbooks plus a recorded 30-minute strategy review call with our senior team covering your live website and funnel.',
    priceUsd: 249,
    compareAtPriceUsd: 385,
    deliveryFormat: 'All Digital Kits + 30-Min Live Audit Call',
    highlights: [
      'Includes Technical SEO Audit Kit, Google Ads Pack & Landing Page Kit',
      'Includes Social Media Calendar Vault & Brand Messaging Playbook',
      'Private 30-minute consultation reviewing your top growth levers',
      'Written 90-day action roadmap delivered within 48 hours of call',
    ],
    imageUrl: GENERATED_IMAGES.heroStudio,
    featured: true,
    active: true,
    orderIndex: 6,
  },
];

