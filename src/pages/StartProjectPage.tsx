import { useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { SERVICES, type PageRoute } from '../data/nouvrixData';
import {
  DEFAULT_START_PROJECT_BUDGET,
  START_PROJECT_BUDGET_OPTIONS,
} from '../pricing/startProjectOptions';
import { getServiceScopeEstimates } from '../pricing/serviceEstimates';
import { AttachmentPicker } from '../components/AttachmentPicker';

interface StartProjectPageProps {
  initialServiceSlug?: string;
  initialBudget?: string;
  initialSummary?: string;
  onNavigate: (route: PageRoute) => void;
}

const BUDGET_OPTIONS: readonly string[] = START_PROJECT_BUDGET_OPTIONS;

const TIMELINE_OPTIONS = [
  'Immediate (within 2 weeks)',
  '1–2 months',
  '3+ months / Flexible',
];

export function StartProjectPage({
  initialServiceSlug,
  initialBudget,
  initialSummary,
  onNavigate,
}: StartProjectPageProps) {
  const [selectedService, setSelectedService] = useState<string>(
    initialServiceSlug && SERVICES.some((s) => s.slug === initialServiceSlug)
      ? initialServiceSlug
      : SERVICES[0].slug
  );
  const [budget, setBudget] = useState<string>(
    initialBudget && BUDGET_OPTIONS.includes(initialBudget) ? initialBudget : DEFAULT_START_PROJECT_BUDGET
  );
  const [timeline, setTimeline] = useState<string>(TIMELINE_OPTIONS[0]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [summary, setSummary] = useState(initialSummary ?? '');
  // Prototype: files are chosen and previewed locally but never uploaded or sent (no secure storage yet).
  const [attachments, setAttachments] = useState<File[]>([]);
  const [websiteHoneypot, setWebsiteHoneypot] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [referenceId, setReferenceId] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const selectedServiceObj = SERVICES.find((s) => s.slug === selectedService) ?? SERVICES[0];
  const scopeEstimates = getServiceScopeEstimates(selectedServiceObj.slug);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedSummary = summary.trim();

    if (!trimmedName) {
      setErrorMsg('Please enter your name so we know who to address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid work email address.');
      return;
    }
    if (trimmedSummary.length < 15) {
      setErrorMsg('Please share a brief overview of what you want to build (at least 15 characters).');
      return;
    }

    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/start-project', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          selectedService,
          budget,
          timeline,
          name: trimmedName,
          email: trimmedEmail,
          company: company.trim(),
          summary: trimmedSummary,
          website: websiteHoneypot,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        referenceId?: string;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setErrorMsg(
          data.error ||
            'Unable to send your project blueprint right now. Please try again or email hello@nouvrix.com.'
        );
        return;
      }

      setReferenceId(data.referenceId ?? null);
      setSubmitted(true);
    } catch {
      setErrorMsg(
        'Network error while sending your project blueprint. Please check your connection and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <section className="bg-surface py-20">
        <div className="max-w-2xl mx-auto px-6 md:px-8">
          <div className="rounded-3xl bg-dark-section text-on-dark-section border border-dark-border p-8 md:p-12 flex flex-col gap-5">
            <div className="w-12 h-12 rounded-full bg-accent text-on-accent flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <span className="font-mono text-[12px] text-accent uppercase tracking-[0.12em]">
              Blueprint Received{referenceId ? ` · ${referenceId}` : ''}
            </span>
            <h1 className="font-display text-[34px] md:text-[40px] font-bold leading-[1.12] tracking-[-0.8px]">
              Thanks, {name.trim()}. Your project brief is ready for review.
            </h1>
            <p className="font-body text-[16px] leading-[1.6] text-dark-section-muted">
              A confirmation email has been sent to{' '}
              <span className="text-on-dark-section font-medium">{email.trim()}</span>, and a copy of your brief has been delivered to{' '}
              <span className="text-on-dark-section font-medium">daniel@nouvrix.com</span>. A senior partner will reply within 1–2 business days with recommended architecture notes and scheduling options.
            </p>

            <div className="rounded-2xl bg-near-black border border-dark-border p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-[14px]">
              <div>
                <span className="block text-dark-section-muted">Selected Service</span>
                <span className="font-semibold text-on-dark-section">{selectedServiceObj.title}</span>
              </div>
              <div>
                <span className="block text-dark-section-muted">Anticipated Budget</span>
                <span className="font-headline font-semibold text-accent tabular-nums">{budget}</span>
              </div>
              <div>
                <span className="block text-dark-section-muted">Target Start</span>
                <span className="font-semibold text-on-dark-section">{timeline}</span>
              </div>
              <div>
                <span className="block text-dark-section-muted">Organization</span>
                <span className="font-semibold text-on-dark-section">
                  {company.trim() || 'Independent / Founder'}
                </span>
              </div>
            </div>

            {attachments.length > 0 && (
              <p className="font-body text-[13px] leading-[1.5] text-dark-section-muted" role="note">
                Note: the {attachments.length === 1 ? 'file' : attachments.length + ' files'} you selected {attachments.length === 1 ? 'was' : 'were'} not uploaded or sent. Attachments are not available yet, so please reply to our confirmation email with your references.
              </p>
            )}

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('services')}
                className="px-7 py-3 rounded-full bg-accent text-on-accent hover:bg-accent-container font-label text-[14px] font-semibold transition-colors cursor-pointer"
              >
                Back to Services
              </button>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-7 py-3 rounded-full border border-dark-border text-on-dark-section hover:border-accent font-label text-[14px] font-medium transition-colors cursor-pointer"
              >
                Edit Submission
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-surface py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <button
          type="button"
          onClick={() => onNavigate('services')}
          className="inline-flex items-center gap-2 font-label text-[14px] font-medium text-on-surface-variant hover:text-on-surface transition-colors mb-8 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Services</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/*
            Desktop: form on the left (7/12), intro + selected-focus overview on the right (5/12),
            sticky while the form scrolls, only when the viewport is tall enough to show the whole overview
            (it now includes the preliminary estimate, so it is ~680px tall at xl and ~825px at lg).
            Below `lg` the wrapper uses `display: contents`, so its children join the grid and
            `order` gives: intro, overview, form (the overview stays near the top instead of below a long form).
          */}
          <div className="contents lg:flex lg:flex-col lg:gap-5 lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:self-start lg:top-28 lg:[@media(min-height:960px)]:sticky xl:[@media(min-height:840px)]:sticky">
            <div className="order-1 lg:order-none flex flex-col gap-5">
              <span className="font-mono text-[12px] font-semibold text-on-accent-container uppercase tracking-[0.14em]">
                Start a Project
              </span>
              <h1 className="font-display text-[38px] md:text-[50px] leading-[1.08] tracking-[-1.2px] font-bold text-on-surface">
                Project Scoping Blueprint
              </h1>
              <p className="font-body text-[17px] md:text-[18px] leading-[1.6] text-on-surface-variant">
                Share what you are building, where your current tools fall short, and your ideal timeline. We respond with concrete scoping questions and transparent cost bands.
              </p>
            </div>

            <div className="order-2 lg:order-none p-7 rounded-2xl bg-dark-section text-on-dark-section border border-dark-border flex flex-col gap-3.5 lg:mt-2">
              <span className="font-mono text-[12px] text-accent uppercase tracking-[0.12em]">
                Currently Selected Focus
              </span>
              <h2 className="font-headline text-[22px] font-bold">
                {selectedServiceObj.title}
              </h2>
              <p className="font-body text-[15px] leading-[1.55] text-dark-section-muted">
                {selectedServiceObj.leadOutcome}
              </p>
              {scopeEstimates && (
                <div className="pt-3 border-t border-dark-border flex flex-col gap-2 font-label text-[13px] tabular-nums">
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-dark-section-muted">
                    Preliminary estimate · not a quote
                  </span>
                  {scopeEstimates.map((scope) => (
                    <div key={scope.scopeLevelId} className="flex items-baseline justify-between gap-3">
                      <span className="text-dark-section-muted">{scope.scopeTitle}</span>
                      <span className="text-right">
                        <span className="font-semibold text-accent">{scope.priceDisplay}</span>
                        {scope.weeksDisplay && (
                          <span className="text-dark-section-muted"> · {scope.weeksDisplay}</span>
                        )}
                      </span>
                    </div>
                  ))}
                  <p className="font-body text-[12px] leading-[1.5] text-dark-section-muted">
                    Planning ranges only. Final pricing and timelines are confirmed after we review your requirements.
                  </p>
                </div>
              )}
              <div className="pt-3 border-t border-dark-border flex items-baseline justify-between gap-3 font-label text-[13px]">
                <span className="text-dark-section-muted">Your anticipated budget</span>
                <span className="font-semibold text-on-dark-section tabular-nums" data-testid="overview-budget">
                  {budget}
                </span>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="order-3 lg:order-none lg:col-span-7 lg:col-start-1 lg:row-start-1 p-7 sm:p-9 rounded-3xl bg-surface-container-low border border-outline flex flex-col gap-6"
          >
            <div>
              <label className="block font-label text-[14px] font-semibold text-on-surface mb-3">
                1. Which capability matches best?
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SERVICES.map((service) => {
                  const active = selectedService === service.slug;
                  return (
                    <button
                      key={service.slug}
                      type="button"
                      onClick={() => setSelectedService(service.slug)}
                      className={`text-left px-4.5 py-3.5 rounded-xl border transition-colors cursor-pointer ${
                        active
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-surface text-on-surface border-outline hover:border-primary'
                      }`}
                    >
                      <span
                        className={`block font-mono text-[11px] uppercase ${
                          active ? 'text-accent' : 'text-on-surface-variant'
                        }`}
                      >
                        {service.index}
                      </span>
                      <span className="font-label text-[14px] font-semibold">{service.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="bp-budget"
                  className="block font-label text-[14px] font-semibold text-on-surface mb-2"
                >
                  2. Anticipated investment
                </label>
                <select
                  id="bp-budget"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-surface border border-outline font-body text-[15px] text-on-surface focus:outline-none focus:border-primary"
                >
                  {BUDGET_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="bp-timeline"
                  className="block font-label text-[14px] font-semibold text-on-surface mb-2"
                >
                  3. Target kickoff
                </label>
                <select
                  id="bp-timeline"
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-surface border border-outline font-body text-[15px] text-on-surface focus:outline-none focus:border-primary"
                >
                  {TIMELINE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="bp-name"
                  className="block font-label text-[14px] font-semibold text-on-surface mb-2"
                >
                  Full name <span className="text-error">*</span>
                </label>
                <input
                  id="bp-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full px-4 py-3 rounded-xl bg-surface border border-outline font-body text-[15px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="bp-email"
                  className="block font-label text-[14px] font-semibold text-on-surface mb-2"
                >
                  Work email <span className="text-error">*</span>
                </label>
                <input
                  id="bp-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@company.com"
                  className="w-full px-4 py-3 rounded-xl bg-surface border border-outline font-body text-[15px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="bp-company"
                className="block font-label text-[14px] font-semibold text-on-surface mb-2"
              >
                Company or product name
              </label>
              <input
                id="bp-company"
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Northstar Logistics"
                className="w-full px-4 py-3 rounded-xl bg-surface border border-outline font-body text-[15px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor="bp-summary"
                className="block font-label text-[14px] font-semibold text-on-surface mb-2"
              >
                What are you looking to build or improve? <span className="text-error">*</span>
              </label>
              <textarea
                id="bp-summary"
                rows={4}
                required
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Describe your users, core workflow, or the manual bottlenecks you want to eliminate..."
                className="w-full px-4 py-3 rounded-xl bg-surface border border-outline font-body text-[15px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary"
              />
            </div>

            <AttachmentPicker files={attachments} onChange={setAttachments} />

            <div className="sr-only" aria-hidden="true">
              <label htmlFor="bp-website">Website</label>
              <input
                id="bp-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={websiteHoneypot}
                onChange={(e) => setWebsiteHoneypot(e.target.value)}
              />
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="px-4 py-3 rounded-xl bg-error-container text-on-error-container font-body text-[14px] font-medium"
              >
                {errorMsg}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <span className="font-body text-[13px] text-on-surface-variant">
                Direct reply from a senior studio lead within 2 business days.
              </span>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-8 py-3.5 rounded-full bg-primary text-on-primary hover:bg-dark-section disabled:opacity-60 disabled:cursor-not-allowed font-label text-[15px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isSubmitting ? 'Sending Blueprint...' : 'Submit Project Blueprint →'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
