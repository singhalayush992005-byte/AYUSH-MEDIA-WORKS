import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, Loader2, Sparkles, X } from 'lucide-react';
import { submitLead } from '../services/firestoreService';
import { isValidEmail } from '../utils/validation';

interface PromoPopupProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (path: string) => void;
}

export function PromoPopup({ isOpen, onClose, onNavigate }: PromoPopupProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleClose = () => {
    if (submitted) {
      setSubmitted(false);
      setName('');
      setEmail('');
      setWebsite('');
    }
    setError('');
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen && submitted) {
      setSubmitted(false);
      setName('');
      setEmail('');
      setWebsite('');
    }
  }, [isOpen, submitted]);

  if (!isOpen) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');

    if (honeypot.trim().length > 0) {
      setError('Submission rejected.');
      return;
    }
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      await submitLead({
        name,
        email,
        company: website,
        serviceInterest: 'Free Website & SEO Audit',
        message: `Claimed website popup audit offer.${website.trim() ? ` Website: ${website.trim()}` : ''}`,
        source: 'consultation',
      });
      setSubmitted(true);
    } catch {
      setError('Unable to submit right now. Please try again or visit /contact.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="amw-popup-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#101B3D]/65 backdrop-blur-xs"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-slate-200 shadow-2xl grid grid-cols-1 md:grid-cols-12 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Close popup"
          onClick={handleClose}
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-[#101B3D] flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left accent panel */}
        <div className="md:col-span-5 bg-[#101B3D] text-white p-7 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#12C8D5] mb-3">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Limited Monthly Slots
            </div>
            <h2
              id="amw-popup-title"
              className="font-display text-2xl font-bold leading-tight tracking-tight"
            >
              Get a free website &amp; SEO growth audit.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed mt-3">
              We will review your site speed, search rankings, and ad funnel—and send a prioritized 3-step action plan within 48 hours.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              handleClose();
              onNavigate('/store');
            }}
            className="mt-6 pt-5 border-t border-white/15 inline-flex items-center gap-1.5 text-xs font-semibold text-[#12C8D5] hover:text-white transition-colors text-left cursor-pointer"
          >
            Or explore ready-made Digital Store kits
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Right form panel */}
        <div className="md:col-span-7 p-7">
          {submitted ? (
            <div role="status" className="text-center py-6">
              <CheckCircle2 className="w-11 h-11 text-[#12C8D5] mx-auto mb-3" />
              <h3 className="font-display text-xl font-bold text-[#101B3D]">
                Audit Request Confirmed
              </h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Thanks, {name.trim()}. Our strategy team will email your personalized growth notes to {email.trim()}.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-6 px-5 py-2.5 text-xs font-semibold text-white bg-[#7047EB] rounded-lg hover:bg-[#5E38D6] cursor-pointer"
              >
                Back to Website
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
              {/* Honeypot */}
              <input
                type="text"
                name="company_fax"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="hidden"
                aria-hidden="true"
              />

              <div>
                <h3 className="font-display text-lg font-bold text-[#101B3D]">
                  Claim your complimentary review
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  No obligation. Sent straight by a senior strategist.
                </p>
              </div>

              <div>
                <label htmlFor="popup-name" className="block text-xs font-medium text-[#101B3D] mb-1">
                  Your Name *
                </label>
                <input
                  id="popup-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 text-[#101B3D] focus:outline-none focus:ring-2 focus:ring-[#7047EB]"
                />
              </div>

              <div>
                <label htmlFor="popup-email" className="block text-xs font-medium text-[#101B3D] mb-1">
                  Work Email *
                </label>
                <input
                  id="popup-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 text-[#101B3D] focus:outline-none focus:ring-2 focus:ring-[#7047EB]"
                />
              </div>

              <div>
                <label htmlFor="popup-site" className="block text-xs font-medium text-[#101B3D] mb-1">
                  Website URL (optional)
                </label>
                <input
                  id="popup-site"
                  type="text"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="yourwebsite.com"
                  className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 text-[#101B3D] focus:outline-none focus:ring-2 focus:ring-[#7047EB]"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs text-rose-600 font-medium">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm font-semibold text-white bg-[#7047EB] rounded-lg hover:bg-[#5E38D6] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                Send Me My Free Audit
              </button>

              <button
                type="button"
                onClick={handleClose}
                className="w-full text-center text-xs text-slate-500 hover:text-[#101B3D] py-1 cursor-pointer"
              >
                Maybe later
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
