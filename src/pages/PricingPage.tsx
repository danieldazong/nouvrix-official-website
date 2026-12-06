import { useState } from 'react';
import { ArrowRight, Check, ChevronDown } from 'lucide-react';
import type { PageRoute } from '../data/nouvrixData';

interface PricingPageProps {
  onNavigate: (
    route: PageRoute,
    preselectServiceSlug?: string,
    prefill?: { summary?: string; budget?: string }
  ) => void;
}

interface ProjectTypeOption {
  id: string;
  serviceSlug: string;
  title: string;
  subtitle: string;
  minCost: number;
  maxCost: number;
  minWeeks: number;
  maxWeeks: number;
}

interface ScopeDepthOption {
  id: string;
  title: string;
  subtitle: string;
  multiplier: number;
  addWeeksMin: number;
  addWeeksMax: number;
}

interface CapabilityOption {
  id: string;
  title: string;
  subtitle: string;
  minAdd: number;
  maxAdd: number;
  addWeeksMin: number;
  addWeeksMax: number;
}

interface TimelineOption {
  id: string;
  label: string;
  shortLabel: string;
  multiplier: number;
  weeksDelta: number;
}

interface SupportOption {
  id: string;
  label: string;
  shortLabel: string;
  minAdd: number;
  maxAdd: number;
}

const PROJECT_TYPES: ProjectTypeOption[] = [
  {
    id: 'websites',
    serviceSlug: 'websites',
    title: 'Business Website',
    subtitle: 'Marketing site, service pages & lead capture',
    minCost: 6500,
    maxCost: 12000,
    minWeeks: 4,
    maxWeeks: 6,
  },
  {
    id: 'web-applications',
    serviceSlug: 'web-applications',
    title: 'Custom Web Application',
    subtitle: 'Client portals, dashboards & internal tools',
    minCost: 10000,
    maxCost: 18000,
    minWeeks: 8,
    maxWeeks: 12,
  },
  {
    id: 'mobile-apps',
    serviceSlug: 'mobile-apps',
    title: 'Mobile Application',
    subtitle: 'iOS & Android app with store release prep',
    minCost: 16000,
    maxCost: 28000,
    minWeeks: 10,
    maxWeeks: 14,
  },
  {
    id: 'saas-mvp',
    serviceSlug: 'saas-mvp',
    title: 'SaaS Platform / MVP',
    subtitle: 'Subscription product built for early traction',
    minCost: 18000,
    maxCost: 32000,
    minWeeks: 10,
    maxWeeks: 14,
  },
  {
    id: 'ai-applications',
    serviceSlug: 'ai-applications',
    title: 'AI-Powered Application',
    subtitle: 'Document agents, RAG search & assistants',
    minCost: 14000,
    maxCost: 24000,
    minWeeks: 6,
    maxWeeks: 10,
  },
  {
    id: 'automation-integrations',
    serviceSlug: 'automation-integrations',
    title: 'Automation & Integrations',
    subtitle: 'Workflows connecting CRMs, billing & APIs',
    minCost: 5500,
    maxCost: 11000,
    minWeeks: 3,
    maxWeeks: 6,
  },
];

const SCOPE_DEPTHS: ScopeDepthOption[] = [
  {
    id: 'focused-v1',
    title: 'Focused v1',
    subtitle: 'Core user flows and essential features to launch fast.',
    multiplier: 1,
    addWeeksMin: 0,
    addWeeksMax: 0,
  },
  {
    id: 'standard-build',
    title: 'Standard Build',
    subtitle: 'Multi-role views, custom workflows, and reporting.',
    multiplier: 1.35,
    addWeeksMin: 2,
    addWeeksMax: 4,
  },
  {
    id: 'full-platform',
    title: 'Full Platform',
    subtitle: 'Multi-tenant architecture, permissions & scale.',
    multiplier: 1.75,
    addWeeksMin: 4,
    addWeeksMax: 6,
  },
];

