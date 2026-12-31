import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import type { ServiceItem } from '../types/models';

interface SiteHeaderProps {
  currentPath: string;
  services: ServiceItem[];
  cartCount?: number;
  isSignedIn?: boolean;
  onNavigate: (path: string) => void;
}

export function SiteHeader({
  currentPath,
  services,
  cartCount = 0,
  isSignedIn = false,
  onNavigate,
}: SiteHeaderProps) {
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setServicesOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const go = (path: string) => {
    setServicesOpen(false);
    setMobileOpen(false);
    onNavigate(path);
  };

  const navLinkClass = (active: boolean) =>
    `whitespace-nowrap shrink-0 text-sm font-medium transition-colors py-1 border-b-2 ${
      active
        ? 'text-[#101B3D] border-[#7047EB]'
        : 'text-slate-600 border-transparent hover:text-[#101B3D] hover:border-slate-300'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            go('/');
          }}
          className="font-display text-lg font-extrabold tracking-tight text-[#101B3D] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#12C8D5] rounded"
        >
          Ayush Media Works
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7">
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              aria-expanded={servicesOpen}
              onClick={() => setServicesOpen((prev) => !prev)}
              className={`${navLinkClass(currentPath.startsWith('/services'))} inline-flex items-center gap-1 cursor-pointer`}
            >
              Services
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  servicesOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            {servicesOpen && (
              <div className="absolute left-0 top-full mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-lg py-2 z-50">
                <a
                  href="/services"
                  onClick={(e) => {
                    e.preventDefault();
                    go('/services');
                  }}
                  className="block px-4 py-2 text-sm font-semibold text-[#101B3D] hover:bg-slate-50 border-b border-slate-100"
                >
                  All Services Overview
                </a>
                {services.map((svc) => (
                  <a
                    key={svc.slug}
                    href={`/services/${svc.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      go(`/services/${svc.slug}`);
                    }}
                    className={`block px-4 py-2 text-sm transition-colors ${
                      currentPath === `/services/${svc.slug}`
                        ? 'text-[#7047EB] bg-[#7047EB]/5 font-medium'
                        : 'text-slate-600 hover:text-[#101B3D] hover:bg-slate-50'
                    }`}
                  >
                    {svc.title}
                  </a>
                ))}
              </div>
            )}
          </div>
          <a
            href="/store"
            onClick={(e) => {
              e.preventDefault();
              go('/store');
            }}
            className={`${navLinkClass(currentPath === '/store')} inline-flex items-center gap-1.5`}
          >
            Store
            {cartCount > 0 && (
              <span className="font-mono text-[10px] font-bold bg-[#7047EB] text-white px-1.5 py-0.5 rounded-full leading-none tabular-nums">
                {cartCount}
              </span>
            )}
          </a>
          <a
            href="/portfolio"
            onClick={(e) => {
              e.preventDefault();
              go('/portfolio');
            }}
            className={navLinkClass(currentPath === '/portfolio')}
          >
            Portfolio
          </a>
          <a
            href="/blog"
            onClick={(e) => {
              e.preventDefault();
              go('/blog');
            }}
            className={navLinkClass(currentPath.startsWith('/blog'))}
          >
            Blog
          </a>
          <a
            href="/about"
            onClick={(e) => {
              e.preventDefault();
              go('/about');
            }}
            className={navLinkClass(currentPath === '/about')}
          >
            About
          </a>
        </nav>

        {/* Zone 3: Login & primary action */}
        <div className="hidden md:flex items-center gap-4 shrink-0">
          <a
            href="/login"
            onClick={(e) => {
              e.preventDefault();
              go('/login');
            }}
            className={`text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              currentPath === '/login'
                ? 'text-[#7047EB]'
                : 'text-[#101B3D] hover:text-[#7047EB]'
            }`}
          >
            {isSignedIn ? 'Account' : 'Login'}
          </a>
          <a
            href="/contact"
            onClick={(e) => {
              e.preventDefault();
              go('/contact');
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#7047EB] rounded-lg hover:bg-[#5E38D6] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#12C8D5] focus-visible:ring-offset-2"
          >
            Book Consultation
          </a>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#101B3D] rounded-lg hover:bg-slate-100"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-slate-200 px-6 py-4 space-y-1 max-h-[80vh] overflow-y-auto">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              go('/');
            }}
            className="block py-2.5 text-sm font-medium text-[#101B3D]"
          >
            Home
          </a>
          <a
            href="/services"
            onClick={(e) => {
              e.preventDefault();
              go('/services');
            }}
            className="block py-2.5 text-sm font-medium text-[#101B3D]"
          >
            Our Services
          </a>
          <div className="pl-4 space-y-1 pb-2 border-b border-slate-100">
            {services.map((svc) => (
              <a
                key={svc.slug}
                href={`/services/${svc.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  go(`/services/${svc.slug}`);
                }}
                className="block py-2 text-sm text-slate-600 hover:text-[#7047EB]"
              >
                {svc.title}
              </a>
            ))}
          </div>
          <a
            href="/store"
            onClick={(e) => {
              e.preventDefault();
              go('/store');
            }}
            className="flex items-center justify-between py-2.5 text-sm font-medium text-[#101B3D]"
          >
            <span>Digital Store</span>
            {cartCount > 0 && (
              <span className="font-mono text-xs font-bold bg-[#7047EB] text-white px-2 py-0.5 rounded-full">
                {cartCount}
              </span>
            )}
          </a>
          <a
            href="/portfolio"
            onClick={(e) => {
              e.preventDefault();
              go('/portfolio');
            }}
            className="block py-2.5 text-sm font-medium text-[#101B3D]"
          >
            Portfolio
          </a>
          <a
            href="/blog"
            onClick={(e) => {
              e.preventDefault();
              go('/blog');
            }}
            className="block py-2.5 text-sm font-medium text-[#101B3D]"
          >
            Blog
          </a>
          <a
            href="/testimonials"
            onClick={(e) => {
              e.preventDefault();
              go('/testimonials');
            }}
            className="block py-2.5 text-sm font-medium text-[#101B3D]"
          >
            Testimonials
          </a>
          <a
            href="/about"
            onClick={(e) => {
              e.preventDefault();
              go('/about');
            }}
            className="block py-2.5 text-sm font-medium text-[#101B3D]"
          >
            About Us
          </a>
          <a
            href="/login"
            onClick={(e) => {
              e.preventDefault();
              go('/login');
            }}
            className="block py-2.5 text-sm font-medium text-[#7047EB]"
          >
            {isSignedIn ? 'My Account' : 'Login / Sign Up'}
          </a>
          <a
            href="/contact"
            onClick={(e) => {
              e.preventDefault();
              go('/contact');
            }}
            className="block mt-3 text-center px-4 py-3 text-sm font-semibold text-white bg-[#7047EB] rounded-lg"
          >
            Book Consultation
          </a>
        </div>
      )}
    </header>
  );
}
