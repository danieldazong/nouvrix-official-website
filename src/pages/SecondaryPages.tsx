import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, X } from 'lucide-react';
import {
  CASE_STUDIES,
  INSIGHTS,
  type InsightArticle,
  type PageRoute,
} from '../data/nouvrixData';
import { ResilientImage } from '../components/ResilientImage';
import { BottomCta } from '../components/BottomCta';

interface PageNavProps {
  onNavigate: (route: PageRoute, preselectServiceSlug?: string) => void;
}

export function WorkPage({ onNavigate }: PageNavProps) {
  return (
    <div>
      <section className="bg-surface pt-20 md:pt-28 pb-16 border-b border-outline">
        <div className="max-w-5xl mx-auto px-6 md:px-8 text-center flex flex-col items-center gap-5">
          <span className="font-mono text-[12px] font-semibold text-on-accent-container uppercase tracking-[0.14em]">
            Our Work
          </span>
          <h1 className="font-display text-[40px] sm:text-[54px] md:text-[66px] lg:text-[72px] leading-[1.06] tracking-[-1.6px] font-bold text-on-surface text-balance">
            Selected client deployments &amp; measurable outcomes.
          </h1>
          <p className="font-body text-[18px] md:text-[20px] leading-[1.55] text-on-surface-variant max-w-2xl">
            From operations portals to compliance AI workspaces, every build is measured by adoption and operational time reclaimed.
          </p>
        </div>
      </section>

      <section className="bg-surface py-20">
        <div className="max-w-7xl mx-auto px-6 md:px-10 flex flex-col gap-12">
          {CASE_STUDIES.map((cs, idx) => {
            const isDark = idx % 2 === 1;
            return (
              <article
                key={cs.id}
                className={`rounded-3xl p-7 sm:p-10 lg:p-12 border grid grid-cols-1 lg:grid-cols-12 gap-10 items-center ${
                  isDark
                    ? 'bg-dark-section text-on-dark-section border-dark-border'
                    : 'bg-surface-container-low text-on-surface border-outline'
                }`}
              >
                <div className={`lg:col-span-6 flex flex-col gap-5 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                  <div
                    className={`flex items-center gap-2 font-mono text-[12px] font-semibold uppercase tracking-[0.12em] ${
                      isDark ? 'text-accent' : 'text-on-surface-variant'
                    }`}
                  >
                    <span>{cs.sector}</span>
                    <span aria-hidden="true">·</span>
                    <span>{cs.service}</span>
                  </div>
                  <h2 className="font-headline text-[30px] md:text-[36px] font-bold tracking-[-0.7px]">{cs.client}</h2>
                  <p className="font-headline text-[19px] md:text-[20px] font-medium opacity-90">{cs.headline}</p>
                  <p
                    className={`font-body text-[16px] leading-[1.6] ${
                      isDark ? 'text-dark-section-muted' : 'text-on-surface-variant'
                    }`}
                  >
                    {cs.summary}
                  </p>
                  <div
                    className={`p-5 rounded-2xl border ${
                      isDark ? 'bg-near-black border-dark-border' : 'bg-surface border-outline'
                    }`}
                  >
                    <div
                      className={`font-display text-[32px] font-bold tabular-nums ${
                        isDark ? 'text-accent' : 'text-success'
                      }`}
                    >
                      {cs.metric}
                    </div>
                    <div
                      className={`font-body text-[14px] ${
                        isDark ? 'text-dark-section-muted' : 'text-on-surface-variant'
                      }`}
                    >
                      {cs.metricSub}
                    </div>
                  </div>
                </div>
                <div className={`lg:col-span-6 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                  <div
                    className={`rounded-2xl overflow-hidden border ${
                      isDark ? 'border-dark-border bg-near-black' : 'border-outline bg-surface'
                    }`}
                  >
                    <ResilientImage
                      src={cs.imageUrl}
                      alt={cs.imageAlt}
                      dark={isDark}
                      label={cs.client}
                      className="w-full aspect-[4/3] object-cover"
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <BottomCta onNavigate={onNavigate} />
    </div>
  );
}

export function PartnershipsPage({ onNavigate }: PageNavProps) {
  return (
    <div>
      <section className="bg-surface pt-20 md:pt-28 pb-16 border-b border-outline">
        <div className="max-w-5xl mx-auto px-6 md:px-8 text-center flex flex-col items-center gap-5">
          <span className="font-mono text-[12px] font-semibold text-on-accent-container uppercase tracking-[0.14em]">
            Agency Partnerships
          </span>
          <h1 className="font-display text-[40px] sm:text-[54px] md:text-[66px] lg:text-[70px] leading-[1.06] tracking-[-1.6px] font-bold text-on-surface text-balance">
            Embedded engineering capacity for creative &amp; brand agencies.
          </h1>
          <p className="font-body text-[18px] md:text-[20px] leading-[1.55] text-on-surface-variant max-w-2xl">
            When your brand strategy or design studio wins complex web app, SaaS, or AI integration scopes, Nouvrix operates quietly behind your client relationship—or co-delivers side by side.
          </p>
        </div>
      </section>

      <section className="bg-surface py-20">
        <div className="max-w-6xl mx-auto px-6 md:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: 'White-Label Execution',
              desc: 'We integrate into your Slack and project cadence under strict NDA, delivering production code under your agency banner.',
            },
            {
              title: 'Technical Pre-Sales',
              desc: 'Need accurate architecture sizing and timeline estimates before pitching a client? We co-author the technical proposal.',
            },
            {
              title: 'Predictable Margin',
              desc: 'Fixed milestone quotes or dedicated monthly pods so your agency protects delivery margin without full-time overhead.',
            },
          ].map((card) => (
            <div key={card.title} className="p-8 rounded-2xl bg-surface-container-low border border-outline flex flex-col gap-3.5">
              <h2 className="font-headline text-[22px] font-semibold text-on-surface">{card.title}</h2>
              <p className="font-body text-[15px] md:text-[16px] leading-[1.6] text-on-surface-variant">{card.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <BottomCta
        title="Interested in an agency partnership?"
        subtitle="Tell us about your upcoming pipeline and how your creative team prefers to collaborate."
        onNavigate={onNavigate}
      />
    </div>
  );
}

export function CareersPage({ onNavigate }: PageNavProps) {
  return (
    <div>
      <section className="bg-surface pt-20 md:pt-28 pb-16 border-b border-outline">
        <div className="max-w-5xl mx-auto px-6 md:px-8 text-center flex flex-col items-center gap-5">
          <span className="font-mono text-[12px] font-semibold text-on-accent-container uppercase tracking-[0.14em]">
            Careers &amp; Collaborators
          </span>
          <h1 className="font-display text-[40px] sm:text-[54px] md:text-[66px] lg:text-[70px] leading-[1.06] tracking-[-1.6px] font-bold text-on-surface text-balance">
            Senior builders who care about real users.
          </h1>
          <p className="font-body text-[18px] md:text-[20px] leading-[1.55] text-on-surface-variant max-w-2xl">
            Nouvrix stays intentionally lean. We work with senior full-stack TypeScript engineers, product designers, and applied AI specialists on flexible project collaborations.
          </p>
        </div>
      </section>

      <section className="bg-surface py-20">
        <div className="max-w-5xl mx-auto px-6 md:px-8 flex flex-col gap-5">
          {[
            {
              role: 'Senior Full-Stack Product Engineer',
              meta: 'Remote · Project & Retainer Collaboration',
              summary: 'Architect React/TypeScript interfaces, PostgreSQL schemas, and clean API integrations.',
            },
            {
              role: 'Product & Systems Designer',
              meta: 'Remote · Contract Collaboration',
              summary: 'Translate complex operational workflows into crisp, low-friction editorial and application UI.',
            },
            {
              role: 'Applied AI & Automation Engineer',
              meta: 'Remote · Project Collaboration',
              summary: 'Build multi-tenant retrieval pipelines, evaluation suites, and reliable CRM/ERP webhook workers.',
            },
          ].map((open) => (
            <div
              key={open.role}
              className="p-7 md:p-8 rounded-2xl bg-surface-container-low border border-outline flex flex-col sm:flex-row sm:items-center justify-between gap-5"
            >
              <div>
                <span className="font-mono text-[12px] font-semibold text-success uppercase tracking-[0.08em]">{open.meta}</span>
                <h2 className="font-headline text-[22px] font-semibold text-on-surface mt-1.5">
                  {open.role}
                </h2>
                <p className="font-body text-[15px] md:text-[16px] leading-[1.55] text-on-surface-variant mt-1.5">{open.summary}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="px-6 py-3 rounded-full bg-primary text-on-primary hover:bg-dark-section font-label text-[14px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                Introduce Yourself
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function InsightsPage({ onNavigate }: PageNavProps) {
  const [activeArticle, setActiveArticle] = useState<InsightArticle | null>(null);

  return (
    <div>
      <section className="bg-surface pt-20 md:pt-28 pb-16 border-b border-outline">
        <div className="max-w-5xl mx-auto px-6 md:px-8 text-center flex flex-col items-center gap-5">
          <span className="font-mono text-[12px] font-semibold text-on-accent-container uppercase tracking-[0.14em]">
            Insights
          </span>
          <h1 className="font-display text-[40px] sm:text-[54px] md:text-[66px] lg:text-[70px] leading-[1.06] tracking-[-1.6px] font-bold text-on-surface text-balance">
            Notes on scoping, software craft, and practical AI.
          </h1>
          <p className="font-body text-[18px] md:text-[20px] leading-[1.55] text-on-surface-variant max-w-2xl">
            Field notes from shipping client platforms and operating our own software products.
          </p>
        </div>
      </section>

      <section className="bg-surface py-20">
        <div className="max-w-6xl mx-auto px-6 md:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {INSIGHTS.map((article) => (
            <article
              key={article.id}
              className="p-8 rounded-2xl bg-surface-container-low border border-outline flex flex-col justify-between gap-6"
            >
              <div className="flex flex-col gap-3.5">
                <div className="flex items-center gap-2 font-body text-[13px] text-on-surface-variant">
                  <span className="font-medium text-success">{article.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.readTime}</span>
                </div>
                <h2 className="font-headline text-[21px] font-semibold text-on-surface leading-[1.3]">
                  {article.title}
                </h2>
                <p className="font-body text-[15px] leading-[1.6] text-on-surface-variant">
                  {article.excerpt}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(article)}
                className="inline-flex items-center gap-1.5 font-label text-[14px] font-semibold text-on-surface hover:text-success transition-colors w-fit cursor-pointer"
              >
                <span>Read Note</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      </section>

      {activeArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="insight-modal-title"
          className="fixed inset-0 z-50 bg-near-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="bg-surface border border-outline rounded-3xl max-w-xl w-full p-7 md:p-9 flex flex-col gap-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-body text-[13px] text-on-surface-variant flex items-center gap-2">
                  <span className="text-success font-medium">{activeArticle.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeArticle.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeArticle.readTime}</span>
                </div>
                <h3 id="insight-modal-title" className="font-headline text-[24px] font-bold text-on-surface mt-2">
                  {activeArticle.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close article"
                onClick={() => setActiveArticle(null)}
                className="w-9 h-9 rounded-full border border-outline inline-flex items-center justify-center text-on-surface hover:bg-surface-container-low shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="font-body text-[16px] leading-[1.6] text-on-surface-variant">
              {activeArticle.excerpt}
            </p>
            <div className="p-5 rounded-2xl bg-surface-container-low border border-outline flex flex-col gap-2.5">
              <span className="font-label text-[13px] font-semibold text-on-surface">
                Key Takeaways
              </span>
              <ul className="flex flex-col gap-2 text-[15px] text-on-surface-variant list-disc pl-5">
                {activeArticle.keyTakeaways.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                className="px-6 py-2.5 rounded-full border border-outline font-label text-[14px] font-medium text-on-surface cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveArticle(null);
                  onNavigate('start-project');
                }}
                className="px-7 py-2.5 rounded-full bg-primary text-on-primary font-label text-[14px] font-semibold cursor-pointer"
              >
                Discuss a Project →
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomCta onNavigate={onNavigate} />
    </div>
  );
}

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please include a brief note (at least 10 characters).');
      return;
    }
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch('/api/start-project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionType: 'general_inquiry',
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          website: honeypot,
        }),
      });
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;

      // Success is shown only when the server explicitly confirms handling.
      if (!response.ok || data?.ok !== true) {
        setError(
          data?.error ||
            'We could not send your message right now. Please email hello@nouvrix.com directly.'
        );
        return;
      }
      setSent(true);
    } catch {
      setError(
        'Network error while sending your message. Please try again or email hello@nouvrix.com directly.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="bg-surface py-20 md:py-24">
      <div className="max-w-6xl mx-auto px-6 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 flex flex-col gap-5">
          <span className="font-mono text-[12px] font-semibold text-on-accent-container uppercase tracking-[0.14em]">
            Contact
          </span>
          <h1 className="font-display text-[38px] md:text-[50px] leading-[1.08] tracking-[-1.2px] font-bold text-on-surface">
            Start a direct conversation.
          </h1>
          <p className="font-body text-[17px] leading-[1.6] text-on-surface-variant">
            Reach out for general inquiries, partnership proposals, or press questions. For scoped project estimates, use our Project Blueprint form.
          </p>
          <div className="pt-2">
            <span className="block font-label text-[13px] text-on-surface-variant">Direct Email</span>
            <a href="mailto:hello@nouvrix.com" className="font-body text-[16px] font-semibold text-success hover:underline">
              hello@nouvrix.com
            </a>
          </div>
        </div>

        <div className="lg:col-span-7 p-8 md:p-9 rounded-3xl bg-surface-container-low border border-outline">
          {sent ? (
            <div className="flex flex-col gap-4">
              <div className="w-11 h-11 rounded-full bg-accent text-on-accent flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h2 className="font-headline text-[26px] font-bold text-on-surface">
                Message received
              </h2>
              <p className="font-body text-[16px] text-on-surface-variant">
                Thanks, {name.trim()}. We will reply to <span className="font-medium text-on-surface">{email.trim()}</span> shortly.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setMessage('');
                }}
                className="w-fit px-7 py-3 rounded-full bg-primary text-on-primary font-label text-[14px] font-semibold cursor-pointer"
              >
                Send Another Note
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
              <div>
                <label htmlFor="c-name" className="block font-label text-[14px] font-semibold text-on-surface mb-2">
                  Name
                </label>
                <input
                  id="c-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jordan Lee"
                  className="w-full px-4 py-3 rounded-xl bg-surface border border-outline font-body text-[15px]"
                />
              </div>
              <div>
                <label htmlFor="c-email" className="block font-label text-[14px] font-semibold text-on-surface mb-2">
                  Email
                </label>
                <input
                  id="c-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jordan@company.com"
                  className="w-full px-4 py-3 rounded-xl bg-surface border border-outline font-body text-[15px]"
                />
              </div>
              <div>
                <label htmlFor="c-msg" className="block font-label text-[14px] font-semibold text-on-surface mb-2">
                  Message
                </label>
                <textarea
                  id="c-msg"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we help?"
                  className="w-full px-4 py-3 rounded-xl bg-surface border border-outline font-body text-[15px]"
                />
              </div>
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="c-website">Website</label>
                <input
                  id="c-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>
              {error && (
                <div role="alert" className="px-4 py-3 rounded-xl bg-error-container text-on-error-container text-[14px]">
                  {error}
                </div>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="w-fit px-8 py-3.5 rounded-full bg-primary text-on-primary hover:bg-dark-section font-label text-[14px] font-semibold transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {submitting ? 'Sending…' : 'Send Message →'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

export function LegalPage({ mode, onNavigate }: { mode: 'privacy' | 'terms'; onNavigate: (route: PageRoute) => void }) {
  return (
    <section className="bg-surface py-20 md:py-24">
      <div className="max-w-3xl mx-auto px-6 md:px-8 flex flex-col gap-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('privacy')}
            className={`px-5 py-2 rounded-full font-label text-[14px] font-medium cursor-pointer ${
              mode === 'privacy'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-low text-on-surface-variant border border-outline'
            }`}
          >
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => onNavigate('terms')}
            className={`px-5 py-2 rounded-full font-label text-[14px] font-medium cursor-pointer ${
              mode === 'terms'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-low text-on-surface-variant border border-outline'
            }`}
          >
            Terms of Engagement
          </button>
        </div>

        <h1 className="font-display text-[38px] md:text-[46px] font-bold text-on-surface tracking-[-1px]">
          {mode === 'privacy' ? 'Privacy Policy' : 'Terms of Engagement'}
        </h1>
        <p className="font-body text-[17px] leading-[1.65] text-on-surface-variant">
          {mode === 'privacy'
            ? 'Nouvrix collects only the contact and project scoping information you voluntarily submit through our intake forms. We never sell, rent, or distribute client inquiries or proprietary product briefs to third parties.'
            : 'All custom software engineering engagements are governed by a written Statement of Work specifying deliverables, milestone schedules, and full intellectual property assignment upon payment.'}
        </p>
        <p className="font-body text-[17px] leading-[1.65] text-on-surface-variant">
          {mode === 'privacy'
            ? 'For data deletion requests or security documentation inquiries, contact hello@nouvrix.com.'
            : 'Independent software products operated by Nouvrix (including GraceHush and TaleBrim) are subject to their respective in-product subscription and usage terms.'}
        </p>
      </div>
    </section>
  );
}
