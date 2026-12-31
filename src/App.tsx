import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { AssistantWidget } from './components/AssistantWidget';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PromoPopup } from './components/PromoPopup';
import { SeoHead } from './components/SeoHead';
import { SiteFooter } from './components/SiteFooter';
import { SiteHeader } from './components/SiteHeader';
import {
  DEFAULT_BLOGS,
  DEFAULT_KNOWLEDGE_BASE,
  DEFAULT_PORTFOLIO,
  DEFAULT_SEO_SETTINGS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_STORE_PRODUCTS,
  DEFAULT_TESTIMONIALS,
} from './data/seedData';
import { auth } from './lib/firebase';
import { AboutPage, PortfolioPage } from './pages/AboutPortfolioPages';
import { AdminDashboard } from './pages/AdminDashboard';
import { BlogDetailPage, BlogListPage, TestimonialsPage } from './pages/BlogTestimonialsPages';
import {
  ContactPage,
  NotFoundPage,
  PrivacyPolicyPage,
  TermsPage,
} from './pages/ContactLegalPages';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { ServiceDetailPage, ServicesOverviewPage } from './pages/ServicePage';
import { StorePage } from './pages/StorePage';
import {
  fetchApprovedKnowledge,
  fetchPortfolio,
  fetchPublishedBlogs,
  fetchSeoSettings,
  fetchServices,
  fetchSiteSettings,
  fetchStoreProducts,
  fetchTestimonials,
  recordPageView,
} from './services/firestoreService';
import type {
  AiKnowledgeDoc,
  BlogPost,
  CartItem,
  PortfolioItem,
  SeoSetting,
  ServiceItem,
  SiteSettings,
  StoreProduct,
  TestimonialItem,
} from './types/models';

