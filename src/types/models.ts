export type AdminRole = 'super_admin' | 'editor' | 'analyst';

export interface AdminUser {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  role: AdminRole;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'won' | 'archived';
export type LeadSource = 'contact_form' | 'ai_assistant' | 'consultation';

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  serviceInterest: string;
  budget?: string;
  message: string;
  source: LeadSource;
  status: LeadStatus;
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'replied';
  createdAt?: unknown;
}

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  tagline: string;
  description: string;
  startingPrice?: string;
  timeline?: string;
  seoTitle?: string;
  seoDescription?: string;
  orderIndex: number;
  featured: boolean;
  updatedAt?: unknown;
}

export interface ServiceDetailExtras {
  deliverables: string[];
  outcomes: { label: string; value: string; note: string }[];
  faqs: { question: string; answer: string }[];
  process: { step: string; detail: string }[];
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  authorName: string;
  coverImage?: string;
  readTime?: string;
  published: boolean;
  publishedAt: string;
  seoTitle?: string;
  seoDescription?: string;
  updatedAt?: unknown;
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  type: 'blog' | 'portfolio' | 'knowledge';
  updatedAt?: unknown;
}

export interface PortfolioItem {
  id: string;
  slug: string;
  title: string;
  client: string;
  category: string;
  summary: string;
  challenge?: string;
  solution?: string;
  metricHeadline: string;
  metricSubtext?: string;
  imageUrl?: string;
  featured: boolean;
  orderIndex: number;
  updatedAt?: unknown;
}

export interface TestimonialItem {
  id: string;
  authorName: string;
  role: string;
  company: string;
  quote: string;
  serviceUsed?: string;
  outcome?: string;
  rating: number;
  featured: boolean;
  updatedAt?: unknown;
}

export interface MediaItem {
  id: string;
  title: string;
  url: string;
  altText: string;
  category?: string;
  updatedAt?: unknown;
}

export interface AiKnowledgeDoc {
  id: string;
  title: string;
  category: string;
  content: string;
  sourceUrl?: string;
  approved: boolean;
  updatedAt?: unknown;
}

export interface AiSettings {
  id: string;
  assistantName: string;
  greeting: string;
  customInstructions?: string;
  leadCaptureEnabled: boolean;
  escalationEmail?: string;
  updatedAt?: unknown;
}

export interface ChatSession {
  id: string;
  visitorLabel: string;
  lastMessagePreview: string;
  leadCaptured: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt?: unknown;
}

export interface SeoSetting {
  id: string;
  pageKey: string;
  path: string;
  title: string;
  description: string;
  canonicalUrl?: string;
  ga4MeasurementId?: string;
  gscVerificationCode?: string;
  updatedAt?: unknown;
}

export interface SiteSettings {
  id: string;
  brandName: string;
  domain: string;
  contactEmail: string;
  contactPhone?: string;
  address?: string;
  heroHeadline?: string;
  heroSubheadline?: string;
  statsClients?: string;
  statsCampaigns?: string;
  statsRetention?: string;
  statsRoas?: string;
  updatedAt?: unknown;
}

export interface AnalyticsEvent {
  id: string;
  path: string;
  pageTitle?: string;
  createdAt?: unknown;
}

export type StoreCategory = 'Audit Kits' | 'Templates' | 'Starter Packs' | 'Guides';

export interface StoreProduct {
  id: string;
  slug: string;
  name: string;
  category: StoreCategory;
  shortDescription: string;
  description: string;
  priceUsd: number;
  compareAtPriceUsd?: number;
  deliveryFormat: string;
  highlights: string[];
  imageUrl?: string;
  featured: boolean;
  active: boolean;
  orderIndex: number;
  updatedAt?: unknown;
}

export interface CartItem {
  product: StoreProduct;
  quantity: number;
}

export type StoreOrderStatus = 'pending' | 'confirmed' | 'fulfilled' | 'cancelled';

export interface StoreOrderItem {
  productId: string;
  name: string;
  priceUsd: number;
  quantity: number;
}

export interface StoreOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  company?: string;
  notes?: string;
  items: StoreOrderItem[];
  totalUsd: number;
  status: StoreOrderStatus;
  userId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