const CAPABILITIES: CapabilityOption[] = [
  {
    id: 'user-accounts',
    title: 'User Accounts & Roles',
    subtitle: 'Sign-in, permissions & team access',
    minAdd: 2500,
    maxAdd: 4500,
    addWeeksMin: 1,
    addWeeksMax: 2,
  },
  {
    id: 'payments-subscriptions',
    title: 'Payments & Subscriptions',
    subtitle: 'Stripe checkout, plans & invoicing',
    minAdd: 3000,
    maxAdd: 5000,
    addWeeksMin: 1,
    addWeeksMax: 2,
  },
  {
    id: 'ai-search',
    title: 'AI Search or Assistant',
    subtitle: 'LLM workflows or document parsing',
    minAdd: 4000,
    maxAdd: 7500,
    addWeeksMin: 2,
    addWeeksMax: 3,
  },
  {
    id: 'third-party-integrations',
    title: 'Third-Party Integrations',
    subtitle: 'CRM, ERP, webhooks & external APIs',
    minAdd: 2500,
    maxAdd: 4500,
    addWeeksMin: 1,
    addWeeksMax: 2,
  },
  {
    id: 'custom-ui-system',
    title: 'Custom UI Design System',
    subtitle: 'Tailored brand UI & component library',
    minAdd: 3000,
    maxAdd: 5500,
    addWeeksMin: 1,
    addWeeksMax: 2,
  },
  {
    id: 'admin-analytics',
    title: 'Admin & Analytics Panel',
    subtitle: 'Operations console & reporting',
    minAdd: 2500,
    maxAdd: 4500,
    addWeeksMin: 1,
    addWeeksMax: 2,
  },
];

const TIMELINE_OPTIONS: TimelineOption[] = [
  {
    id: 'standard',
    label: 'Standard Pace (8–12 weeks)',
    shortLabel: 'Standard',
    multiplier: 1,
    weeksDelta: 0,
  },
  {
    id: 'flexible',
    label: 'Flexible Pace (12–16 weeks)',
    shortLabel: 'Flexible',
    multiplier: 0.92,
    weeksDelta: 3,
  },
  {
    id: 'accelerated',
    label: 'Accelerated Pace (4–7 weeks)',
    shortLabel: 'Accelerated',
    multiplier: 1.2,
    weeksDelta: -2,
  },
];

const SUPPORT_OPTIONS: SupportOption[] = [
  {
    id: 'launch-handoff',
    label: 'Launch Handoff Only',
    shortLabel: 'Launch Handoff',
    minAdd: 0,
    maxAdd: 0,
  },
  {
    id: 'hypercare-30',
    label: '30-Day Post-Launch Care',
    shortLabel: '30-Day Care',
    minAdd: 1500,
    maxAdd: 2500,
  },
  {
    id: 'monthly-retainer',
    label: 'Ongoing Monthly Retainer',
    shortLabel: 'Monthly Retainer',
    minAdd: 3500,
    maxAdd: 5500,
  },
];

function roundTo500(value: number): number {
  return Math.round(value / 500) * 500;
}

function mapEstimateToBudgetOption(minEstimate: number, maxEstimate: number, supportId: string): string {
  if (supportId === 'monthly-retainer' && maxEstimate >= 25000) {
    return '$20,000 – $40,000';
  }
  const midpoint = (minEstimate + maxEstimate) / 2;
  if (midpoint < 10000) return 'Under $10,000';
  if (midpoint <= 20000) return '$10,000 – $20,000';
  if (midpoint <= 40000) return '$20,000 – $40,000';
  return '$40,000+';
}

