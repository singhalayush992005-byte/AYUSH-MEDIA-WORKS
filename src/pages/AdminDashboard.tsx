import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  BarChart3,
  BookOpen,
  Bot,
  Briefcase,
  Database,
  Download,
  FileText,
  Globe,
  Image as ImageIcon,
  Layers,
  Loader2,
  LogOut,
  MessageSquare,
  Quote,
  Settings,
  Shield,
  ShoppingBag,
  Trash2,
  Users,
} from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { auth, logOut, signInWithGoogle } from '../lib/firebase';
import {
  adminDeleteLead,
  adminFetchAdmins,
  adminFetchAiSettings,
  adminFetchAllBlogs,
  adminFetchAllKnowledge,
  adminFetchAllLeads,
  adminFetchAllStoreOrders,
  adminFetchAllStoreProducts,
  adminFetchAnalyticsEvents,
  adminFetchChatSessions,
  adminFetchContactMessages,
  adminSeedDatabaseDefaults,
  adminUpdateLead,
  adminUpdateMessageStatus,
  fetchMediaLibrary,
  fetchPortfolio,
  fetchSeoSettings,
  fetchServices,
  fetchSiteSettings,
  fetchTestimonials,
  formatTimestamp,
} from '../services/firestoreService';
import { generateCsvContent } from '../utils/validation';
import {
  BlogsTab,
  MediaTab,
  PortfolioTab,
  ServicesTab,
  TestimonialsTab,
} from '../components/admin/AdminCmsTabs';
import {
  AiKnowledgeTab,
  RolesTab,
  SeoTab,
  SettingsTab,
} from '../components/admin/AdminConfigTabs';
import { StoreOrdersTab } from '../components/admin/AdminStoreTab';
import { BOOTSTRAP_ADMIN_EMAIL, DEFAULT_SITE_SETTINGS } from '../data/seedData';
import type {
  AdminUser,
  AiKnowledgeDoc,
  AiSettings,
  AnalyticsEvent,
  BlogPost,
  ChatSession,
  ContactMessage,
  Lead,
  LeadStatus,
  MediaItem,
  PortfolioItem,
  SeoSetting,
  ServiceItem,
  SiteSettings,
  StoreOrder,
  StoreProduct,
  TestimonialItem,
} from '../types/models';

type AdminTab =
  | 'overview'
  | 'leads'
  | 'orders'
  | 'messages'
  | 'blogs'
  | 'services'
  | 'portfolio'
  | 'testimonials'
  | 'media'
  | 'seo'
  | 'ai'
  | 'chats'
  | 'roles'
  | 'settings';

