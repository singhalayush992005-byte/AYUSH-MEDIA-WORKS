import { useState, type FormEvent } from 'react';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { auth } from '../../lib/firebase';
import {
  adminDeleteAdmin,
  adminDeleteKnowledge,
  adminSaveAdminRole,
  adminSaveAiSettings,
  adminSaveKnowledge,
  adminSaveSeoSetting,
  adminSaveSiteSettings,
} from '../../services/firestoreService';
import type {
  AdminUser,
  AiKnowledgeDoc,
  AiSettings,
  SeoSetting,
  SiteSettings,
} from '../../types/models';

export function SeoTab({
  seoSettings,
  onReload,
  notify,
}: {
  seoSettings: SeoSetting[];
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [selected, setSelected] = useState<SeoSetting | null>(seoSettings[0] || null);
  const [title, setTitle] = useState(seoSettings[0]?.title || '');
  const [description, setDescription] = useState(seoSettings[0]?.description || '');
  const [canonicalUrl, setCanonicalUrl] = useState(seoSettings[0]?.canonicalUrl || '');
  const [ga4Id, setGa4Id] = useState(seoSettings[0]?.ga4MeasurementId || '');
  const [gscCode, setGscCode] = useState(seoSettings[0]?.gscVerificationCode || '');
  const [drafting, setDrafting] = useState(false);

  const pickPage = (s: SeoSetting) => {
    setSelected(s);
    setTitle(s.title);
    setDescription(s.description);
    setCanonicalUrl(s.canonicalUrl || '');
    setGa4Id(s.ga4MeasurementId || '');
    setGscCode(s.gscVerificationCode || '');
  };

  async function draftWithAi() {
    if (!selected) return;
    setDrafting(true);
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error('Authentication required');
      const res = await fetch('/api/admin/seo-suggest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          pageTitle: selected.pageKey,
          summary: description || title,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not draft metadata');
      if (data.title) setTitle(data.title);
      if (data.description) setDescription(data.description);
      notify('AI drafted updated SEO title and description.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'AI draft unavailable.', true);
    } finally {
      setDrafting(false);
    }
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!selected) return;
    try {
      await adminSaveSeoSetting({
        id: selected.id,
        pageKey: selected.pageKey,
        path: selected.path,
        title: title.trim(),
        description: description.trim(),
        canonicalUrl: canonicalUrl.trim(),
        ga4MeasurementId: ga4Id.trim(),
        gscVerificationCode: gscCode.trim(),
      });
      await onReload();
      notify(`SEO metadata updated for ${selected.path}.`);
    } catch {
      notify('Failed to save SEO metadata.', true);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 max-h-[540px] overflow-y-auto">
        {seoSettings.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => pickPage(s)}
            className={`w-full text-left px-4 py-3 text-sm transition-colors cursor-pointer ${
              selected?.id === s.id
                ? 'bg-[#7047EB]/10 text-[#7047EB] font-semibold'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            <div className="truncate">{s.path}</div>
            <div className="text-xs text-slate-400 truncate mt-0.5">{s.title}</div>
          </button>
        ))}
      </div>

      <form onSubmit={handleSave} className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-[#101B3D]">
            SEO Metadata: {selected?.path || 'Select a page'}
          </h2>
          <button
            type="button"
            onClick={() => void draftWithAi()}
            disabled={drafting || !selected}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#7047EB] border border-[#7047EB]/40 rounded-lg hover:bg-[#7047EB]/5 disabled:opacity-50 cursor-pointer"
          >
            {drafting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Draft with AI
          </button>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Meta Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Meta Description</label>
          <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Canonical URL</label>
          <input value={canonicalUrl} onChange={(e) => setCanonicalUrl(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg font-mono" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">GA4 Measurement ID</label>
            <input placeholder="G-XXXXXXXXXX" value={ga4Id} onChange={(e) => setGa4Id(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg font-mono" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Search Console Verification Code</label>
            <input placeholder="google-site-verification token" value={gscCode} onChange={(e) => setGscCode(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg font-mono" />
          </div>
        </div>
        <div className="flex justify-end pt-2">
          <button type="submit" className="px-5 py-2 text-sm font-semibold text-white bg-[#7047EB] rounded-lg hover:bg-[#5E38D6] cursor-pointer">
            Save SEO Settings
          </button>
        </div>
      </form>
    </div>
  );
}

export function AiKnowledgeTab({
  knowledgeDocs,
  aiSettings,
  onReload,
  notify,
}: {
  knowledgeDocs: AiKnowledgeDoc[];
  aiSettings: AiSettings;
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [assistantName, setAssistantName] = useState(aiSettings.assistantName);
  const [greeting, setGreeting] = useState(aiSettings.greeting);
  const [customInstructions, setCustomInstructions] = useState(aiSettings.customInstructions || '');
  const [leadCaptureEnabled, setLeadCaptureEnabled] = useState(aiSettings.leadCaptureEnabled);

  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState('FAQ');
  const [docUrl, setDocUrl] = useState('/services');
  const [docContent, setDocContent] = useState('');
  const [docApproved, setDocApproved] = useState(true);

  async function saveConfig(e: FormEvent) {
    e.preventDefault();
    try {
      await adminSaveAiSettings({
        assistantName: assistantName.trim() || 'AMW Smart Assistant',
        greeting: greeting.trim(),
        customInstructions: customInstructions.trim(),
        leadCaptureEnabled,
        escalationEmail: aiSettings.escalationEmail || 'hello@ayushmediaworks.com',
      });
      await onReload();
      notify('AI assistant configuration saved.');
    } catch {
      notify('Failed to save AI configuration.', true);
    }
  }

  async function addDoc(e: FormEvent) {
    e.preventDefault();
    if (!docTitle.trim() || !docContent.trim()) {
      notify('Knowledge document title and content are required.', true);
      return;
    }
    try {
      await adminSaveKnowledge({
        id: '',
        title: docTitle.trim(),
        category: docCategory.trim() || 'FAQ',
        sourceUrl: docUrl.trim(),
        content: docContent.trim(),
        approved: docApproved,
      });
      await onReload();
      setDocTitle('');
      setDocContent('');
      notify('Knowledge document added to RAG index.');
    } catch {
      notify('Failed to add knowledge document.', true);
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={saveConfig} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#101B3D]">AMW Smart Assistant Configuration</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input value={assistantName} onChange={(e) => setAssistantName(e.target.value)} placeholder="Assistant name" className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
          <label className="inline-flex items-center gap-2 text-sm text-[#101B3D]">
            <input type="checkbox" checked={leadCaptureEnabled} onChange={(e) => setLeadCaptureEnabled(e.target.checked)} className="accent-[#7047EB]" />
            Enable in-chat lead capture
          </label>
        </div>
        <textarea rows={2} value={greeting} onChange={(e) => setGreeting(e.target.value)} placeholder="Initial greeting" className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
        <textarea rows={3} value={customInstructions} onChange={(e) => setCustomInstructions(e.target.value)} placeholder="Confidential grounding guidance (stored admin-only)" className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
        <button type="submit" className="px-5 py-2 text-sm font-semibold text-white bg-[#7047EB] rounded-lg hover:bg-[#5E38D6] cursor-pointer">
          Save Assistant Settings
        </button>
      </form>

      <form onSubmit={addDoc} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#101B3D]">Add Knowledge Base Source</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input placeholder="Document title *" value={docTitle} onChange={(e) => setDocTitle(e.target.value)} className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
          <input placeholder="Category (FAQ, Pricing, Services)" value={docCategory} onChange={(e) => setDocCategory(e.target.value)} className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
          <input placeholder="Internal route (e.g. /services/seo-services)" value={docUrl} onChange={(e) => setDocUrl(e.target.value)} className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg font-mono" />
        </div>
        <textarea rows={4} placeholder="Approved factual content for RAG answers *" value={docContent} onChange={(e) => setDocContent(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
        <div className="flex items-center justify-between">
          <label className="inline-flex items-center gap-2 text-sm text-[#101B3D]">
            <input type="checkbox" checked={docApproved} onChange={(e) => setDocApproved(e.target.checked)} className="accent-[#7047EB]" />
            Approved for live chatbot retrieval
          </label>
          <button type="submit" className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold text-white bg-[#101B3D] rounded-lg hover:bg-[#172554] cursor-pointer">
            <Plus className="w-4 h-4" />
            Add Source
          </button>
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {knowledgeDocs.map((doc) => (
          <div key={doc.id} className="px-5 py-4 flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                <span className="font-semibold text-[#101B3D] text-sm">{doc.title}</span>
                <span>·</span>
                <span>{doc.category}</span>
                <span>·</span>
                <span>{doc.approved ? 'Approved' : 'Internal Draft'}</span>
              </div>
              <p className="text-xs text-slate-600 line-clamp-2">{doc.content}</p>
            </div>
            <button
              type="button"
              aria-label={`Delete ${doc.title}`}
              onClick={async () => {
                await adminDeleteKnowledge(doc.id);
                await onReload();
                notify('Knowledge source removed.');
              }}
              className="p-2 text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RolesTab({
  admins,
  onReload,
  notify,
}: {
  admins: AdminUser[];
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [uid, setUid] = useState('');
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<AdminUser['role']>('editor');

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!uid.trim() || !email.trim() || !displayName.trim()) {
      notify('UID, email, and display name are required.', true);
      return;
    }
    try {
      await adminSaveAdminRole({ uid: uid.trim(), email: email.trim(), displayName: displayName.trim(), role });
      await onReload();
      setUid('');
      setEmail('');
      setDisplayName('');
      notify('Admin role saved.');
    } catch {
      notify('Only the super admin can manage role assignments.', true);
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#101B3D]">Assign Admin Role</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input placeholder="Firebase User UID *" value={uid} onChange={(e) => setUid(e.target.value)} className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg font-mono" />
          <input type="email" placeholder="Verified Google Email *" value={email} onChange={(e) => setEmail(e.target.value)} className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
          <input placeholder="Display Name *" value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
          <select value={role} onChange={(e) => setRole(e.target.value as AdminUser['role'])} className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg">
            <option value="super_admin">Super Admin</option>
            <option value="editor">Editor</option>
            <option value="analyst">Analyst</option>
          </select>
        </div>
        <button type="submit" className="px-5 py-2 text-sm font-semibold text-white bg-[#7047EB] rounded-lg hover:bg-[#5E38D6] cursor-pointer">
          Save Role
        </button>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {admins.length === 0 ? (
          <div className="px-5 py-6 text-sm text-slate-500">
            Bootstrap super admin access is active for singhalayush992005@gmail.com. Add additional verified team UIDs above.
          </div>
        ) : (
          admins.map((a) => (
            <div key={a.id} className="px-5 py-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-[#101B3D]">{a.displayName}</div>
                <div className="text-xs text-slate-500">{a.email} · {a.role}</div>
              </div>
              <button
                type="button"
                aria-label={`Remove ${a.displayName}`}
                onClick={async () => {
                  await adminDeleteAdmin(a.uid);
                  await onReload();
                  notify('Admin removed.');
                }}
                className="p-2 text-slate-400 hover:text-rose-600 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function SettingsTab({
  settings,
  onReload,
  notify,
}: {
  settings: SiteSettings;
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [brandName, setBrandName] = useState(settings.brandName);
  const [domain, setDomain] = useState(settings.domain);
  const [contactEmail, setContactEmail] = useState(settings.contactEmail);
  const [contactPhone, setContactPhone] = useState(settings.contactPhone || '');
  const [address, setAddress] = useState(settings.address || '');
  const [heroHeadline, setHeroHeadline] = useState(settings.heroHeadline || '');
  const [heroSubheadline, setHeroSubheadline] = useState(settings.heroSubheadline || '');
  const [statsClients, setStatsClients] = useState(settings.statsClients || '140+');
  const [statsCampaigns, setStatsCampaigns] = useState(settings.statsCampaigns || '480+');
  const [statsRetention, setStatsRetention] = useState(settings.statsRetention || '93%');
  const [statsRoas, setStatsRoas] = useState(settings.statsRoas || '4.6x');

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    try {
      await adminSaveSiteSettings({
        brandName: brandName.trim(),
        domain: domain.trim(),
        contactEmail: contactEmail.trim(),
        contactPhone: contactPhone.trim(),
        address: address.trim(),
        heroHeadline: heroHeadline.trim(),
        heroSubheadline: heroSubheadline.trim(),
        statsClients: statsClients.trim(),
        statsCampaigns: statsCampaigns.trim(),
        statsRetention: statsRetention.trim(),
        statsRoas: statsRoas.trim(),
      });
      await onReload();
      notify('Site configuration updated.');
    } catch {
      notify('Failed to update site settings.', true);
    }
  }

  return (
    <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-xl p-6 space-y-5 max-w-3xl">
      <h2 className="font-display text-lg font-bold text-[#101B3D]">Global Website Configuration</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input placeholder="Brand Name" value={brandName} onChange={(e) => setBrandName(e.target.value)} className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
        <input placeholder="Domain" value={domain} onChange={(e) => setDomain(e.target.value)} className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
        <input placeholder="Contact Email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
        <input placeholder="Contact Phone" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
      </div>
      <input placeholder="Office Address" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
      <input placeholder="Hero Headline" value={heroHeadline} onChange={(e) => setHeroHeadline(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
      <textarea rows={2} placeholder="Hero Subheadline" value={heroSubheadline} onChange={(e) => setHeroSubheadline(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <input placeholder="Clients stat" value={statsClients} onChange={(e) => setStatsClients(e.target.value)} className="px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono" />
        <input placeholder="Campaigns stat" value={statsCampaigns} onChange={(e) => setStatsCampaigns(e.target.value)} className="px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono" />
        <input placeholder="Retention stat" value={statsRetention} onChange={(e) => setStatsRetention(e.target.value)} className="px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono" />
        <input placeholder="ROAS stat" value={statsRoas} onChange={(e) => setStatsRoas(e.target.value)} className="px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono" />
      </div>
      <button type="submit" className="px-6 py-2.5 text-sm font-semibold text-white bg-[#7047EB] rounded-lg hover:bg-[#5E38D6] cursor-pointer">
        Save Site Settings
      </button>
    </form>
  );
}
