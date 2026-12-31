import type { ServiceItem, SiteSettings } from '../types/models';

interface SiteFooterProps {
  settings: SiteSettings;
  services: ServiceItem[];
  onNavigate: (path: string) => void;
  onOpenPopup?: () => void;
}

export function SiteFooter({ settings, services, onNavigate, onOpenPopup }: SiteFooterProps) {
  const linkProps = (path: string) => ({
    href: path,
    onClick: (e: React.MouseEvent) => {
      e.preventDefault();
      onNavigate(path);
    },
    className: 'text-sm text-slate-300 hover:text-white transition-colors',
  });

  return (
    <footer className="bg-[#101B3D] text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <div className="font-display text-lg font-bold tracking-tight text-white mb-3">
            {settings.brandName}
          </div>
          <p className="text-sm text-slate-300 leading-relaxed mb-4 max-w-xs">
            Full-service digital marketing agency focused on clean data, fast web experiences, and measurable revenue growth.
          </p>
          <p className="text-sm text-slate-300">{settings.contactEmail}</p>
          {settings.contactPhone && <p className="text-sm text-slate-400 mt-1">{settings.contactPhone}</p>}
          {settings.address && <p className="text-xs text-slate-400 mt-2">{settings.address}</p>}
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-4">Services</h3>
          <ul className="space-y-2.5">
            {services.map((svc) => (
              <li key={svc.slug}>
                <a {...linkProps(`/services/${svc.slug}`)}>{svc.title}</a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-4">Agency</h3>
          <ul className="space-y-2.5">
            <li><a {...linkProps('/about')}>About Us</a></li>
            <li><a {...linkProps('/store')}>Digital Store</a></li>
            <li><a {...linkProps('/portfolio')}>Portfolio</a></li>
            <li><a {...linkProps('/blog')}>Blog</a></li>
            <li><a {...linkProps('/testimonials')}>Testimonials</a></li>
            <li><a {...linkProps('/contact')}>Contact Us</a></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-4">Resources</h3>
          <ul className="space-y-2.5">
            <li><a {...linkProps('/login')}>Client Login</a></li>
            {onOpenPopup && (
              <li>
                <button
                  type="button"
                  onClick={onOpenPopup}
                  className="text-sm text-[#12C8D5] hover:text-white transition-colors cursor-pointer"
                >
                  Free SEO Audit Offer
                </button>
              </li>
            )}
            <li><a {...linkProps('/privacy-policy')}>Privacy Policy</a></li>
            <li><a {...linkProps('/terms-and-conditions')}>Terms &amp; Conditions</a></li>
            <li>
              <a href="/sitemap.xml" className="text-sm text-slate-300 hover:text-white transition-colors">
                XML Sitemap
              </a>
            </li>
            <li>
              <a href="/robots.txt" className="text-sm text-slate-300 hover:text-white transition-colors">
                Robots.txt
              </a>
            </li>
            <li>
              <a {...linkProps('/admin')} className="text-sm text-slate-300 hover:text-white transition-colors">
                Admin Dashboard
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <span>© {new Date().getFullYear()} {settings.brandName}. All rights reserved.</span>
          <span>{settings.domain}</span>
        </div>
      </div>
    </footer>
  );
}