const CART_STORAGE_KEY = 'amw_store_cart_v1';
const POPUP_DISMISSED_KEY = 'amw_audit_popup_dismissed_v1';

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    const raw = window.location.pathname || '/';
    return raw.length > 1 ? raw.replace(/\/+$/, '') : '/';
  });
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [popupOpen, setPopupOpen] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);

  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(DEFAULT_PORTFOLIO);
  const [blogs, setBlogs] = useState<BlogPost[]>(DEFAULT_BLOGS);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(DEFAULT_TESTIMONIALS);
  const [knowledgeDocs, setKnowledgeDocs] = useState<AiKnowledgeDoc[]>(DEFAULT_KNOWLEDGE_BASE);
  const [seoSettings, setSeoSettings] = useState<SeoSetting[]>(DEFAULT_SEO_SETTINGS);
  const [storeProducts, setStoreProducts] = useState<StoreProduct[]>(DEFAULT_STORE_PRODUCTS);

  const loadPublicData = useCallback(async () => {
    const [site, svc, port, blg, test, kb, seo, prods] = await Promise.all([
      fetchSiteSettings(),
      fetchServices(),
      fetchPortfolio(),
      fetchPublishedBlogs(),
      fetchTestimonials(),
      fetchApprovedKnowledge(),
      fetchSeoSettings(),
      fetchStoreProducts(),
    ]);
    setSiteSettings(site);
    setServices(svc);
    setPortfolio(port);
    setBlogs(blg);
    setTestimonials(test);
    setKnowledgeDocs(kb);
    setSeoSettings(seo);
    setStoreProducts(prods);
  }, []);

  useEffect(() => {
    void loadPublicData();
  }, [loadPublicData]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setIsSignedIn(Boolean(u));
    });
    return unsub;
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  // Auto-open promotional audit popup once per session on public pages
  useEffect(() => {
    if (currentPath === '/admin' || currentPath === '/login' || assistantOpen) return;
    try {
      if (window.sessionStorage.getItem(POPUP_DISMISSED_KEY) === 'true') return;
    } catch {
      // Continue safely
    }
    const timer = window.setTimeout(() => {
      setPopupOpen(true);
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [currentPath, assistantOpen]);

  const handleClosePopup = useCallback(() => {
    setPopupOpen(false);
    try {
      window.sessionStorage.setItem(POPUP_DISMISSED_KEY, 'true');
    } catch {
      // Ignore storage issues
    }
  }, []);

  const handleOpenPopup = useCallback(() => {
    setPopupOpen(true);
  }, []);

  const handleAddToCart = useCallback((product: StoreProduct) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(20, item.quantity + 1) }
            : item,
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  }, []);

  const handleUpdateCartQty = useCallback((productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0 && item.quantity <= 20),
    );
  }, []);

  const handleRemoveCartItem = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const handleClearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart],
  );

  useEffect(() => {
    const handlePop = () => {
      const raw = window.location.pathname || '/';
      setCurrentPath(raw.length > 1 ? raw.replace(/\/+$/, '') : '/');
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const navigate = useCallback((path: string) => {
    const clean = path.length > 1 ? path.replace(/\/+$/, '') : '/';
    if (window.location.pathname !== clean) {
      window.history.pushState({}, '', clean);
    }
    setCurrentPath(clean);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const activeService = useMemo(() => {
    if (!currentPath.startsWith('/services/')) return null;
    const slug = currentPath.slice('/services/'.length);
    return services.find((s) => s.slug === slug) || null;
  }, [currentPath, services]);

  const activeBlog = useMemo(() => {
    if (!currentPath.startsWith('/blog/')) return null;
    const slug = currentPath.slice('/blog/'.length);
    return blogs.find((b) => b.slug === slug) || null;
  }, [currentPath, blogs]);

  const seoMeta = useMemo(() => {
    const matched = seoSettings.find((s) => s.path === currentPath);
    const homeSeo = seoSettings.find((s) => s.path === '/');
    const ga4MeasurementId = matched?.ga4MeasurementId || homeSeo?.ga4MeasurementId || '';
    const gscVerificationCode = matched?.gscVerificationCode || homeSeo?.gscVerificationCode || '';

    if (activeService) {
      return {
        title: activeService.seoTitle || `${activeService.title} | ${siteSettings.brandName}`,
        description: activeService.seoDescription || activeService.tagline,
        canonicalUrl: `https://${siteSettings.domain}/services/${activeService.slug}`,
        ga4MeasurementId,
        gscVerificationCode,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: activeService.title,
          description: activeService.description,
          provider: {
            '@type': 'Organization',
            name: siteSettings.brandName,
            url: `https://${siteSettings.domain}`,
          },
        },
      };
    }

    if (activeBlog) {
      return {
        title: activeBlog.seoTitle || `${activeBlog.title} | ${siteSettings.brandName}`,
        description: activeBlog.seoDescription || activeBlog.excerpt,
        canonicalUrl: `https://${siteSettings.domain}/blog/${activeBlog.slug}`,
        ga4MeasurementId,
        gscVerificationCode,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: activeBlog.title,
          description: activeBlog.excerpt,
          datePublished: activeBlog.publishedAt,
          author: { '@type': 'Person', name: activeBlog.authorName },
        },
      };
    }

    if (currentPath === '/login') {
      return {
        title: `Client Login & Account | ${siteSettings.brandName}`,
        description:
          'Sign in or create your Ayush Media Works account to track Digital Store orders and manage inquiries.',
        canonicalUrl: `https://${siteSettings.domain}/login`,
        ga4MeasurementId,
        gscVerificationCode,
      };
    }

    if (currentPath === '/store') {
      return {
        title: `Digital Store — SEO Kits, Templates & Starter Packs | ${siteSettings.brandName}`,
        description:
          'Shop proven SEO audit kits, Google Ads launch packs, landing page wireframes, and marketing playbooks by Ayush Media Works.',
        canonicalUrl: `https://${siteSettings.domain}/store`,
        ga4MeasurementId,
        gscVerificationCode,
      };
    }

    if (currentPath === '/admin') {
      return {
        title: `Admin Dashboard | ${siteSettings.brandName}`,
        description: 'Protected administrator console for Ayush Media Works.',
        canonicalUrl: `https://${siteSettings.domain}/admin`,
        ga4MeasurementId: '',
        gscVerificationCode: '',
      };
    }

    return {
      title: matched?.title || `${siteSettings.brandName} — Digital Marketing, SEO & Web Agency`,
      description:
        matched?.description ||
        'Performance marketing, technical SEO, social media, web design, and content strategy built for measurable growth.',
      canonicalUrl: matched?.canonicalUrl || `https://${siteSettings.domain}${currentPath}`,
      ga4MeasurementId,
      gscVerificationCode,
    };
  }, [currentPath, seoSettings, activeService, activeBlog, siteSettings]);

  // Record lightweight pageviews for public routes
  useEffect(() => {
    if (currentPath !== '/admin' && currentPath !== '/login') {
      void recordPageView(currentPath, seoMeta.title);
    }
  }, [currentPath, seoMeta.title]);

  const isAdminRoute = currentPath === '/admin';

  const renderPage = () => {
    if (currentPath === '/') {
      return (
        <HomePage
          settings={siteSettings}
          services={services}
          portfolio={portfolio}
          blogs={blogs}
          testimonials={testimonials}
          onNavigate={navigate}
          onOpenAssistant={() => setAssistantOpen(true)}
        />
      );
    }
    if (currentPath === '/about') {
      return <AboutPage settings={siteSettings} onNavigate={navigate} />;
    }
    if (currentPath === '/services') {
      return <ServicesOverviewPage services={services} onNavigate={navigate} />;
    }
    if (activeService) {
      return (
        <ServiceDetailPage
          service={activeService}
          allServices={services}
          onNavigate={navigate}
        />
      );
    }
    if (currentPath === '/store') {
      return (
        <StorePage
          products={storeProducts}
          cart={cart}
          onAddToCart={handleAddToCart}
          onUpdateQty={handleUpdateCartQty}
          onRemoveItem={handleRemoveCartItem}
          onClearCart={handleClearCart}
          onNavigate={navigate}
          onOpenPopup={handleOpenPopup}
        />
      );
    }
    if (currentPath === '/login') {
      return <LoginPage onNavigate={navigate} />;
    }
    if (currentPath === '/portfolio') {
      return <PortfolioPage portfolio={portfolio} onNavigate={navigate} />;
    }
    if (currentPath === '/blog') {
      return <BlogListPage blogs={blogs} onNavigate={navigate} />;
    }
    if (activeBlog) {
      return <BlogDetailPage post={activeBlog} onNavigate={navigate} />;
    }
    if (currentPath === '/testimonials') {
      return <TestimonialsPage testimonials={testimonials} onNavigate={navigate} />;
    }
    if (currentPath === '/contact') {
      return <ContactPage settings={siteSettings} services={services} onNavigate={navigate} />;
    }
    if (currentPath === '/privacy-policy') {
      return <PrivacyPolicyPage settings={siteSettings} onNavigate={navigate} />;
    }
    if (currentPath === '/terms-and-conditions') {
      return <TermsPage settings={siteSettings} onNavigate={navigate} />;
    }
    if (isAdminRoute) {
      return (
        <AdminDashboard
          onNavigate={navigate}
          onPublicDataRefresh={loadPublicData}
        />
      );
    }
    return <NotFoundPage onNavigate={navigate} />;
  };

  return (
    <ErrorBoundary>
      <SeoHead
        title={seoMeta.title}
        description={seoMeta.description}
        path={currentPath}
        canonicalUrl={seoMeta.canonicalUrl}
        ga4MeasurementId={seoMeta.ga4MeasurementId}
        gscVerificationCode={seoMeta.gscVerificationCode}
        jsonLd={seoMeta.jsonLd}
      />

      {isAdminRoute ? (
        renderPage()
      ) : (
        <div className="min-h-screen flex flex-col bg-[#F7F8FC]">
          <SiteHeader
            currentPath={currentPath}
            services={services}
            cartCount={cartCount}
            isSignedIn={isSignedIn}
            onNavigate={navigate}
          />
          <main className="flex-1">{renderPage()}</main>
          <SiteFooter
            settings={siteSettings}
            services={services}
            onNavigate={navigate}
            onOpenPopup={handleOpenPopup}
          />
          <AssistantWidget
            isOpen={assistantOpen}
            onToggle={setAssistantOpen}
            knowledgeDocs={knowledgeDocs}
            services={services}
            onNavigate={navigate}
          />
          <PromoPopup
            isOpen={popupOpen}
            onClose={handleClosePopup}
            onNavigate={navigate}
          />
        </div>
      )}
    </ErrorBoundary>
  );
}