export function AdminDashboard({
  onNavigate,
  onPublicDataRefresh,
}: {
  onNavigate: (path: string) => void;
  onPublicDataRefresh: () => Promise<void>;
}) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [authError, setAuthError] = useState('');
  const [toast, setToast] = useState<{ msg: string; isError?: boolean } | null>(null);

  const [leads, setLeads] = useState<Lead[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [seoSettings, setSeoSettings] = useState<SeoSetting[]>([]);
  const [knowledgeDocs, setKnowledgeDocs] = useState<AiKnowledgeDoc[]>([]);
  const [aiSettings, setAiSettings] = useState<AiSettings>({
    id: 'main',
    assistantName: 'AMW Smart Assistant',
    greeting: 'Hello! How can Ayush Media Works help you grow today?',
    leadCaptureEnabled: true,
  });
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsEvent[]>([]);
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [storeOrders, setStoreOrders] = useState<StoreOrder[]>([]);
  const [storeProducts, setStoreProducts] = useState<StoreProduct[]>([]);

  const notify = (msg: string, isError = false) => {
    setToast({ msg, isError });
    window.setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const loadAdminData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [
        leadRows,
        msgRows,
        blogRows,
        svcRows,
        portRows,
        testRows,
        mediaRows,
        seoRows,
        kbRows,
        aiCfg,
        chats,
        pvRows,
        adminRows,
        siteCfg,
        orderRows,
        productRows,
      ] = await Promise.all([
        adminFetchAllLeads(),
        adminFetchContactMessages(),
        adminFetchAllBlogs(),
        fetchServices(),
        fetchPortfolio(),
        fetchTestimonials(),
        fetchMediaLibrary(),
        fetchSeoSettings(),
        adminFetchAllKnowledge(),
        adminFetchAiSettings(),
        adminFetchChatSessions(),
        adminFetchAnalyticsEvents(),
        adminFetchAdmins(),
        fetchSiteSettings(),
        adminFetchAllStoreOrders(),
        adminFetchAllStoreProducts(),
      ]);

      setLeads(leadRows);
      setMessages(msgRows);
      setBlogs(blogRows);
      setServices(svcRows);
      setPortfolio(portRows);
      setTestimonials(testRows);
      setMedia(mediaRows);
      setSeoSettings(seoRows);
      setKnowledgeDocs(kbRows);
      setAiSettings(aiCfg);
      setChatSessions(chats);
      setAnalytics(pvRows);
      setAdmins(adminRows);
      setSiteSettings(siteCfg);
      setStoreOrders(orderRows);
      setStoreProducts(productRows);
      await onPublicDataRefresh();
    } catch (err) {
      console.error('Admin data load failed:', err);
      notify('Some admin collections require verified admin access.', true);
    } finally {
      setLoading(false);
    }
  }, [user, onPublicDataRefresh]);

  useEffect(() => {
    if (authReady && user) {
      void loadAdminData();
    }
  }, [authReady, user, loadAdminData]);

  async function handleSignIn() {
    setAuthError('');
    try {
      await signInWithGoogle();
    } catch {
      setAuthError('Google sign-in was cancelled or blocked. Please try again.');
    }
  }

  async function handleExportLeadsCsv() {
    const csv = generateCsvContent(
      ['Name', 'Email', 'Phone', 'Company', 'Service', 'Budget', 'Source', 'Status', 'Message', 'Created'],
      leads.map((l) => [
        l.name,
        l.email,
        l.phone || '',
        l.company || '',
        l.serviceInterest,
        l.budget || '',
        l.source,
        l.status,
        l.message,
        formatTimestamp(l.createdAt),
      ]),
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ayush-media-works-leads-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    notify('Leads exported to CSV.');
  }

  async function handleSeedDefaults() {
    setSeeding(true);
    try {
      await adminSeedDatabaseDefaults();
      await loadAdminData();
      notify('Database seeded with Ayush Media Works content.');
    } catch {
      notify('Failed to seed database defaults.', true);
    } finally {
      setSeeding(false);
    }
  }

  if (!authReady) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#7047EB]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-6 bg-[#F7F8FC]">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <div className="text-xs font-semibold tracking-wide text-[#7047EB] mb-2">
            Ayush Media Works
          </div>
          <h1 className="font-display text-2xl font-bold text-[#101B3D] mb-2">
            Admin Dashboard
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            Sign in with your verified administrator Google account to manage leads, content, SEO, and AMW Smart Assistant.
          </p>
          {authError && (
            <p role="alert" className="text-xs text-rose-600 mb-4 font-medium">
              {authError}
            </p>
          )}
          <button
            type="button"
            onClick={() => void handleSignIn()}
            className="w-full py-3 px-5 text-sm font-semibold text-white bg-[#101B3D] rounded-lg hover:bg-[#172554] transition-colors cursor-pointer"
          >
            Sign in with Google
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="mt-4 text-xs text-slate-500 hover:text-[#101B3D] cursor-pointer"
          >
            Back to public website
          </button>
        </div>
      </div>
    );
  }

  const isVerifiedAdmin =
    user.emailVerified &&
    (user.email === BOOTSTRAP_ADMIN_EMAIL || admins.some((a) => a.uid === user.uid));

  const newLeadsCount = leads.filter((l) => l.status === 'new').length;
  const pageViewCounts = Object.entries(
    analytics.reduce<Record<string, number>>((acc, ev) => {
      acc[ev.path] = (acc[ev.path] || 0) + 1;
      return acc;
    }, {}),
  )
    .map(([path, views]) => ({ path: path === '/' ? 'Home' : path.replace(/^\/+/, ''), views }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 6);

  const navItems: { id: AdminTab; label: string; icon: typeof BarChart3 }[] = [
    { id: 'overview', label: 'Analytics', icon: BarChart3 },
    { id: 'leads', label: 'Leads', icon: Users },
    { id: 'orders', label: 'Store Orders', icon: ShoppingBag },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
    { id: 'blogs', label: 'Blogs', icon: FileText },
    { id: 'services', label: 'Services', icon: Layers },
    { id: 'portfolio', label: 'Portfolio', icon: Briefcase },
    { id: 'testimonials', label: 'Testimonials', icon: Quote },
    { id: 'media', label: 'Media Library', icon: ImageIcon },
    { id: 'seo', label: 'SEO Settings', icon: Globe },
    { id: 'ai', label: 'AI & Knowledge', icon: Bot },
    { id: 'chats', label: 'Chat Logs', icon: BookOpen },
    { id: 'roles', label: 'Admin Roles', icon: Shield },
    { id: 'settings', label: 'Site Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F7F8FC] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#101B3D] text-white shrink-0 flex flex-col">
        <div className="px-5 py-5 border-b border-white/10">
          <div className="font-display text-base font-bold tracking-tight">Ayush Media Works</div>
          <div className="text-xs text-slate-400 mt-0.5 truncate">{user.email}</div>
        </div>
        <nav aria-label="Admin sections" className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'bg-[#7047EB] text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </nav>
        <div className="p-3 border-t border-white/10 flex lg:flex-col gap-2">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="w-full px-3 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 rounded-lg text-left cursor-pointer"
          >
            View Live Site
          </button>
          <button
            type="button"
            onClick={() => void logOut()}
            className="w-full inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 rounded-lg cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-8 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#101B3D]">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Connected to live Firestore database · {isVerifiedAdmin ? 'Authorized Admin' : 'Access Pending'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {activeTab === 'leads' && (
              <button
                type="button"
                onClick={() => void handleExportLeadsCsv()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#101B3D] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
            )}
            <button
              type="button"
              disabled={seeding}
              onClick={() => void handleSeedDefaults()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#101B3D] rounded-lg hover:bg-[#172554] disabled:opacity-60 cursor-pointer"
            >
              <Database className="w-3.5 h-3.5" />
              {seeding ? 'Syncing...' : 'Sync Default Content'}
            </button>
          </div>
        </div>

        {toast && (
          <div
            role="status"
            className={`mb-6 px-4 py-3 rounded-lg text-sm font-medium border ${
              toast.isError
                ? 'bg-rose-50 border-rose-200 text-rose-700'
                : 'bg-[#12C8D5]/10 border-[#12C8D5]/40 text-[#101B3D]'
            }`}
          >
            {toast.msg}
          </div>
        )}

        {loading && (
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-6">
            <Loader2 className="w-4 h-4 animate-spin text-[#7047EB]" />
            Loading live records...
          </div>
        )}

        {!isVerifiedAdmin && !loading && (
          <div className="bg-white border border-rose-200 rounded-xl p-6 text-sm text-rose-700">
            Your account ({user.email}) does not currently have admin permissions. Sign in with {BOOTSTRAP_ADMIN_EMAIL} or ask the super admin to assign your UID.
          </div>
        )}

        {isVerifiedAdmin && activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { label: 'Total Leads', value: leads.length },
                { label: 'New Inquiries', value: newLeadsCount },
                { label: 'Published Blogs', value: blogs.filter((b) => b.published).length },
                { label: 'Tracked Page Views', value: analytics.length },
              ].map((kpi) => (
                <div key={kpi.label} className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="text-xs text-slate-500">{kpi.label}</div>
                  <div className="font-mono text-3xl font-semibold text-[#101B3D] tabular-nums mt-1">
                    {kpi.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="font-display text-base font-bold text-[#101B3D] mb-4">
                Top Visited Pages
              </h2>
              {pageViewCounts.length === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">
                  Page views will chart automatically as visitors browse ayushmediaworks.com.
                </p>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={pageViewCounts}>
                      <XAxis dataKey="path" tick={{ fontSize: 12 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="views" fill="#7047EB" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        )}

        {isVerifiedAdmin && activeTab === 'leads' && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            {leads.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                No leads captured yet. Submissions from forms and AMW Smart Assistant appear here instantly.
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">Lead</th>
                    <th className="px-4 py-3 font-medium">Service</th>
                    <th className="px-4 py-3 font-medium">Source</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {leads.map((l) => (
                    <tr key={l.id}>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#101B3D]">{l.name}</div>
                        <div className="text-xs text-slate-500">{l.email}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-700">{l.serviceInterest}</td>
                      <td className="px-4 py-3 text-xs text-slate-500">{l.source.replace('_', ' ')}</td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Status for ${l.name}`}
                          value={l.status}
                          onChange={async (e) => {
                            await adminUpdateLead(l.id, { status: e.target.value as LeadStatus });
                            await loadAdminData();
                            notify('Lead status updated.');
                          }}
                          className="text-xs border border-slate-300 rounded-md px-2 py-1"
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="qualified">Qualified</option>
                          <option value="won">Won</option>
                          <option value="archived">Archived</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-500 tabular-nums">
                        {formatTimestamp(l.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          aria-label={`Delete lead ${l.name}`}
                          onClick={async () => {
                            await adminDeleteLead(l.id);
                            await loadAdminData();
                            notify('Lead deleted.');
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {isVerifiedAdmin && activeTab === 'orders' && (
          <StoreOrdersTab
            orders={storeOrders}
            products={storeProducts}
            onReload={loadAdminData}
            notify={notify}
          />
        )}

        {isVerifiedAdmin && activeTab === 'messages' && (
          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
            {messages.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">No direct messages yet.</div>
            ) : (
              messages.map((m) => (
                <div key={m.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-bold text-[#101B3D]">{m.subject}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {m.name} ({m.email}) · {formatTimestamp(m.createdAt)}
                    </div>
                    <p className="text-sm text-slate-600 mt-2">{m.message}</p>
                  </div>
                  <select
                    value={m.status}
                    onChange={async (e) => {
                      await adminUpdateMessageStatus(m.id, e.target.value as ContactMessage['status']);
                      await loadAdminData();
                      notify('Message status updated.');
                    }}
                    className="text-xs border border-slate-300 rounded-md px-2.5 py-1.5 shrink-0"
                  >
                    <option value="unread">Unread</option>
                    <option value="read">Read</option>
                    <option value="replied">Replied</option>
                  </select>
                </div>
              ))
            )}
          </div>
        )}

        {isVerifiedAdmin && activeTab === 'blogs' && (
          <BlogsTab blogs={blogs} onReload={loadAdminData} notify={notify} />
        )}
        {isVerifiedAdmin && activeTab === 'services' && (
          <ServicesTab services={services} onReload={loadAdminData} notify={notify} />
        )}
        {isVerifiedAdmin && activeTab === 'portfolio' && (
          <PortfolioTab portfolio={portfolio} onReload={loadAdminData} notify={notify} />
        )}
        {isVerifiedAdmin && activeTab === 'testimonials' && (
          <TestimonialsTab testimonials={testimonials} onReload={loadAdminData} notify={notify} />
        )}
        {isVerifiedAdmin && activeTab === 'media' && (
          <MediaTab media={media} onReload={loadAdminData} notify={notify} />
        )}
        {isVerifiedAdmin && activeTab === 'seo' && (
          <SeoTab seoSettings={seoSettings} onReload={loadAdminData} notify={notify} />
        )}
        {isVerifiedAdmin && activeTab === 'ai' && (
          <AiKnowledgeTab
            knowledgeDocs={knowledgeDocs}
            aiSettings={aiSettings}
            onReload={loadAdminData}
            notify={notify}
          />
        )}
        {isVerifiedAdmin && activeTab === 'chats' && (
          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
            {chatSessions.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                No chatbot conversations recorded yet.
              </div>
            ) : (
              chatSessions.map((c) => (
                <div key={c.id} className="px-5 py-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#101B3D]">
                      {c.visitorLabel} · {c.leadCaptured ? 'Lead Captured' : 'Conversation'}
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-0.5">{c.lastMessagePreview}</p>
                  </div>
                  <span className="font-mono text-xs text-slate-400 shrink-0 tabular-nums">
                    {formatTimestamp(c.updatedAt)}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
        {isVerifiedAdmin && activeTab === 'roles' && (
          <RolesTab admins={admins} onReload={loadAdminData} notify={notify} />
        )}
        {isVerifiedAdmin && activeTab === 'settings' && (
          <SettingsTab settings={siteSettings} onReload={loadAdminData} notify={notify} />
        )}
      </main>
    </div>
  );
}