export function PricingPage({ onNavigate }: PricingPageProps) {
  const [selectedProjectIds, setSelectedProjectIds] = useState<string[]>(['web-applications']);
  const [scopeDepthId, setScopeDepthId] = useState<string>('focused-v1');
  const [selectedCapabilities, setSelectedCapabilities] = useState<string[]>([]);
  const [timelineId, setTimelineId] = useState<string>('standard');
  const [supportId, setSupportId] = useState<string>('launch-handoff');

  const selectedProjects = PROJECT_TYPES.filter((item) =>
    selectedProjectIds.includes(item.id)
  );
  const selectedDepth =
    SCOPE_DEPTHS.find((item) => item.id === scopeDepthId) ?? SCOPE_DEPTHS[0];
  const selectedCapItems = CAPABILITIES.filter((cap) =>
    selectedCapabilities.includes(cap.id)
  );
  const selectedTimeline =
    TIMELINE_OPTIONS.find((item) => item.id === timelineId) ?? TIMELINE_OPTIONS[0];
  const selectedSupport =
    SUPPORT_OPTIONS.find((item) => item.id === supportId) ?? SUPPORT_OPTIONS[0];

  const toggleProjectType = (id: string) => {
    setSelectedProjectIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleCapability = (id: string) => {
    setSelectedCapabilities((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleReset = () => {
    setSelectedProjectIds(['web-applications']);
    setScopeDepthId('focused-v1');
    setSelectedCapabilities([]);
    setTimelineId('standard');
    setSupportId('launch-handoff');
  };

  const hasSelectedProject = selectedProjects.length > 0;
  const projectBaseMin = selectedProjects.reduce((sum, item) => sum + item.minCost, 0);
  const projectBaseMax = selectedProjects.reduce((sum, item) => sum + item.maxCost, 0);
  const projectBaseWeeksMin = hasSelectedProject
    ? Math.max(...selectedProjects.map((item) => item.minWeeks)) +
      (selectedProjects.length - 1) * 2
    : 0;
  const projectBaseWeeksMax = hasSelectedProject
    ? Math.max(...selectedProjects.map((item) => item.maxWeeks)) +
      (selectedProjects.length - 1) * 3
    : 0;

  const capabilitiesMin = selectedCapItems.reduce((sum, cap) => sum + cap.minAdd, 0);
  const capabilitiesMax = selectedCapItems.reduce((sum, cap) => sum + cap.maxAdd, 0);
  const capabilitiesWeeksMin = selectedCapItems.reduce(
    (sum, cap) => sum + cap.addWeeksMin,
    0
  );
  const capabilitiesWeeksMax = selectedCapItems.reduce(
    (sum, cap) => sum + cap.addWeeksMax,
    0
  );

  const rawMin = hasSelectedProject
    ? (projectBaseMin * selectedDepth.multiplier + capabilitiesMin) *
        selectedTimeline.multiplier +
      selectedSupport.minAdd
    : 0;
  const rawMax = hasSelectedProject
    ? (projectBaseMax * selectedDepth.multiplier + capabilitiesMax) *
        selectedTimeline.multiplier +
      selectedSupport.maxAdd
    : 0;

  const estimatedMin = roundTo500(rawMin);
  const estimatedMax = roundTo500(rawMax);

  const rawMinWeeks =
    projectBaseWeeksMin +
    selectedDepth.addWeeksMin +
    capabilitiesWeeksMin +
    selectedTimeline.weeksDelta;
  const rawMaxWeeks =
    projectBaseWeeksMax +
    selectedDepth.addWeeksMax +
    capabilitiesWeeksMax +
    selectedTimeline.weeksDelta;

  const estimatedMinWeeks = hasSelectedProject ? Math.max(2, rawMinWeeks) : 0;
  const estimatedMaxWeeks = hasSelectedProject
    ? Math.max(estimatedMinWeeks + 2, rawMaxWeeks)
    : 0;

  const selectedProjectHeading = hasSelectedProject
    ? selectedProjects.map((item) => item.title).join(' + ')
    : 'Select at least one project type';

  const handleStartWithScope = () => {
    if (!hasSelectedProject) return;

    const capText =
      selectedCapItems.length > 0
        ? selectedCapItems.map((c) => c.title).join(', ')
        : 'Core scope only';
    const summaryText = `Calculator Estimate: ${selectedProjectHeading} (${selectedDepth.title}), Capabilities: ${capText}, Delivery: ${selectedTimeline.shortLabel} (${estimatedMinWeeks}–${estimatedMaxWeeks} weeks), Post-Launch: ${selectedSupport.label}. Estimated range: $${estimatedMin.toLocaleString()} – $${estimatedMax.toLocaleString()}.`;
    const budgetOption = mapEstimateToBudgetOption(estimatedMin, estimatedMax, supportId);

    onNavigate('start-project', selectedProjects[0].serviceSlug, {
      summary: summaryText,
      budget: budgetOption,
    });
  };

  return (
    <div>
      {/* Top Hero */}
      <section className="bg-surface pt-20 md:pt-28 pb-16 md:pb-20 border-b border-outline">
        <div className="max-w-4xl mx-auto px-6 md:px-8 text-center flex flex-col items-center gap-5">
          <span className="font-mono text-[12px] sm:text-[13px] font-semibold text-on-surface-variant uppercase tracking-[0.16em]">
            PROJECT COST CALCULATOR
          </span>
          <h1 className="font-display text-[42px] sm:text-[58px] md:text-[70px] leading-[1.05] tracking-[-1.8px] font-bold text-on-surface text-balance">
            Estimate What Your
            <br />
            Project <span className="text-success">Will Cost.</span>
          </h1>
          <p className="font-body text-[18px] md:text-[20px] leading-[1.55] text-on-surface-variant max-w-2xl">
            Tell us what you are building, the capabilities you need, and your target pace to generate a tailored investment estimate.
          </p>
        </div>
      </section>

      {/* Calculator Steps & Live Estimate */}
      <section className="bg-surface-container-low py-14 md:py-20">
        <div className="max-w-4xl mx-auto px-6 md:px-8 flex flex-col gap-7">
          {/* 01 · PROJECT TYPE */}
          <div className="rounded-3xl bg-surface border border-outline p-7 sm:p-9 shadow-2xs flex flex-col gap-5">
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-[12px] font-semibold tracking-[0.12em] text-on-surface-variant uppercase">
                01 · PROJECT TYPE
              </span>
              <span className="font-body text-[14px] text-on-surface-variant">
                Select all that apply
              </span>
            </div>

            <h2 className="font-headline text-[24px] md:text-[28px] font-bold text-on-surface tracking-[-0.5px]">
              What are you looking to build?
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {PROJECT_TYPES.map((option) => {
                const selected = selectedProjectIds.includes(option.id);
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleProjectType(option.id)}
                    className={`text-left p-5 rounded-2xl flex items-center gap-4 transition-colors cursor-pointer ${
                      selected
                        ? 'border-2 border-primary bg-surface-container-low/70'
                        : 'border border-outline bg-surface hover:border-outline-strong'
                    }`}
                  >
                    <span
                      className={`w-5.5 h-5.5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                        selected
                          ? 'bg-primary border-primary text-on-primary'
                          : 'border-outline-strong bg-surface'
                      }`}
                    >
                      {selected && <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />}
                    </span>
                    <div>
                      <div className="font-headline text-[17px] font-semibold text-on-surface">
                        {option.title}
                      </div>
                      <div className="font-body text-[14px] text-on-surface-variant mt-0.5">
                        {option.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 02 · SCOPE & DEPTH */}
          <div className="rounded-3xl bg-surface border border-outline p-7 sm:p-9 shadow-2xs flex flex-col gap-5">
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-[12px] font-semibold tracking-[0.12em] text-on-surface-variant uppercase">
                02 · SCOPE &amp; DEPTH
              </span>
              <span className="font-body text-[14px] text-on-surface-variant">
                Select one
              </span>
            </div>

            <h2 className="font-headline text-[24px] md:text-[28px] font-bold text-on-surface tracking-[-0.5px]">
              How comprehensive is this release?
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {SCOPE_DEPTHS.map((depth) => {
                const selected = scopeDepthId === depth.id;
                return (
                  <button
                    key={depth.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setScopeDepthId(depth.id)}
                    className={`text-left p-5 rounded-2xl transition-colors cursor-pointer flex flex-col justify-start ${
                      selected
                        ? 'border-2 border-primary bg-surface-container-low/70'
                        : 'border border-outline bg-surface hover:border-outline-strong'
                    }`}
                  >
                    <div className="font-headline text-[17px] font-semibold text-on-surface">
                      {depth.title}
                    </div>
                    <div className="font-body text-[14px] leading-[1.5] text-on-surface-variant mt-1.5">
                      {depth.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 03 · CAPABILITIES */}
          <div className="rounded-3xl bg-surface border border-outline p-7 sm:p-9 shadow-2xs flex flex-col gap-5">
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-[12px] font-semibold tracking-[0.12em] text-on-surface-variant uppercase">
                03 · CAPABILITIES
              </span>
              <span className="font-body text-[14px] text-on-surface-variant">
                Select all that apply
              </span>
            </div>

            <h2 className="font-headline text-[24px] md:text-[28px] font-bold text-on-surface tracking-[-0.5px]">
              Which capabilities do you need?
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {CAPABILITIES.map((cap) => {
                const checked = selectedCapabilities.includes(cap.id);
                return (
                  <button
                    key={cap.id}
                    type="button"
                    aria-pressed={checked}
                    onClick={() => toggleCapability(cap.id)}
                    className={`text-left p-5 rounded-2xl flex items-center gap-4 transition-colors cursor-pointer ${
                      checked
                        ? 'border-2 border-primary bg-surface-container-low/70'
                        : 'border border-outline bg-surface hover:border-outline-strong'
                    }`}
                  >
                    <span
                      className={`w-5.5 h-5.5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                        checked
                          ? 'bg-primary border-primary text-on-primary'
                          : 'border-outline-strong bg-surface'
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />}
                    </span>
                    <div>
                      <div className="font-headline text-[17px] font-semibold text-on-surface">
                        {cap.title}
                      </div>
                      <div className="font-body text-[14px] text-on-surface-variant mt-0.5">
                        {cap.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 04 · TIMELINE & SUPPORT */}
          <div className="rounded-3xl bg-surface border border-outline p-7 sm:p-9 shadow-2xs flex flex-col gap-5">
            <span className="font-mono text-[12px] font-semibold tracking-[0.12em] text-on-surface-variant uppercase">
              04 · TIMELINE &amp; SUPPORT
            </span>

            <h2 className="font-headline text-[24px] md:text-[28px] font-bold text-on-surface tracking-[-0.5px]">
              Delivery pace and post-launch care
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="calc-timeline"
                  className="block font-label text-[14px] font-semibold text-on-surface mb-2"
                >
                  Target Timeline
                </label>
                <div className="relative">
                  <select
                    id="calc-timeline"
                    value={timelineId}
                    onChange={(e) => setTimelineId(e.target.value)}
                    className="w-full appearance-none px-4 py-3.5 pr-10 rounded-2xl bg-surface border border-outline font-body text-[15px] text-on-surface focus:outline-none focus:border-primary cursor-pointer"
                  >
                    {TIMELINE_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="w-4.5 h-4.5 text-on-surface-variant pointer-events-none absolute right-4 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="calc-support"
                  className="block font-label text-[14px] font-semibold text-on-surface mb-2"
                >
                  Post-Launch Support
                </label>
                <div className="relative">
                  <select
                    id="calc-support"
                    value={supportId}
                    onChange={(e) => setSupportId(e.target.value)}
                    className="w-full appearance-none px-4 py-3.5 pr-10 rounded-2xl bg-surface border border-outline font-body text-[15px] text-on-surface focus:outline-none focus:border-primary cursor-pointer"
                  >
                    {SUPPORT_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="w-4.5 h-4.5 text-on-surface-variant pointer-events-none absolute right-4 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* LIVE PROJECT ESTIMATE CARD */}
          <div className="rounded-3xl bg-near-black text-on-dark-section border border-dark-border p-8 sm:p-10 md:p-12 shadow-xl mt-2">
            <div className="flex items-center justify-between gap-4 mb-6">
              <span className="font-mono text-[12px] font-semibold tracking-[0.14em] text-accent uppercase">
                LIVE PROJECT ESTIMATE
              </span>
              <span className="w-2 h-2 rounded-full bg-accent shrink-0" aria-hidden="true" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-7 flex flex-col gap-5">
                <div>
                  <h2 className="font-headline text-[21px] md:text-[23px] font-bold text-on-dark-section leading-[1.3]">
                    {selectedProjectHeading}
                  </h2>
                  <div className="font-display text-[38px] sm:text-[46px] md:text-[52px] leading-[1.08] tracking-[-1.2px] font-bold text-accent mt-1.5 tabular-nums">
                    {hasSelectedProject
                      ? `$${estimatedMin.toLocaleString()} – $${estimatedMax.toLocaleString()}`
                      : '$0'}
                  </div>
                  <p className="font-body text-[15px] text-dark-section-muted mt-2 tabular-nums">
                    {hasSelectedProject
                      ? `Estimated delivery: ${estimatedMinWeeks}–${estimatedMaxWeeks} weeks`
                      : 'Choose one or more project types above to calculate delivery'}
                  </p>
                </div>

                <div className="pt-5 border-t border-dark-border grid grid-cols-2 gap-x-8 gap-y-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-body text-[14px] text-dark-section-muted">
                      Scope Depth
                    </span>
                    <span className="font-label text-[14px] font-semibold text-on-dark-section">
                      {selectedDepth.title}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-body text-[14px] text-dark-section-muted">
                      Added Capabilities
                    </span>
                    <span className="font-label text-[14px] font-semibold text-on-dark-section tabular-nums">
                      {selectedCapItems.length} selected
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-body text-[14px] text-dark-section-muted">
                      Delivery Pace
                    </span>
                    <span className="font-label text-[14px] font-semibold text-on-dark-section">
                      {selectedTimeline.shortLabel}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-body text-[14px] text-dark-section-muted">
                      Post-Launch Care
                    </span>
                    <span className="font-label text-[14px] font-semibold text-on-dark-section text-right">
                      {selectedSupport.shortLabel}
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col gap-3.5">
                <div className="rounded-2xl bg-dark-section border border-dark-border p-5">
                  <p className="font-body text-[14px] leading-[1.55] text-dark-section-muted">
                    Provisional estimate based on your selections. Final fixed-scope or milestone pricing is confirmed after a brief requirements review.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={!hasSelectedProject}
                  onClick={handleStartWithScope}
                  className="w-full inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-accent text-on-accent hover:bg-accent-container disabled:opacity-50 disabled:cursor-not-allowed font-label text-[15px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Start With This Scope</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="w-full inline-flex items-center justify-center px-7 py-3 rounded-full border border-dark-border text-on-dark-section hover:border-accent font-label text-[14px] font-medium transition-colors whitespace-nowrap cursor-pointer"
                >
                  Reset Selections
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Scope & Transparency Box */}
      <section className="bg-surface py-16 md:py-24">
        <div className="max-w-5xl mx-auto px-6 md:px-8">
          <div className="rounded-3xl bg-surface-container-low border border-outline p-8 sm:p-10 md:p-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-5 flex flex-col gap-2">
              <span className="font-mono text-[12px] font-semibold tracking-[0.12em] text-on-surface-variant uppercase">
                SCOPE &amp; TRANSPARENCY
              </span>
              <h2 className="font-headline text-[28px] md:text-[34px] leading-[1.15] font-bold text-on-surface tracking-[-0.6px]">
                How Quotes Are Finalized
              </h2>
            </div>

            <div className="md:col-span-7 flex flex-col gap-4 font-body text-[16px] leading-[1.6] text-on-surface-variant">
              <p>
                This calculator models typical investment ranges based on project type, functional depth, and integrations.
              </p>
              <p>
                Third-party API or hosting fees, custom data migrations, and post-launch feature additions are scoped separately and outlined clearly before work begins.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
