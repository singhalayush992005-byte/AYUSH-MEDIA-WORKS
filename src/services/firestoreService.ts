import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  DEFAULT_BLOGS,
  DEFAULT_CATEGORIES,
  DEFAULT_KNOWLEDGE_BASE,
  DEFAULT_MEDIA,
  DEFAULT_PORTFOLIO,
  DEFAULT_SEO_SETTINGS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_STORE_PRODUCTS,
  DEFAULT_TESTIMONIALS,
} from '../data/seedData';
import type {
  AdminUser,
  AiKnowledgeDoc,
  AiSettings,
  AnalyticsEvent,
  BlogPost,
  CategoryItem,
  ChatSession,
  ContactMessage,
  Lead,
  MediaItem,
  PortfolioItem,
  SeoSetting,
  ServiceItem,
  SiteSettings,
  StoreOrder,
  StoreOrderItem,
  StoreOrderStatus,
  StoreProduct,
  TestimonialItem,
} from '../types/models';

function createSafeId(prefix: string): string {
  const random =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : `${Date.now()}${Math.floor(Math.random() * 10000)}`;
  return `${prefix}-${random}`.slice(0, 120);
}

// ---------- Public Content Loaders (bounded queries, graceful fallback) ----------

export async function fetchSiteSettings(): Promise<SiteSettings> {
  try {
    const snap = await getDoc(doc(db, 'siteSettings', 'main'));
    if (snap.exists()) {
      return { id: snap.id, ...(snap.data() as Omit<SiteSettings, 'id'>) };
    }
    return DEFAULT_SITE_SETTINGS;
  } catch (error) {
    console.warn('Using default site settings:', error);
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function fetchServices(): Promise<ServiceItem[]> {
  try {
    const q = query(collection(db, 'services'), orderBy('orderIndex', 'asc'), limit(30));
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_SERVICES;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) }));
  } catch (error) {
    console.warn('Using default services:', error);
    return DEFAULT_SERVICES;
  }
}

export async function fetchPortfolio(): Promise<PortfolioItem[]> {
  try {
    const q = query(collection(db, 'portfolio'), orderBy('orderIndex', 'asc'), limit(30));
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_PORTFOLIO;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PortfolioItem, 'id'>) }));
  } catch (error) {
    console.warn('Using default portfolio:', error);
    return DEFAULT_PORTFOLIO;
  }
}

export async function fetchPublishedBlogs(): Promise<BlogPost[]> {
  try {
    const q = query(
      collection(db, 'blogs'),
      where('published', '==', true),
      limit(30),
    );
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_BLOGS;
    const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BlogPost, 'id'>) }));
    return rows.sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
  } catch (error) {
    console.warn('Using default blogs:', error);
    return DEFAULT_BLOGS;
  }
}

export async function fetchTestimonials(): Promise<TestimonialItem[]> {
  try {
    const q = query(collection(db, 'testimonials'), limit(30));
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_TESTIMONIALS;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TestimonialItem, 'id'>) }));
  } catch (error) {
    console.warn('Using default testimonials:', error);
    return DEFAULT_TESTIMONIALS;
  }
}

export async function fetchApprovedKnowledge(): Promise<AiKnowledgeDoc[]> {
  try {
    const q = query(
      collection(db, 'aiKnowledge'),
      where('approved', '==', true),
      limit(30),
    );
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_KNOWLEDGE_BASE;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AiKnowledgeDoc, 'id'>) }));
  } catch (error) {
    console.warn('Using default knowledge base:', error);
    return DEFAULT_KNOWLEDGE_BASE;
  }
}

export async function fetchSeoSettings(): Promise<SeoSetting[]> {
  try {
    const q = query(collection(db, 'seoSettings'), limit(40));
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_SEO_SETTINGS;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SeoSetting, 'id'>) }));
  } catch (error) {
    console.warn('Using default SEO settings:', error);
    return DEFAULT_SEO_SETTINGS;
  }
}

