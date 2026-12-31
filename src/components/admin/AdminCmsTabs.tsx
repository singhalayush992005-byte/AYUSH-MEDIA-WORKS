import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import {
  adminDeleteBlog,
  adminDeleteMedia,
  adminDeletePortfolio,
  adminDeleteService,
  adminDeleteTestimonial,
  adminSaveBlog,
  adminSaveMedia,
  adminSavePortfolio,
  adminSaveService,
  adminSaveTestimonial,
} from '../../services/firestoreService';
import { sanitizeSafeUrl, slugifyText } from '../../utils/validation';
import { SmartImage } from '../SmartImage';
import type {
  BlogPost,
  MediaItem,
  PortfolioItem,
  ServiceItem,
  TestimonialItem,
} from '../../types/models';

export function BlogsTab({
  blogs,
  onReload,
  notify,
}: {
  blogs: BlogPost[];
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('SEO');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [authorName, setAuthorName] = useState('Ayush Singhal');
  const [coverImage, setCoverImage] = useState('');
  const [readTime, setReadTime] = useState('4 min read');
  const [published, setPublished] = useState(true);
  const [publishedAt, setPublishedAt] = useState(new Date().toISOString().split('T')[0]);
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const loadForEdit = (post?: BlogPost) => {
    setEditing(post || null);
    setTitle(post?.title || '');
    setSlug(post?.slug || '');
    setCategory(post?.category || 'SEO');
    setExcerpt(post?.excerpt || '');
    setContent(post?.content || '');
    setAuthorName(post?.authorName || 'Ayush Singhal');
    setCoverImage(post?.coverImage || '');
    setReadTime(post?.readTime || '4 min read');
    setPublished(post?.published ?? true);
    setPublishedAt(post?.publishedAt || new Date().toISOString().split('T')[0]);
    setSeoTitle(post?.seoTitle || '');
    setSeoDescription(post?.seoDescription || '');
  };

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    const resolvedSlug = slugifyText(slug || title);
    if (!title.trim() || !resolvedSlug || !excerpt.trim() || !content.trim()) {
      notify('Title, slug, excerpt, and content are required.', true);
      return;
    }
    setSaving(true);
    try {
      await adminSaveBlog({
        id: editing?.id || resolvedSlug,
        slug: resolvedSlug,
        title: title.trim(),
        category: category.trim() || 'SEO',
        excerpt: excerpt.trim(),
        content: content.trim(),
        authorName: authorName.trim() || 'Ayush Singhal',
        coverImage: sanitizeSafeUrl(coverImage),
        readTime: readTime.trim(),
        published,
        publishedAt,
        seoTitle: seoTitle.trim(),
        seoDescription: seoDescription.trim(),
      });
      await onReload();
      loadForEdit(undefined);
      notify(editing ? 'Blog article updated.' : 'Blog article published.');
    } catch {
      notify('Failed to save blog article.', true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#101B3D]">
            {editing ? 'Edit Article' : 'Create New Article'}
          </h2>
          {editing && (
            <button
              type="button"
              onClick={() => loadForEdit(undefined)}
              className="text-xs text-slate-500 hover:text-[#101B3D] cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            placeholder="Article title *"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (!editing) setSlug(slugifyText(e.target.value));
            }}
            className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <input
            placeholder="URL slug (auto-generated)"
            value={slug}
            onChange={(e) => setSlug(slugifyText(e.target.value))}
            className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg font-mono"
          />
          <input
            placeholder="Category (e.g. SEO, Paid Search)"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <input
            placeholder="Author name"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <input
            placeholder="Cover image URL (optional)"
            value={coverImage}
            onChange={(e) => setCoverImage(e.target.value)}
            className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="date"
              value={publishedAt}
              onChange={(e) => setPublishedAt(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <input
              placeholder="Read time"
              value={readTime}
              onChange={(e) => setReadTime(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
        </div>
        <textarea
          rows={2}
          placeholder="Short excerpt (1–2 sentences) *"
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
        />
        <textarea
          rows={5}
          placeholder="Article body content *"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            placeholder="SEO meta title (optional)"
            value={seoTitle}
            onChange={(e) => setSeoTitle(e.target.value)}
            className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <input
            placeholder="SEO meta description (optional)"
            value={seoDescription}
            onChange={(e) => setSeoDescription(e.target.value)}
            className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <label className="inline-flex items-center gap-2 text-sm text-[#101B3D]">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="accent-[#7047EB]"
            />
            Published (visible on public blog)
          </label>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold text-white bg-[#7047EB] rounded-lg hover:bg-[#5E38D6] disabled:opacity-60 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {saving ? 'Saving...' : editing ? 'Update Article' : 'Publish Article'}
          </button>
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs text-slate-500">
            <tr>
              <th className="px-5 py-3 font-medium">Title</th>
              <th className="px-5 py-3 font-medium">Category</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium">Date</th>
              <th className="px-5 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {blogs.map((b) => (
              <tr key={b.id}>
                <td className="px-5 py-3 font-medium text-[#101B3D] max-w-xs truncate">{b.title}</td>
                <td className="px-5 py-3 text-slate-600">{b.category}</td>
                <td className="px-5 py-3 text-slate-600">{b.published ? 'Published' : 'Draft'}</td>
                <td className="px-5 py-3 font-mono text-xs text-slate-500 tabular-nums">{b.publishedAt}</td>
                <td className="px-5 py-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    aria-label={`Edit ${b.title}`}
                    onClick={() => loadForEdit(b)}
                    className="p-1.5 text-slate-500 hover:text-[#7047EB] cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${b.title}`}
                    onClick={async () => {
                      await adminDeleteBlog(b.id);
                      await onReload();
                      notify('Article deleted.');
                    }}
                    className="p-1.5 text-slate-500 hover:text-rose-600 cursor-pointer ml-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ServicesTab({
  services,
  onReload,
  notify,
}: {
  services: ServiceItem[];
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [shortTitle, setShortTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [startingPrice, setStartingPrice] = useState('');
  const [timeline, setTimeline] = useState('');
  const [orderIndex, setOrderIndex] = useState(services.length + 1);
  const [featured, setFeatured] = useState(true);

  const selectService = (s?: ServiceItem) => {
    setEditingId(s?.id || null);
    setTitle(s?.title || '');
    setShortTitle(s?.shortTitle || '');
    setSlug(s?.slug || '');
    setTagline(s?.tagline || '');
    setDescription(s?.description || '');
    setStartingPrice(s?.startingPrice || '');
    setTimeline(s?.timeline || '');
    setOrderIndex(s?.orderIndex ?? services.length + 1);
    setFeatured(s?.featured ?? true);
  };

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    const resolvedSlug = slugifyText(slug || title);
    if (!title.trim() || !resolvedSlug || !tagline.trim() || !description.trim()) {
      notify('Title, slug, tagline, and description are required.', true);
      return;
    }
    try {
      await adminSaveService({
        id: editingId || resolvedSlug,
        slug: resolvedSlug,
        title: title.trim(),
        shortTitle: shortTitle.trim() || title.trim().slice(0, 20),
        tagline: tagline.trim(),
        description: description.trim(),
        startingPrice: startingPrice.trim(),
        timeline: timeline.trim(),
        orderIndex,
        featured,
      });
      await onReload();
      selectService(undefined);
      notify('Service saved.');
    } catch {
      notify('Failed to save service.', true);
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#101B3D]">
            {editingId ? 'Edit Service' : 'Add Service'}
          </h2>
          {editingId && (
            <button type="button" onClick={() => selectService(undefined)} className="text-xs text-slate-500 cursor-pointer">
              Cancel
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            placeholder="Service title *"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (!editingId) setSlug(slugifyText(e.target.value));
            }}
            className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <input
            placeholder="Short title"
            value={shortTitle}
            onChange={(e) => setShortTitle(e.target.value)}
            className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <input
            placeholder="Slug"
            value={slug}
            onChange={(e) => setSlug(slugifyText(e.target.value))}
            className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg font-mono"
          />
          <input
            placeholder="Starting price (e.g. From $850 / month)"
            value={startingPrice}
            onChange={(e) => setStartingPrice(e.target.value)}
            className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <input
            placeholder="Timeline (e.g. 90-day roadmap)"
            value={timeline}
            onChange={(e) => setTimeline(e.target.value)}
            className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <input
            type="number"
            placeholder="Order index"
            value={orderIndex}
            onChange={(e) => setOrderIndex(Number(e.target.value))}
            className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
          />
        </div>
        <input
          placeholder="Tagline *"
          value={tagline}
          onChange={(e) => setTagline(e.target.value)}
          className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
        />
        <textarea
          rows={3}
          placeholder="Full description *"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
        />
        <div className="flex items-center justify-between">
          <label className="inline-flex items-center gap-2 text-sm text-[#101B3D]">
            <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="accent-[#7047EB]" />
            Featured on homepage
          </label>
          <button type="submit" className="px-5 py-2 text-sm font-semibold text-white bg-[#7047EB] rounded-lg hover:bg-[#5E38D6] cursor-pointer">
            Save Service
          </button>
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {services.map((s) => (
          <div key={s.id} className="px-5 py-4 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-bold text-[#101B3D]">{s.title}</div>
              <div className="text-xs text-slate-500 mt-0.5">
                {s.startingPrice || 'Custom'} · {s.timeline || 'Flexible'} · /services/{s.slug}
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button type="button" aria-label={`Edit ${s.title}`} onClick={() => selectService(s)} className="p-2 text-slate-500 hover:text-[#7047EB] cursor-pointer">
                <Pencil className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label={`Delete ${s.title}`}
                onClick={async () => {
                  await adminDeleteService(s.id);
                  await onReload();
                  notify('Service deleted.');
                }}
                className="p-2 text-slate-500 hover:text-rose-600 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PortfolioTab({
  portfolio,
  onReload,
  notify,
}: {
  portfolio: PortfolioItem[];
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [client, setClient] = useState('');
  const [category, setCategory] = useState('SEO Services');
  const [summary, setSummary] = useState('');
  const [metricHeadline, setMetricHeadline] = useState('');
  const [metricSubtext, setMetricSubtext] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    const resolvedSlug = slugifyText(title);
    if (!title.trim() || !client.trim() || !summary.trim() || !metricHeadline.trim()) {
      notify('Title, client, summary, and headline metric are required.', true);
      return;
    }
    try {
      await adminSavePortfolio({
        id: editingId || resolvedSlug,
        slug: resolvedSlug,
        title: title.trim(),
        client: client.trim(),
        category: category.trim(),
        summary: summary.trim(),
        metricHeadline: metricHeadline.trim(),
        metricSubtext: metricSubtext.trim(),
        imageUrl: sanitizeSafeUrl(imageUrl),
        featured: true,
        orderIndex: portfolio.length + 1,
      });
      await onReload();
      setEditingId(null);
      setTitle('');
      setClient('');
      setSummary('');
      setMetricHeadline('');
      setMetricSubtext('');
      setImageUrl('');
      notify('Case study saved.');
    } catch {
      notify('Failed to save case study.', true);
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#101B3D]">
          {editingId ? 'Edit Case Study' : 'Add Case Study'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input placeholder="Case study title *" value={title} onChange={(e) => setTitle(e.target.value)} className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
          <input placeholder="Client name *" value={client} onChange={(e) => setClient(e.target.value)} className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
          <input placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
          <input placeholder="Headline metric (e.g. +140% Leads) *" value={metricHeadline} onChange={(e) => setMetricHeadline(e.target.value)} className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
          <input placeholder="Metric context (e.g. Over 6 months)" value={metricSubtext} onChange={(e) => setMetricSubtext(e.target.value)} className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
          <input placeholder="Image URL" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
        </div>
        <textarea rows={3} placeholder="Case study summary *" value={summary} onChange={(e) => setSummary(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
        <button type="submit" className="px-5 py-2 text-sm font-semibold text-white bg-[#7047EB] rounded-lg hover:bg-[#5E38D6] cursor-pointer">
          Save Case Study
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {portfolio.map((item) => (
          <div key={item.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
            <div className="aspect-[4/3] bg-slate-100">
              <SmartImage src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" fallbackLabel={item.client} />
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <div className="text-xs text-slate-500">{item.client} · {item.category}</div>
                <div className="text-sm font-bold text-[#101B3D] mt-1">{item.title}</div>
                <div className="font-mono text-xs text-[#7047EB] font-semibold mt-2">{item.metricHeadline}</div>
              </div>
              <div className="flex justify-end gap-1 mt-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  aria-label={`Edit ${item.title}`}
                  onClick={() => {
                    setEditingId(item.id);
                    setTitle(item.title);
                    setClient(item.client);
                    setCategory(item.category);
                    setSummary(item.summary);
                    setMetricHeadline(item.metricHeadline);
                    setMetricSubtext(item.metricSubtext || '');
                    setImageUrl(item.imageUrl || '');
                  }}
                  className="p-1.5 text-slate-500 hover:text-[#7047EB] cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${item.title}`}
                  onClick={async () => {
                    await adminDeletePortfolio(item.id);
                    await onReload();
                    notify('Case study deleted.');
                  }}
                  className="p-1.5 text-slate-500 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TestimonialsTab({
  testimonials,
  onReload,
  notify,
}: {
  testimonials: TestimonialItem[];
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [authorName, setAuthorName] = useState('');
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [quote, setQuote] = useState('');
  const [outcome, setOutcome] = useState('');
  const [rating, setRating] = useState(5);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!authorName.trim() || !role.trim() || !company.trim() || !quote.trim()) {
      notify('Name, role, company, and quote are required.', true);
      return;
    }
    try {
      await adminSaveTestimonial({
        id: '',
        authorName: authorName.trim(),
        role: role.trim(),
        company: company.trim(),
        quote: quote.trim(),
        outcome: outcome.trim(),
        rating,
        featured: true,
      });
      await onReload();
      setAuthorName('');
      setRole('');
      setCompany('');
      setQuote('');
      setOutcome('');
      notify('Testimonial added.');
    } catch {
      notify('Failed to add testimonial.', true);
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#101B3D]">Add Testimonial</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input placeholder="Client name *" value={authorName} onChange={(e) => setAuthorName(e.target.value)} className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
          <input placeholder="Role *" value={role} onChange={(e) => setRole(e.target.value)} className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
          <input placeholder="Company *" value={company} onChange={(e) => setCompany(e.target.value)} className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input placeholder="Measured outcome (optional)" value={outcome} onChange={(e) => setOutcome(e.target.value)} className="md:col-span-2 px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
          <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg">
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>{n} Stars</option>
            ))}
          </select>
        </div>
        <textarea rows={3} placeholder="Client quote *" value={quote} onChange={(e) => setQuote(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
        <button type="submit" className="px-5 py-2 text-sm font-semibold text-white bg-[#7047EB] rounded-lg hover:bg-[#5E38D6] cursor-pointer">
          Add Testimonial
        </button>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {testimonials.map((t) => (
          <div key={t.id} className="px-5 py-4 flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-[#101B3D]">“{t.quote}”</p>
              <div className="text-xs text-slate-500 mt-1.5">
                {t.authorName} · {t.role}, {t.company} {t.outcome ? `· ${t.outcome}` : ''}
              </div>
            </div>
            <button
              type="button"
              aria-label={`Delete testimonial by ${t.authorName}`}
              onClick={async () => {
                await adminDeleteTestimonial(t.id);
                await onReload();
                notify('Testimonial deleted.');
              }}
              className="p-2 text-slate-500 hover:text-rose-600 cursor-pointer shrink-0"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MediaTab({
  media,
  onReload,
  notify,
}: {
  media: MediaItem[];
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [altText, setAltText] = useState('');
  const [category, setCategory] = useState('General');

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    const safe = sanitizeSafeUrl(url);
    if (!title.trim() || !safe || !altText.trim()) {
      notify('Title, valid http/https or local path URL, and alt text are required.', true);
      return;
    }
    try {
      await adminSaveMedia({
        id: '',
        title: title.trim(),
        url: safe,
        altText: altText.trim(),
        category: category.trim(),
      });
      await onReload();
      setTitle('');
      setUrl('');
      setAltText('');
      notify('Media asset saved.');
    } catch {
      notify('Failed to save media asset.', true);
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#101B3D]">Add Media Asset</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input placeholder="Asset title *" value={title} onChange={(e) => setTitle(e.target.value)} className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
          <input placeholder="Image URL or /src/assets/... path *" value={url} onChange={(e) => setUrl(e.target.value)} className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
          <input placeholder="SEO Alt text *" value={altText} onChange={(e) => setAltText(e.target.value)} className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
          <input placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
        </div>
        <button type="submit" className="px-5 py-2 text-sm font-semibold text-white bg-[#7047EB] rounded-lg hover:bg-[#5E38D6] cursor-pointer">
          Register Media Asset
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {media.map((m) => (
          <div key={m.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="aspect-[4/3] bg-slate-100">
              <SmartImage src={m.url} alt={m.altText} className="w-full h-full object-cover" fallbackLabel={m.title} />
            </div>
            <div className="p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#101B3D] truncate">{m.title}</div>
                <div className="text-xs text-slate-500 truncate">{m.altText}</div>
              </div>
              <button
                type="button"
                aria-label={`Delete ${m.title}`}
                onClick={async () => {
                  await adminDeleteMedia(m.id);
                  await onReload();
                  notify('Media asset removed.');
                }}
                className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
