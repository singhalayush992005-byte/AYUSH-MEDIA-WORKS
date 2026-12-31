import { ArrowRight, Check } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { LeadForm } from '../components/LeadForm';
import { SERVICE_EXTRAS } from '../data/seedData';
import type { ServiceItem } from '../types/models';

interface ServicesOverviewProps {
  services: ServiceItem[];
  onNavigate: (path: string) => void;
}

export function ServicesOverviewPage({ services, onNavigate }: ServicesOverviewProps) {
  return (
    <div>
      <section className="bg-[#101B3D] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <Breadcrumbs
            light
            onNavigate={onNavigate}
            items={[{ label: 'Home', path: '/' }, { label: 'Our Services' }]}
          />
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight max-w-3xl mb-4">
            Digital marketing services built to compound revenue.
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Pick a single focused sprint or combine technical SEO, paid acquisition, and web design into one integrated growth program.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((svc, idx) => (
            <article
              key={svc.slug}
              className="bg-white border border-slate-200 rounded-xl p-7 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500 mb-4">
                  <span className="font-mono tabular-nums">0{idx + 1}.</span>
                  {svc.startingPrice && <span className="tabular-nums">{svc.startingPrice}</span>}
                </div>
                <h2 className="font-display text-xl font-bold text-[#101B3D] mb-2">{svc.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">{svc.description}</p>
              </div>
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">{svc.timeline || 'Tailored schedule'}</span>
                <a
                  href={`/services/${svc.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/services/${svc.slug}`);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#7047EB] hover:text-[#101B3D] transition-colors"
                >
                  Explore service
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

interface ServiceDetailPageProps {
  service: ServiceItem;
  allServices: ServiceItem[];
  onNavigate: (path: string) => void;
}

export function ServiceDetailPage({ service, allServices, onNavigate }: ServiceDetailPageProps) {
  const extras = SERVICE_EXTRAS[service.slug] || {
    deliverables: [
      'Comprehensive audit and prioritized roadmap',
      'Senior-led strategy and weekly execution',
      'Transparent monthly performance attribution',
    ],
    outcomes: [
      { label: 'Cadence', value: 'Weekly', note: 'Active optimization sprints' },
      { label: 'Reporting', value: 'Monthly', note: 'Plain-language KPI reviews' },
      { label: 'Ownership', value: '100%', note: 'Client owns all accounts & assets' },
    ],
    process: [
      { step: '01. Audit', detail: 'Assess current baselines and quick wins.' },
      { step: '02. Plan', detail: 'Align on deliverables, KPIs, and timeline.' },
      { step: '03. Execute', detail: 'Ship improvements consistently.' },
      { step: '04. Optimize', detail: 'Iterate using verified conversion data.' },
    ],
    faqs: [],
  };

  return (
    <div>
      <section className="bg-[#101B3D] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <Breadcrumbs
            light
            onNavigate={onNavigate}
            items={[
              { label: 'Home', path: '/' },
              { label: 'Services', path: '/services' },
              { label: service.title },
            ]}
          />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8">
              <p className="text-xs font-medium tracking-wide text-[#12C8D5] mb-3">
                Specialized Service
                {service.startingPrice ? ` · ${service.startingPrice}` : ''}
                {service.timeline ? ` · ${service.timeline}` : ''}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight mb-5">
                {service.title}
              </h1>
              <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                {service.tagline}
              </p>
            </div>
            <div className="lg:col-span-4 flex lg:justify-end">
              <a
                href="#service-inquiry"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#7047EB] rounded-lg hover:bg-[#5E38D6] transition-colors whitespace-nowrap shrink-0"
              >
                Request {service.shortTitle} Proposal
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-6">
            {extras.outcomes.map((o) => (
              <div key={o.label}>
                <div className="text-xs text-slate-400">{o.label}</div>
                <div className="font-mono text-2xl font-semibold text-white tabular-nums mt-1">{o.value}</div>
                <div className="text-xs text-slate-300 mt-1">{o.note}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7 space-y-12">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#101B3D] mb-4">Overview</h2>
            <p className="text-base text-slate-600 leading-relaxed">{service.description}</p>
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold text-[#101B3D] mb-5">What Is Included</h2>
            <ul className="space-y-3.5">
              {extras.deliverables.map((d) => (
                <li key={d} className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed">
                  <span className="mt-0.5 inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#12C8D5]/15 text-[#0E9EAA] shrink-0">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold text-[#101B3D] mb-5">Delivery Process</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {extras.process.map((p) => (
                <div key={p.step} className="bg-white border border-slate-200 rounded-xl p-5">
                  <h3 className="font-display text-base font-bold text-[#101B3D] mb-1.5">{p.step}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{p.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {extras.faqs.length > 0 && (
            <div>
              <h2 className="font-display text-2xl font-bold text-[#101B3D] mb-5">Frequently Asked Questions</h2>
              <div className="divide-y divide-slate-200 border-y border-slate-200">
                {extras.faqs.map((faq) => (
                  <div key={faq.question} className="py-5">
                    <h3 className="text-base font-semibold text-[#101B3D] mb-2">{faq.question}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <aside id="service-inquiry" className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 lg:sticky lg:top-24">
            <h2 className="font-display text-xl font-bold text-[#101B3D] mb-1">
              Get a tailored {service.shortTitle} roadmap
            </h2>
            <p className="text-xs text-slate-500 mb-6">
              Share your site and goals for a complimentary review from our team.
            </p>
            <LeadForm
              services={allServices}
              source="consultation"
              defaultService={service.title}
              submitLabel="Request Service Proposal"
            />
          </div>
        </aside>
      </section>
    </div>
  );
}
