import { useState } from 'react';
import { ArrowLeft, ArrowRight, Star } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SmartImage } from '../components/SmartImage';
import type { BlogPost, TestimonialItem } from '../types/models';

export function BlogListPage({
  blogs,
  onNavigate,
}: {
  blogs: BlogPost[];
  onNavigate: (path: string) => void;
}) {
  const categories = ['All', ...Array.from(new Set(blogs.map((b) => b.category)))];
  const [activeCategory, setActiveCategory] = useState('All');

  const filtered =
    activeCategory === 'All' ? blogs : blogs.filter((b) => b.category === activeCategory);

  return (
    <div>
      <section className="bg-[#101B3D] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <Breadcrumbs
            light
            onNavigate={onNavigate}
            items={[{ label: 'Home', path: '/' }, { label: 'Blog' }]}
          />
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight max-w-3xl mb-4">
            Field notes on SEO, paid search, and conversion design.
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Actionable guides written directly by the strategists managing campaigns at Ayush Media Works.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="flex flex-wrap items-center gap-2 mb-10" role="tablist" aria-label="Filter articles">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                activeCategory === cat
                  ? 'bg-[#101B3D] text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-[#101B3D]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-500">
            No published articles in this category yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((post) => (
              <article
                key={post.id}
                className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
              >
                <a
                  href={`/blog/${post.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/blog/${post.slug}`);
                  }}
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
                    <h2 className="font-display text-lg font-bold text-[#101B3D] group-hover:text-[#7047EB] transition-colors mb-2 leading-snug">
                      <a
                        href={`/blog/${post.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/blog/${post.slug}`);
                        }}
                      >
                        {post.title}
                      </a>
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">{post.excerpt}</p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500">By {post.authorName}</span>
                    <a
                      href={`/blog/${post.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/blog/${post.slug}`);
                      }}
                      className="inline-flex items-center gap-1 font-semibold text-[#7047EB]"
                    >
                      Read
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export function BlogDetailPage({
  post,
  onNavigate,
}: {
  post: BlogPost;
  onNavigate: (path: string) => void;
}) {
  const paragraphs = post.content
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article>
      <section className="bg-[#101B3D] text-white py-14 lg:py-20">
        <div className="max-w-4xl mx-auto px-6">
          <Breadcrumbs
            light
            onNavigate={onNavigate}
            items={[
              { label: 'Home', path: '/' },
              { label: 'Blog', path: '/blog' },
              { label: post.category },
            ]}
          />
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#12C8D5] mb-3">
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
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight mb-5">
            {post.title}
          </h1>
          <p className="text-sm text-slate-300">By {post.authorName} · Ayush Media Works</p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-6 py-12 lg:py-16">
        {post.coverImage && (
          <div className="aspect-[16/9] rounded-xl overflow-hidden border border-slate-200 mb-10 bg-slate-100">
            <SmartImage
              src={post.coverImage}
              alt={post.title}
              className="w-full h-full object-cover"
              fallbackLabel={post.category}
            />
          </div>
        )}

        <div className="space-y-6 text-base text-slate-700 leading-[1.75] max-w-prose">
          <p className="text-lg font-medium text-[#101B3D] leading-relaxed">{post.excerpt}</p>
          {paragraphs.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        <div className="mt-14 pt-8 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <a
            href="/blog"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/blog');
            }}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101B3D] hover:text-[#7047EB]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to all articles
          </a>
          <a
            href="/contact"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/contact');
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#7047EB] rounded-lg hover:bg-[#5E38D6]"
          >
            Book a Strategy Call
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </section>
    </article>
  );
}

export function TestimonialsPage({
  testimonials,
  onNavigate,
}: {
  testimonials: TestimonialItem[];
  onNavigate: (path: string) => void;
}) {
  return (
    <div>
      <section className="bg-[#101B3D] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <Breadcrumbs
            light
            onNavigate={onNavigate}
            items={[{ label: 'Home', path: '/' }, { label: 'Testimonials' }]}
          />
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight max-w-3xl mb-4">
            What our clients say after working with us.
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Direct feedback from founders, VPs of Marketing, and brand directors across digital growth engagements.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <figure
              key={t.id}
              className="bg-white border border-slate-200 rounded-xl p-7 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-1 text-[#7047EB] mb-4" aria-label={`${t.rating} out of 5 stars`}>
                  {Array.from({ length: Math.min(5, Math.max(1, t.rating)) }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" aria-hidden="true" />
                  ))}
                </div>
                <blockquote className="text-sm sm:text-base text-[#101B3D] leading-relaxed mb-6">
                  “{t.quote}”
                </blockquote>
              </div>
              <figcaption className="pt-4 border-t border-slate-100">
                <div className="text-sm font-semibold text-[#101B3D]">{t.authorName}</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {t.role}, {t.company}
                </div>
                {(t.serviceUsed || t.outcome) && (
                  <div className="text-xs text-[#0E9EAA] font-medium mt-2">
                    {t.outcome || t.serviceUsed}
                  </div>
                )}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
