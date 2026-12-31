import { Mail, MapPin, Phone } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { LeadForm } from '../components/LeadForm';
import type { ServiceItem, SiteSettings } from '../types/models';

export function ContactPage({
  settings,
  services,
  onNavigate,
}: {
  settings: SiteSettings;
  services: ServiceItem[];
  onNavigate: (path: string) => void;
}) {
  return (
    <div>
      <section className="bg-[#101B3D] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <Breadcrumbs
            light
            onNavigate={onNavigate}
            items={[{ label: 'Home', path: '/' }, { label: 'Contact Us' }]}
          />
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight max-w-3xl mb-4">
            Let’s build your next growth milestone together.
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Reach out for a free website &amp; SEO audit, campaign review, or custom retainer proposal.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-8">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#101B3D] mb-3">Direct Contact</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Our strategy team responds within one business day across all time zones.
            </p>
          </div>
          <div className="space-y-5">
            <div className="flex items-start gap-3.5">
              <Mail className="w-5 h-5 text-[#7047EB] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div className="text-xs font-semibold text-slate-500">Email</div>
                <div className="text-sm font-medium text-[#101B3D]">{settings.contactEmail}</div>
              </div>
            </div>
            {settings.contactPhone && (
              <div className="flex items-start gap-3.5">
                <Phone className="w-5 h-5 text-[#7047EB] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="text-xs font-semibold text-slate-500">Phone</div>
                  <div className="text-sm font-medium text-[#101B3D] tabular-nums">
                    {settings.contactPhone}
                  </div>
                </div>
              </div>
            )}
            {settings.address && (
              <div className="flex items-start gap-3.5">
                <MapPin className="w-5 h-5 text-[#7047EB] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="text-xs font-semibold text-slate-500">Studio</div>
                  <div className="text-sm font-medium text-[#101B3D]">{settings.address}</div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-7 sm:p-9">
          <h2 className="font-display text-xl font-bold text-[#101B3D] mb-6">Send Us a Message</h2>
          <LeadForm
            services={services}
            source="contact_form"
            includeSubject
            submitLabel="Send Message"
          />
        </div>
      </section>
    </div>
  );
}

export function PrivacyPolicyPage({
  settings,
  onNavigate,
}: {
  settings: SiteSettings;
  onNavigate: (path: string) => void;
}) {
  return (
    <div className="max-w-4xl mx-auto px-6 py-16">
      <Breadcrumbs
        onNavigate={onNavigate}
        items={[{ label: 'Home', path: '/' }, { label: 'Privacy Policy' }]}
      />
      <h1 className="font-display text-4xl font-extrabold text-[#101B3D] mb-3">Privacy Policy</h1>
      <p className="text-xs text-slate-500 mb-10 tabular-nums">Last updated: December 2026</p>

      <div className="space-y-8 text-sm sm:text-base text-slate-700 leading-relaxed max-w-prose">
        <section>
          <h2 className="font-display text-xl font-bold text-[#101B3D] mb-2">1. Information We Collect</h2>
          <p>
            When you submit a contact form, request a consultation, or interact with AMW Smart Assistant on {settings.domain}, we collect the information you choose to share—such as your name, email address, phone number, company name, service interest, and project message. We also record lightweight, privacy-safe page view statistics to improve our content.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-bold text-[#101B3D] mb-2">2. How We Use Information</h2>
          <p>
            We use submitted contact details solely to respond to inquiries, prepare requested proposals, deliver contracted digital marketing services, and maintain website security. We never sell or rent personal information to third parties.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-bold text-[#101B3D] mb-2">3. Security &amp; Access Controls</h2>
          <p>
            Customer leads, contact messages, and conversation logs are stored in encrypted cloud databases restricted exclusively to authorized {settings.brandName} administrators verified through secure sign-in.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-bold text-[#101B3D] mb-2">4. Contact &amp; Data Requests</h2>
          <p>
            To request correction or deletion of your submitted information, email us at{' '}
            <a href={`mailto:${settings.contactEmail}`} className="text-[#7047EB] underline">
              {settings.contactEmail}
            </a>.
          </p>
        </section>
      </div>
    </div>
  );
}

export function TermsPage({
  settings,
  onNavigate,
}: {
  settings: SiteSettings;
  onNavigate: (path: string) => void;
}) {
  return (
    <div className="max-w-4xl mx-auto px-6 py-16">
      <Breadcrumbs
        onNavigate={onNavigate}
        items={[{ label: 'Home', path: '/' }, { label: 'Terms and Conditions' }]}
      />
      <h1 className="font-display text-4xl font-extrabold text-[#101B3D] mb-3">
        Terms and Conditions
      </h1>
      <p className="text-xs text-slate-500 mb-10 tabular-nums">Last updated: December 2026</p>

      <div className="space-y-8 text-sm sm:text-base text-slate-700 leading-relaxed max-w-prose">
        <section>
          <h2 className="font-display text-xl font-bold text-[#101B3D] mb-2">1. Use of Website</h2>
          <p>
            By accessing {settings.domain}, you agree to use this website and AMW Smart Assistant strictly for lawful business inquiries and informational browsing.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-bold text-[#101B3D] mb-2">2. Service Proposals &amp; Pricing</h2>
          <p>
            Starting investment ranges displayed on this site are indicative estimates. Final deliverables, timelines, ad-spend responsibilities, and pricing are governed exclusively by a signed statement of work.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-bold text-[#101B3D] mb-2">3. AI Assistant Notice</h2>
          <p>
            AMW Smart Assistant provides automated guidance grounded in approved {settings.brandName} resources. Responses do not constitute binding contractual quotes or legal guarantees.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-bold text-[#101B3D] mb-2">4. Intellectual Property</h2>
          <p>
            All copy, graphics, layouts, and case study materials published on {settings.domain} remain the property of {settings.brandName} unless otherwise noted. Client deliverables transfer upon full settlement of applicable agreements.
          </p>
        </section>
      </div>
    </div>
  );
}

export function NotFoundPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <div className="max-w-3xl mx-auto px-6 py-24 text-center">
      <div className="font-mono text-sm text-[#7047EB] mb-3">404</div>
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#101B3D] mb-3">
        Page not found
      </h1>
      <p className="text-sm text-slate-600 mb-8">
        The page you requested may have moved or no longer exists.
      </p>
      <button
        type="button"
        onClick={() => onNavigate('/')}
        className="px-6 py-3 text-sm font-semibold text-white bg-[#7047EB] rounded-lg hover:bg-[#5E38D6] transition-colors cursor-pointer"
      >
        Return Home
      </button>
    </div>
  );
}
