import { useState } from 'react';
import { ArrowRight, Check, ChevronDown } from 'lucide-react';
import { PRICING_TIERS, type PageRoute } from '../data/nouvrixData';
import { BottomCta } from '../components/BottomCta';

interface PricingPageProps {
  onNavigate: (route: PageRoute, preselectServiceSlug?: string) => void;
}

const SCOPE_MODIFIERS = [
  { id: 'auth-billing', label: 'Role-based workspaces & Stripe subscriptions', minAdd: 3500, maxAdd: 6000, weeksAdd: 2 },
  { id: 'ai-rag', label: 'Private AI assistant & document citations', minAdd: 4500, maxAdd: 8000, weeksAdd: 2 },
  { id: 'crm-sync', label: 'Two-way CRM, ERP, or billing integrations', minAdd: 2500, maxAdd: 5000, weeksAdd: 1 },
  { id: 'mobile-companion', label: 'iOS & Android companion experience', minAdd: 9000, maxAdd: 14000, weeksAdd: 4 },
];

const FAQS = [
  {
    q: 'Do we own 100% of the code and design assets?',
    a: 'Yes. Everything designed and engineered for your engagement transfers cleanly to your repositories and cloud accounts upon milestone completion.',
  },
  {
    q: 'How are milestone payments structured?',
    a: 'Fixed-scope engagements typically run 40% at kickoff, 30% at core feature staging, and 30% upon production launch sign-off.',
  },
  {
    q: 'Can we start with a smaller discovery or architecture sprint?',
    a: 'Yes. For complex operational apps or multi-system integrations, we offer a 1-to-2 week Blueprint Sprint that produces schemas, wireframes, and a locked build quote.',
  },
];