export async function fetchMediaLibrary(): Promise<MediaItem[]> {
  try {
    const q = query(collection(db, 'media'), limit(50));
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_MEDIA;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MediaItem, 'id'>) }));
  } catch (error) {
    console.warn('Using default media:', error);
    return DEFAULT_MEDIA;
  }
}

// ---------- Public Submissions (Validated strictly against Firestore Rules) ----------

export async function submitLead(payload: {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  serviceInterest: string;
  budget?: string;
  message: string;
  source: 'contact_form' | 'ai_assistant' | 'consultation';
}): Promise<string> {
  const id = createSafeId('lead');
  const path = `leads/${id}`;
  try {
    await setDoc(doc(db, 'leads', id), {
      name: payload.name.trim().slice(0, 120),
      email: payload.email.trim().slice(0, 200),
      ...(payload.phone?.trim() ? { phone: payload.phone.trim().slice(0, 40) } : {}),
      ...(payload.company?.trim() ? { company: payload.company.trim().slice(0, 120) } : {}),
      serviceInterest: payload.serviceInterest.trim().slice(0, 120),
      ...(payload.budget?.trim() ? { budget: payload.budget.trim().slice(0, 80) } : {}),
      message: payload.message.trim().slice(0, 2000),
      source: payload.source,
      status: 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitContactMessage(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<string> {
  const id = createSafeId('msg');
  const path = `contactMessages/${id}`;
  try {
    await setDoc(doc(db, 'contactMessages', id), {
      name: payload.name.trim().slice(0, 120),
      email: payload.email.trim().slice(0, 200),
      subject: payload.subject.trim().slice(0, 180),
      message: payload.message.trim().slice(0, 2000),
      status: 'unread',
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function recordPageView(pagePath: string, pageTitle: string): Promise<void> {
  const id = createSafeId('pv');
  try {
    await setDoc(doc(db, 'analyticsEvents', id), {
      path: pagePath.slice(0, 200),
      pageTitle: pageTitle.slice(0, 180),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking analytics logging
  }
}

export async function logChatTurn(
  sessionId: string,
  role: 'user' | 'assistant',
  content: string,
  isNewSession: boolean,
  leadCaptured = false,
): Promise<void> {
  try {
    const safeSessionId = sessionId.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 80) || createSafeId('chat');
    if (isNewSession) {
      await setDoc(doc(db, 'chatSessions', safeSessionId), {
        visitorLabel: `Visitor ${safeSessionId.slice(-6)}`,
        lastMessagePreview: content.slice(0, 280),
        leadCaptured: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'chatSessions', safeSessionId), {
        lastMessagePreview: content.slice(0, 280),
        leadCaptured,
        updatedAt: serverTimestamp(),
      });
    }
    const msgId = createSafeId('m');
    await setDoc(doc(db, 'chatSessions', safeSessionId, 'messages', msgId), {
      role,
      content: content.slice(0, 3900),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking session log
  }
}

// ---------- Admin Data Fetchers & CRUD ----------

export async function adminFetchAllLeads(): Promise<Lead[]> {
  try {
    const q = query(collection(db, 'leads'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Lead, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'leads');
  }
}

export async function adminUpdateLead(id: string, updates: Partial<Pick<Lead, 'status' | 'notes'>>): Promise<void> {
  try {
    await updateDoc(doc(db, 'leads', id), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `leads/${id}`);
  }
}

export async function adminDeleteLead(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'leads', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `leads/${id}`);
  }
}

export async function adminFetchContactMessages(): Promise<ContactMessage[]> {
  try {
    const q = query(collection(db, 'contactMessages'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContactMessage, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'contactMessages');
  }
}

export async function adminUpdateMessageStatus(
  id: string,
  status: ContactMessage['status'],
): Promise<void> {
  try {
    await updateDoc(doc(db, 'contactMessages', id), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `contactMessages/${id}`);
  }
}

export async function adminFetchAllBlogs(): Promise<BlogPost[]> {
  try {
    const q = query(collection(db, 'blogs'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BlogPost, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'blogs');
  }
}

export async function adminSaveBlog(post: Omit<BlogPost, 'updatedAt'>): Promise<void> {
  const id = post.id || post.slug;
  try {
    await setDoc(doc(db, 'blogs', id), {
      slug: post.slug.slice(0, 120),
      title: post.title.slice(0, 180),
      category: post.category.slice(0, 60),
      excerpt: post.excerpt.slice(0, 400),
      content: post.content.slice(0, 20000),
      authorName: post.authorName.slice(0, 80),
      coverImage: (post.coverImage || '').slice(0, 500),
      readTime: (post.readTime || '4 min read').slice(0, 40),
      published: Boolean(post.published),
      publishedAt: (post.publishedAt || new Date().toISOString().split('T')[0]).slice(0, 40),
      seoTitle: (post.seoTitle || '').slice(0, 120),
      seoDescription: (post.seoDescription || '').slice(0, 220),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `blogs/${id}`);
  }
}

export async function adminDeleteBlog(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'blogs', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `blogs/${id}`);
  }
}

export async function adminSaveService(service: Omit<ServiceItem, 'updatedAt'>): Promise<void> {
  const id = service.id || service.slug;
  try {
    await setDoc(doc(db, 'services', id), {
      slug: service.slug.slice(0, 80),
      title: service.title.slice(0, 120),
      shortTitle: service.shortTitle.slice(0, 60),
      tagline: service.tagline.slice(0, 200),
      description: service.description.slice(0, 3000),
      startingPrice: (service.startingPrice || '').slice(0, 80),
      timeline: (service.timeline || '').slice(0, 80),
      seoTitle: (service.seoTitle || '').slice(0, 120),
      seoDescription: (service.seoDescription || '').slice(0, 220),
      orderIndex: Number(service.orderIndex) || 1,
      featured: Boolean(service.featured),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `services/${id}`);
  }
}

export async function adminDeleteService(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'services', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `services/${id}`);
  }
}

export async function adminSavePortfolio(item: Omit<PortfolioItem, 'updatedAt'>): Promise<void> {
  const id = item.id || item.slug;
  try {
    await setDoc(doc(db, 'portfolio', id), {
      slug: item.slug.slice(0, 100),
      title: item.title.slice(0, 160),
      client: item.client.slice(0, 120),
      category: item.category.slice(0, 80),
      summary: item.summary.slice(0, 600),
      challenge: (item.challenge || '').slice(0, 2000),
      solution: (item.solution || '').slice(0, 2000),
      metricHeadline: item.metricHeadline.slice(0, 80),
      metricSubtext: (item.metricSubtext || '').slice(0, 160),
      imageUrl: (item.imageUrl || '').slice(0, 500),
      featured: Boolean(item.featured),
      orderIndex: Number(item.orderIndex) || 1,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `portfolio/${id}`);
  }
}

export async function adminDeletePortfolio(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'portfolio', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `portfolio/${id}`);
  }
}

export async function adminSaveTestimonial(item: Omit<TestimonialItem, 'updatedAt'>): Promise<void> {
  const id = item.id || createSafeId('test');
  try {
    await setDoc(doc(db, 'testimonials', id), {
      authorName: item.authorName.slice(0, 100),
      role: item.role.slice(0, 100),
      company: item.company.slice(0, 120),
      quote: item.quote.slice(0, 1000),
      serviceUsed: (item.serviceUsed || '').slice(0, 100),
      outcome: (item.outcome || '').slice(0, 160),
      rating: Math.min(5, Math.max(1, Number(item.rating) || 5)),
      featured: Boolean(item.featured),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `testimonials/${id}`);
  }
}

export async function adminDeleteTestimonial(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'testimonials', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `testimonials/${id}`);
  }
}

export async function adminSaveMedia(item: Omit<MediaItem, 'updatedAt'>): Promise<void> {
  const id = item.id || createSafeId('media');
  try {
    await setDoc(doc(db, 'media', id), {
      title: item.title.slice(0, 120),
      url: item.url.slice(0, 500),
      altText: item.altText.slice(0, 240),
      category: (item.category || 'General').slice(0, 60),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `media/${id}`);
  }
}

export async function adminDeleteMedia(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'media', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `media/${id}`);
  }
}

export async function adminFetchAllKnowledge(): Promise<AiKnowledgeDoc[]> {
  try {
    const q = query(collection(db, 'aiKnowledge'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AiKnowledgeDoc, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'aiKnowledge');
  }
}

export async function adminSaveKnowledge(entry: Omit<AiKnowledgeDoc, 'updatedAt'>): Promise<void> {
  const id = entry.id || createSafeId('kb');
  try {
    await setDoc(doc(db, 'aiKnowledge', id), {
      title: entry.title.slice(0, 180),
      category: entry.category.slice(0, 60),
      content: entry.content.slice(0, 8000),
      sourceUrl: (entry.sourceUrl || '').slice(0, 300),
      approved: Boolean(entry.approved),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `aiKnowledge/${id}`);
  }
}

export async function adminDeleteKnowledge(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'aiKnowledge', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `aiKnowledge/${id}`);
  }
}

export async function adminFetchAiSettings(): Promise<AiSettings> {
  try {
    const snap = await getDoc(doc(db, 'aiSettings', 'main'));
    if (snap.exists()) {
      return { id: snap.id, ...(snap.data() as Omit<AiSettings, 'id'>) };
    }
    return {
      id: 'main',
      assistantName: 'AMW Smart Assistant',
      greeting:
        'Hello! I am AMW Smart Assistant. Ask me about our SEO, Google Ads, web design, pricing ranges, or request a tailored consultation.',
      customInstructions:
        'Answer strictly from approved Ayush Media Works knowledge. Never invent pricing, reviews, or unconfirmed guarantees.',
      leadCaptureEnabled: true,
      escalationEmail: 'hello@ayushmediaworks.com',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'aiSettings/main');
  }
}

export async function adminSaveAiSettings(settings: Omit<AiSettings, 'id' | 'updatedAt'>): Promise<void> {
  try {
    await setDoc(doc(db, 'aiSettings', 'main'), {
      assistantName: settings.assistantName.slice(0, 80),
      greeting: settings.greeting.slice(0, 400),
      customInstructions: (settings.customInstructions || '').slice(0, 4000),
      leadCaptureEnabled: Boolean(settings.leadCaptureEnabled),
      escalationEmail: (settings.escalationEmail || '').slice(0, 200),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'aiSettings/main');
  }
}

export async function adminSaveSeoSetting(setting: Omit<SeoSetting, 'updatedAt'>): Promise<void> {
  const id = setting.id || setting.pageKey;
  try {
    await setDoc(doc(db, 'seoSettings', id), {
      pageKey: setting.pageKey.slice(0, 80),
      path: setting.path.slice(0, 200),
      title: setting.title.slice(0, 120),
      description: setting.description.slice(0, 240),
      canonicalUrl: (setting.canonicalUrl || '').slice(0, 300),
      ga4MeasurementId: (setting.ga4MeasurementId || '').slice(0, 40),
      gscVerificationCode: (setting.gscVerificationCode || '').slice(0, 120),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `seoSettings/${id}`);
  }
}

export async function adminSaveSiteSettings(settings: Omit<SiteSettings, 'id' | 'updatedAt'>): Promise<void> {
  try {
    await setDoc(doc(db, 'siteSettings', 'main'), {
      brandName: settings.brandName.slice(0, 100),
      domain: settings.domain.slice(0, 120),
      contactEmail: settings.contactEmail.slice(0, 200),
      contactPhone: (settings.contactPhone || '').slice(0, 60),
      address: (settings.address || '').slice(0, 300),
      heroHeadline: (settings.heroHeadline || '').slice(0, 180),
      heroSubheadline: (settings.heroSubheadline || '').slice(0, 400),
      statsClients: (settings.statsClients || '').slice(0, 40),
      statsCampaigns: (settings.statsCampaigns || '').slice(0, 40),
      statsRetention: (settings.statsRetention || '').slice(0, 40),
      statsRoas: (settings.statsRoas || '').slice(0, 40),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteSettings/main');
  }
}

export async function adminFetchChatSessions(): Promise<ChatSession[]> {
  try {
    const q = query(collection(db, 'chatSessions'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ChatSession, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'chatSessions');
  }
}

export async function adminFetchAnalyticsEvents(): Promise<AnalyticsEvent[]> {
  try {
    const q = query(collection(db, 'analyticsEvents'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AnalyticsEvent, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'analyticsEvents');
  }
}

export async function adminFetchAdmins(): Promise<AdminUser[]> {
  try {
    const q = query(collection(db, 'admins'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AdminUser, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admins');
  }
}

export async function adminSaveAdminRole(entry: {
  uid: string;
  email: string;
  displayName: string;
  role: AdminUser['role'];
}): Promise<void> {
  try {
    const ref = doc(db, 'admins', entry.uid);
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        email: entry.email.slice(0, 200),
        displayName: entry.displayName.slice(0, 120),
        role: entry.role,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid: entry.uid.slice(0, 128),
        email: entry.email.slice(0, 200),
        displayName: entry.displayName.slice(0, 120),
        role: entry.role,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `admins/${entry.uid}`);
  }
}

export async function adminDeleteAdmin(uid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admins/${uid}`);
  }
}

export async function adminSeedDatabaseDefaults(): Promise<void> {
  try {
    const batch = writeBatch(db);

    batch.set(doc(db, 'siteSettings', 'main'), {
      brandName: DEFAULT_SITE_SETTINGS.brandName,
      domain: DEFAULT_SITE_SETTINGS.domain,
      contactEmail: DEFAULT_SITE_SETTINGS.contactEmail,
      contactPhone: DEFAULT_SITE_SETTINGS.contactPhone,
      address: DEFAULT_SITE_SETTINGS.address,
      heroHeadline: DEFAULT_SITE_SETTINGS.heroHeadline,
      heroSubheadline: DEFAULT_SITE_SETTINGS.heroSubheadline,
      statsClients: DEFAULT_SITE_SETTINGS.statsClients,
      statsCampaigns: DEFAULT_SITE_SETTINGS.statsCampaigns,
      statsRetention: DEFAULT_SITE_SETTINGS.statsRetention,
      statsRoas: DEFAULT_SITE_SETTINGS.statsRoas,
      updatedAt: serverTimestamp(),
    });

    for (const svc of DEFAULT_SERVICES) {
      batch.set(doc(db, 'services', svc.id), {
        slug: svc.slug,
        title: svc.title,
        shortTitle: svc.shortTitle,
        tagline: svc.tagline,
        description: svc.description,
        startingPrice: svc.startingPrice,
        timeline: svc.timeline,
        seoTitle: svc.seoTitle,
        seoDescription: svc.seoDescription,
        orderIndex: svc.orderIndex,
        featured: svc.featured,
        updatedAt: serverTimestamp(),
      });
    }

    for (const port of DEFAULT_PORTFOLIO) {
      batch.set(doc(db, 'portfolio', port.id), {
        slug: port.slug,
        title: port.title,
        client: port.client,
        category: port.category,
        summary: port.summary,
        challenge: port.challenge,
        solution: port.solution,
        metricHeadline: port.metricHeadline,
        metricSubtext: port.metricSubtext,
        imageUrl: port.imageUrl,
        featured: port.featured,
        orderIndex: port.orderIndex,
        updatedAt: serverTimestamp(),
      });
    }

    for (const blog of DEFAULT_BLOGS) {
      batch.set(doc(db, 'blogs', blog.id), {
        slug: blog.slug,
        title: blog.title,
        category: blog.category,
        excerpt: blog.excerpt,
        content: blog.content,
        authorName: blog.authorName,
        coverImage: blog.coverImage,
        readTime: blog.readTime,
        published: blog.published,
        publishedAt: blog.publishedAt,
        seoTitle: blog.seoTitle,
        seoDescription: blog.seoDescription,
        updatedAt: serverTimestamp(),
      });
    }

    for (const t of DEFAULT_TESTIMONIALS) {
      batch.set(doc(db, 'testimonials', t.id), {
        authorName: t.authorName,
        role: t.role,
        company: t.company,
        quote: t.quote,
        serviceUsed: t.serviceUsed,
        outcome: t.outcome,
        rating: t.rating,
        featured: t.featured,
        updatedAt: serverTimestamp(),
      });
    }

    for (const cat of DEFAULT_CATEGORIES) {
      batch.set(doc(db, 'categories', cat.id), {
        name: cat.name,
        slug: cat.slug,
        type: cat.type,
        updatedAt: serverTimestamp(),
      });
    }

    for (const m of DEFAULT_MEDIA) {
      batch.set(doc(db, 'media', m.id), {
        title: m.title,
        url: m.url,
        altText: m.altText,
        category: m.category,
        updatedAt: serverTimestamp(),
      });
    }

    for (const kb of DEFAULT_KNOWLEDGE_BASE) {
      batch.set(doc(db, 'aiKnowledge', kb.id), {
        title: kb.title,
        category: kb.category,
        content: kb.content,
        sourceUrl: kb.sourceUrl,
        approved: kb.approved,
        updatedAt: serverTimestamp(),
      });
    }

    for (const seo of DEFAULT_SEO_SETTINGS) {
      batch.set(doc(db, 'seoSettings', seo.id), {
        pageKey: seo.pageKey,
        path: seo.path,
        title: seo.title,
        description: seo.description,
        canonicalUrl: seo.canonicalUrl,
        ga4MeasurementId: seo.ga4MeasurementId,
        gscVerificationCode: seo.gscVerificationCode,
        updatedAt: serverTimestamp(),
      });
    }

    batch.set(doc(db, 'aiSettings', 'main'), {
      assistantName: 'AMW Smart Assistant',
      greeting:
        'Hello! I am AMW Smart Assistant. Ask me about our SEO, Google Ads, web design, pricing ranges, or request a tailored consultation.',
      customInstructions:
        'Answer strictly from approved Ayush Media Works knowledge. Never invent pricing, reviews, or unconfirmed guarantees.',
      leadCaptureEnabled: true,
      escalationEmail: 'hello@ayushmediaworks.com',
      updatedAt: serverTimestamp(),
    });

    for (const prod of DEFAULT_STORE_PRODUCTS) {
      batch.set(doc(db, 'storeProducts', prod.id), {
        slug: prod.slug,
        name: prod.name,
        category: prod.category,
        shortDescription: prod.shortDescription,
        description: prod.description,
        priceUsd: prod.priceUsd,
        ...(prod.compareAtPriceUsd ? { compareAtPriceUsd: prod.compareAtPriceUsd } : {}),
        deliveryFormat: prod.deliveryFormat,
        highlights: prod.highlights,
        ...(prod.imageUrl ? { imageUrl: prod.imageUrl } : {}),
        featured: prod.featured,
        active: prod.active,
        orderIndex: prod.orderIndex,
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed_defaults');
  }
}

// ---------- Store Products & Orders ----------

export async function fetchStoreProducts(): Promise<StoreProduct[]> {
  try {
    const q = query(
      collection(db, 'storeProducts'),
      where('active', '==', true),
      limit(50),
    );
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_STORE_PRODUCTS;
    const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StoreProduct, 'id'>) }));
    return rows.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
  } catch (error) {
    console.warn('Using default store products:', error);
    return DEFAULT_STORE_PRODUCTS;
  }
}

export async function adminFetchAllStoreProducts(): Promise<StoreProduct[]> {
  try {
    const q = query(collection(db, 'storeProducts'), limit(100));
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_STORE_PRODUCTS;
    const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StoreProduct, 'id'>) }));
    return rows.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'storeProducts');
  }
}

export async function submitStoreOrder(payload: {
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  company?: string;
  notes?: string;
  items: StoreOrderItem[];
  totalUsd: number;
  userId?: string;
}): Promise<{ id: string; orderNumber: string }> {
  const id = createSafeId('ord');
  const orderNumber = `AMW-${Date.now().toString().slice(-6)}-${id.slice(-4).toUpperCase()}`;
  const path = `storeOrders/${id}`;
  const safeItems = payload.items.slice(0, 20).map((it) => ({
    productId: it.productId.slice(0, 100),
    name: it.name.slice(0, 140),
    priceUsd: Math.max(0, Math.round(Number(it.priceUsd) * 100) / 100),
    quantity: Math.max(1, Math.min(50, Math.floor(Number(it.quantity) || 1))),
  }));
  const computedTotal = safeItems.reduce((sum, it) => sum + it.priceUsd * it.quantity, 0);
  const totalUsd = Math.max(0, Math.round(computedTotal * 100) / 100);
  try {
    await setDoc(doc(db, 'storeOrders', id), {
      orderNumber,
      customerName: payload.customerName.trim().slice(0, 120),
      customerEmail: payload.customerEmail.trim().slice(0, 200),
      ...(payload.customerPhone?.trim() ? { customerPhone: payload.customerPhone.trim().slice(0, 40) } : {}),
      ...(payload.company?.trim() ? { company: payload.company.trim().slice(0, 120) } : {}),
      ...(payload.notes?.trim() ? { notes: payload.notes.trim().slice(0, 1000) } : {}),
      items: safeItems,
      totalUsd,
      status: 'pending',
      ...(payload.userId ? { userId: payload.userId } : {}),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, orderNumber };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchMyStoreOrders(uid: string): Promise<StoreOrder[]> {
  try {
    const q = query(
      collection(db, 'storeOrders'),
      where('userId', '==', uid),
      limit(30),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StoreOrder, 'id'>) }));
  } catch (error) {
    console.warn('Could not load user orders:', error);
    return [];
  }
}

export async function adminFetchAllStoreOrders(): Promise<StoreOrder[]> {
  try {
    const q = query(collection(db, 'storeOrders'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StoreOrder, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'storeOrders');
  }
}

export async function adminUpdateStoreOrderStatus(
  id: string,
  status: StoreOrderStatus,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'storeOrders', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `storeOrders/${id}`);
  }
}

export async function adminSaveStoreProduct(product: Omit<StoreProduct, 'updatedAt'>): Promise<void> {
  const id = product.id || product.slug;
  try {
    await setDoc(doc(db, 'storeProducts', id), {
      slug: product.slug.slice(0, 100),
      name: product.name.slice(0, 140),
      category: product.category,
      shortDescription: product.shortDescription.slice(0, 320),
      description: product.description.slice(0, 2500),
      priceUsd: Math.max(0, Math.round(Number(product.priceUsd) * 100) / 100),
      ...(product.compareAtPriceUsd && product.compareAtPriceUsd > 0
        ? { compareAtPriceUsd: Math.round(Number(product.compareAtPriceUsd) * 100) / 100 }
        : {}),
      deliveryFormat: product.deliveryFormat.slice(0, 120),
      highlights: product.highlights.slice(0, 10).map((h) => h.slice(0, 200)),
      ...(product.imageUrl?.trim() ? { imageUrl: product.imageUrl.trim().slice(0, 500) } : {}),
      featured: Boolean(product.featured),
      active: Boolean(product.active),
      orderIndex: Number(product.orderIndex) || 1,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `storeProducts/${id}`);
  }
}

export async function adminDeleteStoreProduct(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'storeProducts', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `storeProducts/${id}`);
  }
}

export function formatTimestamp(value: unknown): string {
  if (!value) return '—';
  if (typeof value === 'string') return value.split('T')[0];
  if (typeof value === 'object' && value !== null && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    try {
      return (value as { toDate: () => Date }).toDate().toISOString().split('T')[0];
    } catch {
      return '—';
    }
  }
  return '—';
}
