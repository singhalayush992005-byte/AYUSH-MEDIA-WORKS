import { useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { submitContactMessage, submitLead } from '../services/firestoreService';
import { validateLeadInput } from '../utils/validation';
import type { ServiceItem } from '../types/models';

interface LeadFormProps {
  services: ServiceItem[];
  source: 'contact_form' | 'consultation';
  defaultService?: string;
  submitLabel?: string;
  includeSubject?: boolean;
  darkSurface?: boolean;
}

export function LeadForm({
  services,
  source,
  defaultService = 'SEO Services',
  submitLabel = 'Request Consultation',
  includeSubject = false,
  darkSurface = false,
}: LeadFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [serviceInterest, setServiceInterest] = useState(defaultService);
  const [budget, setBudget] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const labelClass = darkSurface ? 'text-slate-200' : 'text-[#101B3D]';
  const inputClass = darkSurface
    ? 'w-full px-3.5 py-2.5 text-sm rounded-lg bg-white/10 border border-white/20 text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#12C8D5]'
    : 'w-full px-3.5 py-2.5 text-sm rounded-lg bg-white border border-slate-300 text-[#101B3D] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7047EB]';

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitError('');
    const result = validateLeadInput({
      name,
      email,
      phone,
      company,
      serviceInterest,
      budget,
      message,
      honeypot,
    });
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await submitLead({
        name,
        email,
        phone,
        company,
        serviceInterest,
        budget,
        message,
        source,
      });
      if (includeSubject) {
        await submitContactMessage({
          name,
          email,
          subject: subject.trim() || `${serviceInterest} Inquiry`,
          message,
        });
      }
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setCompany('');
      setBudget('');
      setSubject('');
      setMessage('');
    } catch {
      setSubmitError('We could not send your inquiry right now. Please try again or email hello@ayushmediaworks.com.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div
        role="status"
        className={`rounded-xl border p-8 text-center ${
          darkSurface
            ? 'bg-white/10 border-white/20 text-white'
            : 'bg-white border-slate-200 text-[#101B3D]'
        }`}
      >
        <CheckCircle2 className="w-10 h-10 text-[#12C8D5] mx-auto mb-3" />
        <h3 className="font-display text-xl font-bold mb-2">Inquiry Received</h3>
        <p className={`text-sm mb-5 ${darkSurface ? 'text-slate-200' : 'text-slate-600'}`}>
          Thank you for reaching out to Ayush Media Works. Our strategy team will review your project details and follow up within one business day.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="px-4 py-2 text-xs font-semibold text-white bg-[#7047EB] rounded-lg hover:bg-[#5E38D6] transition-colors"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {/* Honeypot spam protection field */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor={`lead-name-${source}`} className={`block text-xs font-medium mb-1.5 ${labelClass}`}>
            Full Name *
          </label>
          <input
            id={`lead-name-${source}`}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className={inputClass}
          />
          {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name}</p>}
        </div>

        <div>
          <label htmlFor={`lead-email-${source}`} className={`block text-xs font-medium mb-1.5 ${labelClass}`}>
            Work Email *
          </label>
          <input
            id={`lead-email-${source}`}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className={inputClass}
          />
          {errors.email && <p className="mt-1 text-xs text-rose-500">{errors.email}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor={`lead-phone-${source}`} className={`block text-xs font-medium mb-1.5 ${labelClass}`}>
            Phone (optional)
          </label>
          <input
            id={`lead-phone-${source}`}
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 ..."
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor={`lead-company-${source}`} className={`block text-xs font-medium mb-1.5 ${labelClass}`}>
            Company / Website (optional)
          </label>
          <input
            id={`lead-company-${source}`}
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="company.com"
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor={`lead-service-${source}`} className={`block text-xs font-medium mb-1.5 ${labelClass}`}>
            Service Interest *
          </label>
          <select
            id={`lead-service-${source}`}
            value={serviceInterest}
            onChange={(e) => setServiceInterest(e.target.value)}
            className={inputClass}
          >
            {services.map((s) => (
              <option key={s.slug} value={s.title} className="text-[#101B3D]">
                {s.title}
              </option>
            ))}
            <option value="Full-Service Growth Retainer" className="text-[#101B3D]">
              Full-Service Growth Retainer
            </option>
          </select>
          {errors.serviceInterest && <p className="mt-1 text-xs text-rose-500">{errors.serviceInterest}</p>}
        </div>

        <div>
          <label htmlFor={`lead-budget-${source}`} className={`block text-xs font-medium mb-1.5 ${labelClass}`}>
            Estimated Monthly Budget
          </label>
          <select
            id={`lead-budget-${source}`}
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className={inputClass}
          >
            <option value="" className="text-[#101B3D]">Select range (optional)</option>
            <option value="Under $1,000" className="text-[#101B3D]">Under $1,000</option>
            <option value="$1,000 – $2,500" className="text-[#101B3D]">$1,000 – $2,500</option>
            <option value="$2,500 – $5,000" className="text-[#101B3D]">$2,500 – $5,000</option>
            <option value="$5,000+" className="text-[#101B3D]">$5,000+</option>
          </select>
        </div>
      </div>

      {includeSubject && (
        <div>
          <label htmlFor={`lead-subject-${source}`} className={`block text-xs font-medium mb-1.5 ${labelClass}`}>
            Subject
          </label>
          <input
            id={`lead-subject-${source}`}
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Brief subject line"
            className={inputClass}
          />
        </div>
      )}

      <div>
        <label htmlFor={`lead-message-${source}`} className={`block text-xs font-medium mb-1.5 ${labelClass}`}>
          Project Details *
        </label>
        <textarea
          id={`lead-message-${source}`}
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your goals, current challenges, or target launch window."
          className={inputClass}
        />
        {errors.message && <p className="mt-1 text-xs text-rose-500">{errors.message}</p>}
      </div>

      {(errors.form || submitError) && (
        <p role="alert" className="text-xs text-rose-500 font-medium">
          {errors.form || submitError}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#7047EB] rounded-lg hover:bg-[#5E38D6] disabled:opacity-60 transition-colors cursor-pointer"
      >
        {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
        {submitting ? 'Sending...' : submitLabel}
      </button>
    </form>
  );
}
