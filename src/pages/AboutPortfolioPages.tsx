import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SmartImage } from '../components/SmartImage';
import { GENERATED_IMAGES } from '../data/seedData';
import type { PortfolioItem, SiteSettings } from '../types/models';

export function AboutPage({
  settings,
  onNavigate,
}: {
  settings: SiteSettings;
  onNavigate: (path: string) => void;
}) {
  return (
    <div>
      <section className="bg-[#101B3D] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <Breadcrumbs
            light
            onNavigate={onNavigate}
            items={[{ label: 'Home', path: '/' }, { label: 'About Us' }]}
          />
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight max-w-3xl mb-4">
            Built for businesses that value clarity over agency noise.
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            {settings.brandName} unites technical SEO specialists, performance marketers, and web designers under one transparent operating model.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
        <div className="lg:col-span-6 space-y-5 flex flex-col justify-center">
          <h2 className="font-display text-3xl font-bold text-[#101B3D]">Our Story &amp; Standards</h2>
          <p className="text-base text-slate-600 leading-relaxed">
            Too many growing companies waste budget across disconnected freelancers—an SEO agency blaming the website, a developer ignoring search intent, and a media buyer reporting empty impressions.
          </p>
          <p className="text-base text-slate-600 leading-relaxed">
            Ayush Media Works was founded to close that gap. Every account is staffed by practitioners who execute the work directly, communicate in plain language, and measure progress strictly by qualified leads, revenue, and retention.
          </p>
          <div className="grid grid-cols-2 gap-6 pt-6 border-t border-slate-200">
            <div>
              <div className="font-mono text-3xl font-semibold text-[#101B3D] tabular-nums">
                {settings.statsClients || '140+'}
              </div>
              <p className="text-xs text-slate-500 mt-1">Brands advised worldwide</p>
            </div>
            <div>
              <div className="font-mono text-3xl font-semibold text-[#7047EB] tabular-nums">
                {settings.statsRetention || '93%'}
              </div>
              <p className="text-xs text-slate-500 mt-1">Annual client retention</p>
            </div>
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-slate-200">
            <SmartImage
              src={GENERATED_IMAGES.aboutTeam}
              alt="Ayush Media Works leadership and strategy team"
              className="w-full h-full object-cover"
              fallbackLabel="About Ayush Media Works"
            />
          </div>
        </div>
      </section>

      <section className="bg-white border-y border-slate-200/80 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#101B3D] mb-10">
            Core Operating Principles
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                num: '01.',
                title: 'Zero Vanity Metrics',
                desc: 'We tie search rankings, ad clicks, and landing pages directly to qualified pipeline and sales conversations.',
              },
              {
                num: '02.',
                title: 'Clean Technical Foundations',
                desc: 'Fast load times, structured schema, accessible markup, and accurate conversion tracking come before heavy spend.',
              },
              {
                num: '03.',
                title: 'Full Client Ownership',
                desc: 'Every account, dataset, design file, and line of code belongs exclusively to your organization.',
              },
            ].map((p) => (
              <div key={p.num} className="pt-6 border-t border-slate-200">
                <div className="font-mono text-xs text-[#7047EB] mb-2">{p.num}</div>
                <h3 className="font-display text-lg font-bold text-[#101B3D] mb-2">{p.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-12">
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/contact');
              }}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#7047EB] rounded-lg hover:bg-[#5E38D6] transition-colors"
            >
              Start a Conversation
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

export function PortfolioPage({
  portfolio,
  onNavigate,
}: {
  portfolio: PortfolioItem[];
  onNavigate: (path: string) => void;
}) {
  const categories = ['All', ...Array.from(new Set(portfolio.map((p) => p.category)))];
  const [activeCategory, setActiveCategory] = useState('All');

  const filtered =
    activeCategory === 'All' ? portfolio : portfolio.filter((p) => p.category === activeCategory);

  return (
    <div>
      <section className="bg-[#101B3D] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <Breadcrumbs
            light
            onNavigate={onNavigate}
            items={[{ label: 'Home', path: '/' }, { label: 'Portfolio' }]}
          />
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight max-w-3xl mb-4">
            Case studies measured in revenue, leads, and search equity.
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Explore how Ayush Media Works pairs technical execution with disciplined creative direction.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="flex flex-wrap items-center gap-2 mb-10" role="tablist" aria-label="Filter case studies">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeCategory === cat
                  ? 'bg-[#101B3D] text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-[#101B3D]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="space-y-8">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-white border border-slate-200 rounded-xl overflow-hidden"
            >
              <div className="lg:col-span-5 bg-slate-100 min-h-[240px]">
                <SmartImage
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover"
                  fallbackLabel={item.client}
                />
              </div>
              <div className="lg:col-span-7 p-7 sm:p-9 flex flex-col justify-center">
                <div className="text-xs text-slate-500 mb-2">
                  <span>{item.client}</span>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span>{item.category}</span>
                </div>
                <h2 className="font-display text-2xl font-bold text-[#101B3D] mb-3">{item.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed mb-5">{item.summary}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 text-sm">
                  {item.challenge && (
                    <div>
                      <div className="font-semibold text-[#101B3D] mb-1">Challenge</div>
                      <p className="text-slate-600 leading-relaxed">{item.challenge}</p>
                    </div>
                  )}
                  {item.solution && (
                    <div>
                      <div className="font-semibold text-[#101B3D] mb-1">Solution</div>
                      <p className="text-slate-600 leading-relaxed">{item.solution}</p>
                    </div>
                  )}
                </div>
                <div className="pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="font-mono text-xl font-semibold text-[#7047EB] tabular-nums">
                      {item.metricHeadline}
                    </div>
                    {item.metricSubtext && (
                      <div className="text-xs text-slate-500">{item.metricSubtext}</div>
                    )}
                  </div>
                  <a
                    href="/contact"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/contact');
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101B3D] hover:text-[#7047EB] whitespace-nowrap shrink-0"
                  >
                    Discuss a similar project
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
