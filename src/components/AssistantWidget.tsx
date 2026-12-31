import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, Loader2, MessageSquare, Send, X } from 'lucide-react';
import { logChatTurn, submitLead } from '../services/firestoreService';
import { isValidEmail } from '../utils/validation';
import type { AiKnowledgeDoc, ServiceItem } from '../types/models';

interface SuggestedLink {
  label: string;
  path: string;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  suggestedLinks?: SuggestedLink[];
  followUpPrompts?: string[];
  sources?: { title: string; category: string; url?: string }[];
  showLeadPrompt?: boolean;
  recommendedService?: string;
}

interface AssistantWidgetProps {
  isOpen: boolean;
  onToggle: (open: boolean) => void;
  knowledgeDocs: AiKnowledgeDoc[];
  services: ServiceItem[];
  onNavigate: (path: string) => void;
}

const STARTER_PROMPTS = [
  'What SEO services do you offer and starting pricing?',
  'How long does a custom website take?',
  'Recommend services to grow qualified B2B leads',
];

export function AssistantWidget({
  isOpen,
  onToggle,
  knowledgeDocs,
  services,
  onNavigate,
}: AssistantWidgetProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Hello, I am AMW Smart Assistant. Ask me about Ayush Media Works services, pricing ranges, case studies, or SEO strategy—or share your details for a consultation.',
      followUpPrompts: STARTER_PROMPTS,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId] = useState(() => `chat-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`);
  const sessionStartedRef = useRef(false);
  const leadCapturedRef = useRef(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Inline lead capture state
  const [leadOpen, setLeadOpen] = useState(false);
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadService, setLeadService] = useState('SEO Services');
  const [leadMsg, setLeadMsg] = useState('');
  const [leadError, setLeadError] = useState('');
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadDone, setLeadDone] = useState(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, leadOpen]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };
    const nextHistory = [...messages.slice(-8), userMsg].map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const isNew = !sessionStartedRef.current;
    sessionStartedRef.current = true;
    void logChatTurn(sessionId, 'user', trimmed, isNew, leadCapturedRef.current);

    try {
      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory,
          knowledgeDocs: knowledgeDocs
            .filter((d) => d.approved)
            .slice(0, 25)
            .map((d) => ({
              title: d.title,
              category: d.category,
              content: d.content,
              sourceUrl: d.sourceUrl,
              approved: d.approved,
            })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Assistant request failed.');
      }

      const botMsg: Message = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        suggestedLinks: Array.isArray(data.suggestedLinks) ? data.suggestedLinks : [],
        followUpPrompts: Array.isArray(data.followUpPrompts) ? data.followUpPrompts : [],
        sources: Array.isArray(data.sources) ? data.sources : [],
        showLeadPrompt: Boolean(data.shouldCaptureLead),
        recommendedService: data.recommendedService || '',
      };

      setMessages((prev) => [...prev, botMsg]);
      void logChatTurn(sessionId, 'assistant', data.reply, false, leadCapturedRef.current);
      if (data.recommendedService) {
        const matched = services.find((s) =>
          s.title.toLowerCase().includes(String(data.recommendedService).toLowerCase()),
        );
        if (matched) setLeadService(matched.title);
      }
      if (data.shouldCaptureLead && !leadDone) {
        setLeadOpen(true);
      }
    } catch (err) {
      const fallbackText =
        err instanceof Error
          ? err.message
          : 'Unable to reach AMW Smart Assistant right now. You can reach us directly at /contact.';
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: fallbackText,
          suggestedLinks: [{ label: 'Contact Us', path: '/contact' }],
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function handleLeadSubmit(e: FormEvent) {
    e.preventDefault();
    if (!leadName.trim()) {
      setLeadError('Please enter your name.');
      return;
    }
    if (!isValidEmail(leadEmail)) {
      setLeadError('Please enter a valid email address.');
      return;
    }
    setLeadError('');
    setLeadSubmitting(true);
    try {
      await submitLead({
        name: leadName,
        email: leadEmail,
        serviceInterest: leadService,
        message: leadMsg.trim() || 'Requested consultation via AMW Smart Assistant.',
        source: 'ai_assistant',
      });
      leadCapturedRef.current = true;
      setLeadDone(true);
      setLeadOpen(false);
      void logChatTurn(
        sessionId,
        'assistant',
        `Lead captured for ${leadService}`,
        false,
        true,
      );
      setMessages((prev) => [
        ...prev,
        {
          id: `lead-ok-${Date.now()}`,
          role: 'assistant',
          content: `Thanks, ${leadName.trim()}. We saved your inquiry for ${leadService} and our team will follow up at ${leadEmail.trim()} within one business day.`,
        },
      ]);
    } catch {
      setLeadError('Could not save your inquiry. Please try the Contact page.');
    } finally {
      setLeadSubmitting(false);
    }
  }

  return (
    <>
      {/* Floating launcher */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => onToggle(true)}
          aria-label="Open AMW Smart Assistant"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 text-sm font-semibold text-white bg-[#101B3D] border border-white/15 rounded-full shadow-lg hover:bg-[#172554] transition-colors cursor-pointer"
        >
          <MessageSquare className="w-4 h-4 text-[#12C8D5]" aria-hidden="true" />
          <span className="hidden sm:inline">AMW Smart Assistant</span>
        </button>
      )}

      {/* Drawer Panel */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="AMW Smart Assistant"
          className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] sm:w-[400px] h-[min(600px,calc(100vh-2rem))] bg-white border border-slate-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          <div className="bg-[#101B3D] text-white px-5 py-4 flex items-center justify-between gap-4 shrink-0">
            <div>
              <h2 className="font-display text-sm font-bold leading-tight">AMW Smart Assistant</h2>
              <p className="text-[11px] text-slate-300 mt-0.5">
                Ayush Media Works Advisor
              </p>
            </div>
            <button
              type="button"
              onClick={() => onToggle(false)}
              aria-label="Close AMW Smart Assistant"
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F7F8FC]">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                    m.role === 'user'
                      ? 'bg-[#7047EB] text-white'
                      : 'bg-white border border-slate-200 text-[#101B3D]'
                  }`}
                >
                  {m.content}
                </div>

                {m.suggestedLinks && m.suggestedLinks.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {m.suggestedLinks.map((lnk) => (
                      <a
                        key={`${m.id}-${lnk.path}`}
                        href={lnk.path}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(lnk.path);
                          onToggle(false);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#7047EB] hover:text-[#101B3D] underline underline-offset-2"
                      >
                        {lnk.label}
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                )}

                {m.followUpPrompts && m.followUpPrompts.length > 0 && m.id === messages[messages.length - 1]?.id && (
                  <div className="mt-2.5 space-y-1.5 w-full">
                    {m.followUpPrompts.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => void sendMessage(p)}
                        className="block w-full text-left px-3 py-2 text-xs text-slate-700 bg-white border border-slate-200 rounded-lg hover:border-[#7047EB] hover:text-[#101B3D] transition-colors cursor-pointer"
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-slate-500 px-1">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#7047EB]" aria-hidden="true" />
                Searching approved knowledge...
              </div>
            )}

            {leadOpen && !leadDone && (
              <form
                onSubmit={handleLeadSubmit}
                className="bg-white border border-[#7047EB]/30 rounded-xl p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-[#101B3D]">Request a Consultation</h3>
                  <button
                    type="button"
                    onClick={() => setLeadOpen(false)}
                    className="text-xs text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Your name *"
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#7047EB]"
                />
                <input
                  type="email"
                  placeholder="Work email *"
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#7047EB]"
                />
                <select
                  value={leadService}
                  onChange={(e) => setLeadService(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#7047EB]"
                >
                  {services.map((s) => (
                    <option key={s.slug} value={s.title}>{s.title}</option>
                  ))}
                </select>
                <textarea
                  rows={2}
                  placeholder="Project goal (optional)"
                  value={leadMsg}
                  onChange={(e) => setLeadMsg(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#7047EB]"
                />
                {leadError && <p className="text-xs text-rose-500">{leadError}</p>}
                <button
                  type="submit"
                  disabled={leadSubmitting}
                  className="w-full py-2 text-xs font-semibold text-white bg-[#7047EB] rounded-lg hover:bg-[#5E38D6] disabled:opacity-60 cursor-pointer"
                >
                  {leadSubmitting ? 'Saving...' : 'Submit Inquiry'}
                </button>
              </form>
            )}

            {leadDone && (
              <div className="flex items-center gap-2 text-xs text-[#0E9EAA] px-1">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Consultation request saved for our team.</span>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          <div className="border-t border-slate-200 bg-white p-3 shrink-0">
            {!leadOpen && !leadDone && (
              <div className="flex justify-end mb-2">
                <button
                  type="button"
                  onClick={() => setLeadOpen(true)}
                  className="text-[11px] font-semibold text-[#7047EB] hover:underline cursor-pointer"
                >
                  Leave contact details for a callback
                </button>
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(input);
              }}
              className="flex items-center gap-2"
            >
              <label htmlFor="amw-chat-input" className="sr-only">
                Ask AMW Smart Assistant
              </label>
              <input
                id="amw-chat-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about SEO, ads, web design..."
                className="flex-1 px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#7047EB]"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#7047EB] text-white hover:bg-[#5E38D6] disabled:bg-slate-200 disabled:text-slate-400 transition-colors cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
