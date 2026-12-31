import { ArrowRight, Check } from 'lucide-react';
import { LeadForm } from '../components/LeadForm';
import { SmartImage } from '../components/SmartImage';
import { GENERATED_IMAGES } from '../data/seedData';
import type {
  BlogPost,
  PortfolioItem,
  ServiceItem,
  SiteSettings,
  TestimonialItem,
} from '../types/models';

interface HomePageProps {
  settings: SiteSettings;
  services: ServiceItem[];
  portfolio: PortfolioItem[];
  blogs: BlogPost[];
  testimonials: TestimonialItem[];
  onNavigate: (path: string) => void;
  onOpenAssistant: () => void;
}

export function HomePage({
  settings,
  services,
  portfolio,
  blogs,
  testimonials,
  onNavigate,
  onOpenAssistant,
}: HomePageProps) {
  const linkNav = (path: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="bg-[#101B3D] text-white">
        <div className="max-w-7xl mx-auto px-6 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium tracking-wide text-[#12C8D5] mb-4">
                Digital Marketing Agency · New Delhi &amp; Global
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[1.08] tracking-tight text-white mb-6">
                {settings.heroHeadline || 'Performance marketing, built on clean data and sharp design.'}
              </h1>
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl mb-8">
                {settings.heroSubheadline ||
                  'Ayush Media Works helps ambitious businesses grow qualified traffic, lower acquisition costs, and turn website visitors into lasting revenue.'}
              </p>
              <div className="flex flex-wrap items-center gap-5">
                <a
                  href="/contact"
                  onClick={linkNav('/contact')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#7047EB] rounded-lg hover:bg-[#5E38D6] transition-colors whitespace-nowrap shrink-0"
                >
                  Schedule Discovery Call
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href="/portfolio"
                  onClick={linkNav('/portfolio')}
                  className="inline-flex items-center gap-1.5 py-1.5 text-sm font-medium text-slate-200 hover:text-white border-b border-white/30 hover:border-[#12C8D5] transition-colors whitespace-nowrap shrink-0"
                >
                  View Case Studies
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] sm:min-h-[360px] rounded-xl overflow-hidden border border-white/10 bg-[#172554]">
                <SmartImage
                  src={GENERATED_IMAGES.heroStudio}
                  alt="Ayush Media Works modern digital marketing studio at twilight"
                  className="w-full h-full object-cover"
                  fallbackLabel="Ayush Media Works Studio"
                />
              </div>
            </div>
          </div>

          {/* Full-width 4-column Statistics Strip below hero split */}
          <div className="mt-14 pt-10 border-t border-white/15 grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <div className="font-mono text-3xl font-semibold text-white tabular-nums">
                {settings.statsClients || '140+'}
              </div>
              <p className="text-xs text-slate-300 mt-1">Businesses served across SaaS, retail &amp; services</p>
            </div>
            <div>
              <div className="font-mono text-3xl font-semibold text-white tabular-nums">
                {settings.statsCampaigns || '480+'}
              </div>
              <p className="text-xs text-slate-300 mt-1">Search, social, and web campaigns launched</p>
            </div>
            <div>
              <div className="font-mono text-3xl font-semibold text-[#12C8D5] tabular-nums">
                {settings.statsRetention || '93%'}
              </div>
              <p className="text-xs text-slate-300 mt-1">Annual client retention across retainers</p>
            </div>
            <div>
              <div className="font-mono text-3xl font-semibold text-white tabular-nums">
                {settings.statsRoas || '4.6x'}
              </div>
              <p className="text-xs text-slate-300 mt-1">Average tracked return on paid search spend</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Core Services Asymmetric Bento Grid */}
      <section className="max-w-7xl mx-auto px-6 py-20 lg:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#7047EB] mb-2">Core Capabilities</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#101B3D]">
              Six specialized disciplines under one accountable roof.
            </h2>
          </div>
          <a
            href="/services"
            onClick={linkNav('/services')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101B3D] hover:text-[#7047EB] transition-colors whitespace-nowrap shrink-0"
          >
            Compare all services
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
          {services.map((svc, idx) => {
            const spanClass =
              idx === 0 || idx === 3
                ? 'md:col-span-4'
                : idx === 1 || idx === 2
                  ? 'md:col-span-2'
                  : 'md:col-span-3';
            return (
              <a
                key={svc.slug}
                href={`/services/${svc.slug}`}
                onClick={linkNav(`/services/${svc.slug}`)}
                className={`${spanClass} group flex flex-col justify-between bg-white border border-slate-200 rounded-xl p-7 hover:border-[#7047EB]/60 transition-colors`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      0{idx + 1}.
                    </span>
                    {svc.startingPrice && (
                      <span className="text-xs text-slate-500 tabular-nums">{svc.startingPrice}</span>
                    )}
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#101B3D] group-hover:text-[#7047EB] transition-colors mb-2.5">
                    {svc.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed max-w-xl">{svc.tagline}</p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#101B3D]">
                  <span>{svc.timeline || 'Custom roadmap'}</span>
                  <span className="inline-flex items-center gap-1 text-[#7047EB]">
                    Learn more
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* 3. About & Why Choose Us */}
      <section className="bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              <SmartImage
                src={GENERATED_IMAGES.aboutTeam}
                alt="Ayush Media Works strategists collaborating on campaign architecture"
                className="w-full h-full object-cover"
                fallbackLabel="Strategy & Creative Team"
              />
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-wide text-[#7047EB] mb-2">Why Choose Us</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#101B3D] mb-5">
              Senior strategists who tie every click directly to pipeline.
            </h2>
            <p className="text-base text-slate-600 leading-relaxed mb-8">
              We skip bloated retainers and vanity impression reports. Every engagement pairs technical SEO engineers, performance media buyers, and product-minded designers around clear monthly revenue targets.
            </p>
            <ul className="space-y-4 mb-8">
              {[
                {
                  title: 'Full Ownership & Transparent Reporting',
                  desc: 'Your ad accounts, analytics properties, codebases, and brand files stay 100% in your name.',
                },
                {
                  title: 'Conversion & Core Web Vitals First',
                  desc: 'Traffic only pays off when landing pages load fast and explain your offer without friction.',
                },
                {
                  title: 'AI-Assisted Research, Human Strategy',
                  desc: 'We accelerate technical audits and content workflows with modern tooling while keeping decisions senior-led.',
                },
              ].map((item) => (
                <li key={item.title} className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#12C8D5]/15 text-[#0E9EAA] shrink-0">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-[#101B3D]">{item.title}</div>
                    <p className="text-sm text-slate-600 mt-0.5">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="/about"
                onClick={linkNav('/about')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7047EB] hover:text-[#101B3D] transition-colors"
              >
                About Ayush Media Works
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={onOpenAssistant}
                className="text-sm font-medium text-slate-600 hover:text-[#101B3D] border-b border-slate-300 pb-0.5 cursor-pointer"
              >
                Ask AMW Smart Assistant
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Work Process */}
      <section className="bg-[#101B3D] text-white">
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-24">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-medium tracking-wide text-[#12C8D5] mb-2">How We Work</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              A four-step operating rhythm built for compounding results.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                num: '01',
                title: 'Diagnostic Audit',
                desc: 'We inspect technical SEO health, ad waste, analytics gaps, and messaging friction against top competitors.',
              },
              {
                num: '02',
                title: 'Growth Blueprint',
                desc: 'We prioritize the highest-leverage pages, campaigns, and creative tests inside a clear 90-day roadmap.',
              },
              {
                num: '03',
                title: 'Focused Execution',
                desc: 'Our designers, writers, and media specialists ship weekly improvements without waiting on slow committees.',
              },
              {
                num: '04',
                title: 'Attribution & Scale',
                desc: 'Every month ends with plain-language reporting connecting spend, rankings, and qualified lead volume.',
              },
            ].map((step) => (
              <div key={step.num} className="pt-6 border-t border-white/20">
                <div className="font-mono text-sm text-[#12C8D5] tabular-nums mb-3">{step.num}.</div>
                <h3 className="font-display text-lg font-bold text-white mb-2">{step.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Portfolio Case Studies */}
      <section className="max-w-7xl mx-auto px-6 py-20 lg:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#7047EB] mb-2">Selected Work</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#101B3D]">
              Measurable outcomes across search, web, and brand systems.
            </h2>
          </div>
          <a
            href="/portfolio"
            onClick={linkNav('/portfolio')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101B3D] hover:text-[#7047EB] transition-colors whitespace-nowrap shrink-0"
          >
            See full portfolio
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {portfolio.slice(0, 3).map((item) => (
            <article
              key={item.id}
              className="flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden"
            >
              <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                <SmartImage
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover"
                  fallbackLabel={item.client}
                />
              </div>
              <div className="p-6 flex flex-col flex-1 justify-between">
                <div>
                  <div className="text-xs text-slate-500 mb-2">
                    <span>{item.client}</span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span>{item.category}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#101B3D] mb-2 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-5">{item.summary}</p>
                </div>
                <div className="pt-4 border-t border-slate-100">
                  <div className="font-mono text-lg font-semibold text-[#7047EB] tabular-nums">
                    {item.metricHeadline}
                  </div>
                  {item.metricSubtext && (
                    <p className="text-xs text-slate-500 mt-0.5">{item.metricSubtext}</p>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 6. Client Testimonials */}
      <section className="bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-wide text-[#7047EB] mb-2">Client Feedback</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#101B3D]">
                Trusted by marketing leaders and founders.
              </h2>
            </div>
            <a
              href="/testimonials"
              onClick={linkNav('/testimonials')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101B3D] hover:text-[#7047EB] transition-colors whitespace-nowrap shrink-0"
            >
              Read all testimonials
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.slice(0, 3).map((t) => (
              <figure key={t.id} className="flex flex-col justify-between pt-6 border-t border-slate-200">
                <blockquote className="text-sm sm:text-base text-[#101B3D] leading-relaxed mb-6">
                  “{t.quote}”
                </blockquote>
                <figcaption>
                  <div className="text-sm font-semibold text-[#101B3D]">{t.authorName}</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {t.role}, {t.company}
                  </div>
                  {t.outcome && (
                    <div className="font-mono text-xs text-[#0E9EAA] font-medium mt-2 tabular-nums">
                      {t.outcome}
                    </div>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Latest Blog Articles */}
      <section className="max-w-7xl mx-auto px-6 py-20 lg:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#7047EB] mb-2">Insights</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#101B3D]">
              Practical playbooks from our strategy desk.
            </h2>
          </div>
          <a
            href="/blog"
            onClick={linkNav('/blog')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101B3D] hover:text-[#7047EB] transition-colors whitespace-nowrap shrink-0"
          >
            Browse all articles
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {blogs.slice(0, 3).map((post) => (
            <article
              key={post.id}
              className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
            >
              <a
                href={`/blog/${post.slug}`}
                onClick={linkNav(`/blog/${post.slug}`)}
                className="block aspect-[4/3] overflow-hidden bg-slate-100"
              >
                <SmartImage
                  src={post.coverImage}
                  alt={post.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  fallbackLabel={post.category}
                />
              </a>
              <div className="p-6 flex flex-col flex-1 justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2.5">
                    <span>{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{post.publishedAt}</span>
                    {post.readTime && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{post.readTime}</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#101B3D] group-hover:text-[#7047EB] transition-colors mb-2 leading-snug">
                    <a href={`/blog/${post.slug}`} onClick={linkNav(`/blog/${post.slug}`)}>
                      {post.title}
                    </a>
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{post.excerpt}</p>
                </div>
                <a
                  href={`/blog/${post.slug}`}
                  onClick={linkNav(`/blog/${post.slug}`)}
                  className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[#7047EB]"
                >
                  Read article
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 8. Contact / Consultation Section */}
      <section className="bg-[#101B3D] text-white">
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-wide text-[#12C8D5] mb-3">Start a Conversation</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white mb-4">
              Request a practical audit and growth plan.
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-8">
              Share your website and top priority. We will reply within one business day with specific observations—not a generic sales pitch.
            </p>
            <div className="space-y-3 text-sm text-slate-300 pt-6 border-t border-white/15">
              <div><strong className="text-white font-semibold">Email:</strong> {settings.contactEmail}</div>
              {settings.contactPhone && (
                <div><strong className="text-white font-semibold">Phone:</strong> {settings.contactPhone}</div>
              )}
              {settings.address && (
                <div><strong className="text-white font-semibold">Office:</strong> {settings.address}</div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white/5 border border-white/15 rounded-xl p-6 sm:p-8">
            <LeadForm
              services={services}
              source="consultation"
              submitLabel="Book Free Consultation"
              darkSurface
            />
          </div>
        </div>
      </section>
    </div>
  );
}