export function PricingPage({ onNavigate }: PricingPageProps) {
  const [selectedTierId, setSelectedTierId] = useState<string>('mvp-webapp');
  const [selectedMods, setSelectedMods] = useState<string[]>(['auth-billing']);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const baseTier = PRICING_TIERS.find((t) => t.id === selectedTierId) ?? PRICING_TIERS[1];

  const toggleMod = (id: string) => {
    setSelectedMods((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const addedMin = SCOPE_MODIFIERS.filter((m) => selectedMods.includes(m.id)).reduce((sum, m) => sum + m.minAdd, 0);
  const addedMax = SCOPE_MODIFIERS.filter((m) => selectedMods.includes(m.id)).reduce((sum, m) => sum + m.maxAdd, 0);
  const addedWeeks = SCOPE_MODIFIERS.filter((m) => selectedMods.includes(m.id)).reduce((sum, m) => sum + m.weeksAdd, 0);

  const totalMin = baseTier.baseMin + addedMin;
  const totalMax = baseTier.baseMax + addedMax;
  const totalWeeks = baseTier.baseWeeks + addedWeeks;
  const isRetainer = baseTier.id === 'studio-partner';

  return (
    <div>
      {/* Hero */}
      <section className="bg-surface pt-20 pb-14 border-b border-outline">
        <div className="max-w-4xl mx-auto px-6 md:px-8 text-center flex flex-col items-center gap-4">
          <span className="font-label text-[11px] font-semibold text-on-accent-container uppercase tracking-[0.14em]">
            Pricing Guide
          </span>
          <h1 className="font-display text-[36px] md:text-[56px] leading-[1.1] tracking-[-1.4px] font-semibold text-on-surface text-balance">
            Clear ranges before you commit to a call.
          </h1>
          <p className="font-body text-[17px] leading-[27px] text-on-surface-variant max-w-2xl">
            Every project is scoped transparently around deliverables and timeline. Use our baseline tiers and estimator below to gauge investment.
          </p>
        </div>
      </section>

      {/* Tiers Grid */}
      <section className="bg-surface py-16">
        <div className="max-w-6xl mx-auto px-6 md:px-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {PRICING_TIERS.map((tier) => {
            const isDark = Boolean(tier.highlighted);
            return (
              <article
                key={tier.id}
                className={`rounded-3xl p-8 border flex flex-col justify-between gap-6 ${
                  isDark
                    ? 'bg-dark-section text-on-dark-section border-dark-border'
                    : 'bg-surface-container-low text-on-surface border-outline'
                }`}
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-[11px] uppercase tracking-[0.08em] ${
                        isDark ? 'text-accent' : 'text-on-surface-variant'
                      }`}
                    >
                      {tier.cadence}
                    </span>
                  </div>
                  <h2 className="font-headline text-[24px] font-semibold">{tier.name}</h2>
                  <div className="font-display text-[32px] font-bold tabular-nums">
                    {tier.range}
                  </div>
                  <p
                    className={`font-body text-[14px] leading-[22px] ${
                      isDark ? 'text-dark-section-muted' : 'text-on-surface-variant'
                    }`}
                  >
                    {tier.summary}
                  </p>
                  <p
                    className={`font-body text-[13px] pt-1 ${
                      isDark ? 'text-on-dark-section' : 'text-on-surface'
                    }`}
                  >
                    <span className="font-semibold">Best for:</span> {tier.bestFor}
                  </p>

                  <ul
                    className={`flex flex-col gap-2 pt-3 border-t text-[14px] ${
                      isDark ? 'border-dark-border text-dark-section-muted' : 'border-outline text-on-surface-variant'
                    }`}
                  >
                    {tier.included.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <Check
                          className={`w-4 h-4 shrink-0 ${isDark ? 'text-accent' : 'text-success'}`}
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('start-project', tier.serviceSlug)}
                    className={`px-6 py-2.5 rounded-full font-label text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isDark
                        ? 'bg-accent text-on-accent hover:bg-accent-container'
                        : 'bg-primary text-on-primary hover:bg-dark-section'
                    }`}
                  >
                    Scope {tier.name}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Interactive Scope Estimator */}
      <section className="bg-surface-container-low py-20 border-y border-outline">
        <div className="max-w-6xl mx-auto px-6 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div>
              <span className="font-mono text-[11px] text-success uppercase tracking-[0.08em]">
                Interactive Estimator
              </span>
              <h2 className="font-headline text-[28px] md:text-[32px] font-semibold text-on-surface tracking-[-0.5px] mt-1">
                Configure your baseline scope
              </h2>
              <p className="font-body text-[15px] text-on-surface-variant mt-2">
                Select a foundation and add common capabilities to preview an estimated timeline and investment range.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-label text-[13px] font-semibold text-on-surface">
                1. Choose primary engagement
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {PRICING_TIERS.map((tier) => {
                  const selected = tier.id === selectedTierId;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setSelectedTierId(tier.id)}
                      className={`text-left p-4 rounded-2xl border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-surface text-on-surface border-outline hover:border-primary'
                      }`}
                    >
                      <div className="font-headline text-[15px] font-semibold">{tier.name}</div>
                      <div
                        className={`font-mono text-[12px] mt-1 tabular-nums ${
                          selected ? 'text-accent' : 'text-on-surface-variant'
                        }`}
                      >
                        {tier.range}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {!isRetainer && (
              <div className="flex flex-col gap-2">
                <span className="font-label text-[13px] font-semibold text-on-surface">
                  2. Optional capabilities
                </span>
                <div className="flex flex-col gap-2">
                  {SCOPE_MODIFIERS.map((mod) => {
                    const checked = selectedMods.includes(mod.id);
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => toggleMod(mod.id)}
                        className={`w-full text-left p-4 rounded-2xl border flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                          checked
                            ? 'bg-surface border-primary'
                            : 'bg-surface border-outline hover:border-outline-strong'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                              checked
                                ? 'bg-primary border-primary text-on-primary'
                                : 'border-outline-strong bg-surface'
                            }`}
                          >
                            {checked && <Check className="w-3.5 h-3.5" />}
                          </span>
                          <span className="font-body text-[14px] text-on-surface">{mod.label}</span>
                        </div>
                        <span className="font-mono text-[12px] text-on-surface-variant whitespace-nowrap tabular-nums">
                          +${(mod.minAdd / 1000).toFixed(1)}k–${(mod.maxAdd / 1000).toFixed(1)}k
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <aside className="lg:col-span-5 bg-dark-section text-on-dark-section rounded-3xl p-8 border border-dark-border flex flex-col gap-5">
            <span className="font-mono text-[11px] text-accent uppercase tracking-[0.08em]">
              Estimated Scope Summary
            </span>
            <div>
              <span className="block font-body text-[13px] text-dark-section-muted">
                Foundation: {baseTier.name}
              </span>
              <div className="font-display text-[36px] font-bold text-on-dark-section mt-1 tabular-nums">
                {isRetainer
                  ? '$9,500 / month'
                  : `$${totalMin.toLocaleString()} – $${totalMax.toLocaleString()}`}
              </div>
            </div>

            <div className="py-4 border-y border-dark-border grid grid-cols-2 gap-4">
              <div>
                <span className="block font-body text-[12px] text-dark-section-muted">
                  Target Timeline
                </span>
                <span className="font-mono text-[18px] font-semibold text-accent tabular-nums">
                  {isRetainer ? 'Ongoing monthly' : `${totalWeeks}–${totalWeeks + 2} weeks`}
                </span>
              </div>
              <div>
                <span className="block font-body text-[12px] text-dark-section-muted">
                  Ownership
                </span>
                <span className="font-mono text-[18px] font-semibold text-on-dark-section">
                  100% IP transfer
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('start-project', baseTier.serviceSlug)}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-accent text-on-accent hover:bg-accent-container font-label text-[14px] font-semibold transition-colors cursor-pointer"
            >
              <span>Continue With This Scope</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </aside>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-surface py-20">
        <div className="max-w-3xl mx-auto px-6 md:px-8">
          <h2 className="font-headline text-[28px] font-semibold text-on-surface mb-6">
            Common pricing questions
          </h2>
          <div className="flex flex-col gap-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={faq.q} className="rounded-2xl border border-outline bg-surface-container-low overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full text-left px-6 py-4 flex items-center justify-between gap-4 font-headline text-[16px] font-semibold text-on-surface cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-on-surface-variant transition-transform duration-150 shrink-0 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 font-body text-[14px] leading-[22px] text-on-surface-variant">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <BottomCta onNavigate={onNavigate} />
    </div>
  );
}
