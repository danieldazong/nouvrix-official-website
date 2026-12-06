import { useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Minus,
  Plus,
} from 'lucide-react';
import type { PageRoute } from '../data/nouvrixData';
import {
  NOUVRIX_PRICING_CONFIG,
  type BudgetPreferenceId,
  type CapabilityId,
  type ProjectTypeId,
  type ScopeLevelId,
  type SupportId,
  type TimelineId,
} from '../pricing/pricingConfig';
import { calculateProjectEstimate } from '../pricing/pricingEngine';

interface PricingPageProps {
  onNavigate?: (
    route: PageRoute,
    preselectServiceSlug?: string,
    prefill?: { summary?: string; budget?: string }
  ) => void;
}

export function PricingPage(_props: PricingPageProps) {
  const [selectedProjectIds, setSelectedProjectIds] = useState<ProjectTypeId[]>([
    'web-applications',
  ]);
  const [scopeLevelId, setScopeLevelId] = useState<ScopeLevelId>('focused-v1');
  const [selectedCapabilities, setSelectedCapabilities] = useState<CapabilityId[]>([]);
  const [integrationCount, setIntegrationCount] = useState<number>(1);
  const [timelineId, setTimelineId] = useState<TimelineId>('standard');
  const [supportId, setSupportId] = useState<SupportId>('launch-handoff');
  const [budgetPreferenceId, setBudgetPreferenceId] =
    useState<BudgetPreferenceId>('not-sure');

  // Lead-capture ("Request a Project Review") state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [summary, setSummary] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<{
    referenceId: string;
    email: string;
  } | null>(null);

  const reviewSectionRef = useRef<HTMLDivElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const estimate = calculateProjectEstimate({
    projectTypeIds: selectedProjectIds,
    scopeLevelId,
    capabilityIds: selectedCapabilities,
    integrationCount,
    timelineId,
    supportId,
    budgetPreferenceId,
  });

  const hasSelectedProject = estimate.selectedProjects.length > 0;

  // Determine which capabilities are inherently included in the currently chosen projects + scope
  const activeTierKey: 'focused-v1' | 'standard-build' =
    scopeLevelId === 'standard-build' ? 'standard-build' : 'focused-v1';
  const includedCapabilityIds = new Set<CapabilityId>();
  for (const project of estimate.selectedProjects) {
    const includedList =
      scopeLevelId === 'full-platform'
        ? project.tiers['full-platform'].includedCapabilities
        : project.tiers[activeTierKey].includedCapabilities;
    for (const capId of includedList) {
      includedCapabilityIds.add(capId);
    }
  }

  const toggleProjectType = (id: ProjectTypeId) => {
    setSelectedProjectIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setSubmitSuccess(null);
  };

  const toggleCapability = (id: CapabilityId) => {
    setSelectedCapabilities((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setSubmitSuccess(null);
  };

  const handleReset = () => {
    setSelectedProjectIds(['web-applications']);
    setScopeLevelId('focused-v1');
    setSelectedCapabilities([]);
    setIntegrationCount(1);
    setTimelineId('standard');
    setSupportId('launch-handoff');
    setBudgetPreferenceId('not-sure');
    setSubmitError(null);
    setSubmitSuccess(null);
  };

  const scrollToReviewForm = () => {
    reviewSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 350);
  };

  const handleSubmitReview = async (e: FormEvent) => {
    e.preventDefault();
    if (!hasSelectedProject || submitting) return;

    setSubmitError(null);
    setSubmitting(true);

    try {
      const response = await fetch('/api/start-project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionType: 'calculator-review',
          projectTypeIds: selectedProjectIds,
          scopeLevelId,
          capabilityIds: selectedCapabilities,
          integrationCount,
          timelineId,
          supportId,
          budgetPreferenceId,
          name: name.trim(),
          email: email.trim(),
          company: company.trim(),
          summary: summary.trim(),
          website: honeypot,
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        referenceId?: string;
        error?: string;
      } | null;

      if (!response.ok || !data?.ok || !data.referenceId) {
        setSubmitError(
          data?.error ||
            'Unable to send your request right now. Please email your project details directly to daniel@nouvrix.com.'
        );
        return;
      }

      setSubmitSuccess({
        referenceId: data.referenceId,
        email: email.trim(),
      });
    } catch {
      setSubmitError(
        'Network error while sending your review request. Please try again or email daniel@nouvrix.com directly.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const selectedProjectHeading = hasSelectedProject
    ? estimate.selectedProjects.map((item) => item.title).join(' + ')
    : 'Select at least one project type';

  const selectedTimelineObj = estimate.timeline;
  const selectedSupportObj = estimate.support;
  const selectedScopeObj = estimate.scopeLevel;

  const selectedCapabilitySummary =
    estimate.capabilityBreakdown.length > 0
      ? estimate.capabilityBreakdown
          .map((item) =>
            item.isIncluded
              ? `${item.capability.title} (Included)`
              : item.capability.perUnitLabel && item.units > 1
              ? `${item.capability.title} (${item.units})`
              : item.capability.title
          )
          .join(', ')
      : 'Core scope only';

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
            Tell us what you are building, the capabilities you need, and your target pace to generate a realistic planning estimate.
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
              {NOUVRIX_PRICING_CONFIG.projectTypes.map((option) => {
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
                      {selected && (
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
                      )}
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

            {estimate.selectedProjects.length >= 2 && (
              <p className="font-body text-[13px] text-on-surface-variant bg-surface-container-low border border-outline/80 rounded-xl px-4 py-3">
                {estimate.customReason === 'multi-project-custom'
                  ? 'Combining multiple distinct platforms requires an architecture review to avoid under- or over-estimating shared systems. You can still submit your full scope below.'
                  : `Primary scope: ${estimate.primaryProject?.title}, with ${estimate.extensionProject?.title} modeled as an integrated extension.`}
              </p>
            )}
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
              {NOUVRIX_PRICING_CONFIG.scopeLevels.map((depth) => {
                const selected = scopeLevelId === depth.id;
                return (
                  <button
                    key={depth.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setScopeLevelId(depth.id);
                      setSubmitSuccess(null);
                    }}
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
                      {depth.description}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-2xl bg-surface-container-low/70 border border-outline/80 px-5 py-4 flex flex-col gap-2">
              <div className="font-label text-[13px] font-semibold text-on-surface">
                {selectedScopeObj.title} — Typical Scope Assumptions
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-body text-[13px] text-on-surface-variant">
                {selectedScopeObj.assumptions.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-success mt-1.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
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
              {NOUVRIX_PRICING_CONFIG.capabilities.map((cap) => {
                const checked = selectedCapabilities.includes(cap.id);
                const isBaseIncluded =
                  hasSelectedProject && includedCapabilityIds.has(cap.id);
                const isIntegrationCap = cap.id === 'third-party-integrations';

                return (
                  <div
                    key={cap.id}
                    className={`rounded-2xl transition-colors ${
                      checked
                        ? 'border-2 border-primary bg-surface-container-low/70'
                        : 'border border-outline bg-surface hover:border-outline-strong'
                    }`}
                  >
                    <button
                      type="button"
                      aria-pressed={checked}
                      onClick={() => toggleCapability(cap.id)}
                      className="w-full text-left p-5 flex items-start gap-4 cursor-pointer"
                    >
                      <span
                        className={`w-5.5 h-5.5 mt-0.5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                          checked
                            ? 'bg-primary border-primary text-on-primary'
                            : 'border-outline-strong bg-surface'
                        }`}
                      >
                        {checked && (
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
                        )}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline justify-between gap-2 flex-wrap">
                          <span className="font-headline text-[17px] font-semibold text-on-surface">
                            {cap.title}
                          </span>
                          {isBaseIncluded && (
                            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-success">
                              {isIntegrationCap ? '1 Included' : 'Included'}
                            </span>
                          )}
                        </div>
                        <div className="font-body text-[14px] text-on-surface-variant mt-0.5">
                          {cap.subtitle}
                        </div>
                      </div>
                    </button>

                    {checked && isIntegrationCap && (
                      <div className="px-5 pb-4 pt-1 border-t border-outline/60 flex items-center justify-between gap-3">
                        <span className="font-body text-[13px] text-on-surface-variant">
                          Number of integrations
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            aria-label="Decrease integrations"
                            onClick={() =>
                              setIntegrationCount((prev) => Math.max(1, prev - 1))
                            }
                            disabled={integrationCount <= 1}
                            className="w-7 h-7 rounded-lg border border-outline bg-surface flex items-center justify-center text-on-surface hover:border-primary disabled:opacity-40 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span className="font-label text-[14px] font-semibold text-on-surface w-5 text-center tabular-nums">
                            {integrationCount}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase integrations"
                            onClick={() =>
                              setIntegrationCount((prev) => Math.min(5, prev + 1))
                            }
                            disabled={integrationCount >= 5}
                            className="w-7 h-7 rounded-lg border border-outline bg-surface flex items-center justify-center text-on-surface hover:border-primary disabled:opacity-40 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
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
                    onChange={(e) => {
                      setTimelineId(e.target.value as TimelineId);
                      setSubmitSuccess(null);
                    }}
                    className="w-full appearance-none px-4 py-3.5 pr-10 rounded-2xl bg-surface border border-outline font-body text-[15px] text-on-surface focus:outline-none focus:border-primary cursor-pointer"
                  >
                    {NOUVRIX_PRICING_CONFIG.timelines.map((opt) => (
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
                <p className="font-body text-[12.5px] text-on-surface-variant mt-1.5">
                  {selectedTimelineObj.urgencyDescription}.
                </p>
              </div>

              <div>
                <label
                  htmlFor="calc-support"
                  className="block font-label text-[14px] font-semibold text-on-surface mb-2"
                >
                  Post-Launch Support (Optional Monthly Care)
                </label>
                <div className="relative">
                  <select
                    id="calc-support"
                    value={supportId}
                    onChange={(e) => {
                      setSupportId(e.target.value as SupportId);
                      setSubmitSuccess(null);
                    }}
                    className="w-full appearance-none px-4 py-3.5 pr-10 rounded-2xl bg-surface border border-outline font-body text-[15px] text-on-surface focus:outline-none focus:border-primary cursor-pointer"
                  >
                    {NOUVRIX_PRICING_CONFIG.supportPackages.map((opt) => (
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
                <p className="font-body text-[12.5px] text-on-surface-variant mt-1.5">
                  {selectedSupportObj.description} Shown separately from one-time build pricing.
                </p>
              </div>
            </div>
          </div>

          {/* 05 · BUDGET IN MIND (OPTIONAL) */}
          <div className="rounded-3xl bg-surface border border-outline p-7 sm:p-9 shadow-2xs flex flex-col gap-5">
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-[12px] font-semibold tracking-[0.12em] text-on-surface-variant uppercase">
                05 · BUDGET ALIGNMENT
              </span>
              <span className="font-body text-[14px] text-on-surface-variant">
                Optional
              </span>
            </div>

            <h2 className="font-headline text-[24px] md:text-[28px] font-bold text-on-surface tracking-[-0.5px]">
              Have a budget in mind?
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {NOUVRIX_PRICING_CONFIG.budgetPreferences.map((pref) => {
                const selected = budgetPreferenceId === pref.id;
                return (
                  <button
                    key={pref.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setBudgetPreferenceId(pref.id);
                      setSubmitSuccess(null);
                    }}
                    className={`px-4 py-3 rounded-2xl text-left font-label text-[14px] font-semibold transition-colors cursor-pointer ${
                      selected
                        ? 'border-2 border-primary bg-surface-container-low/70 text-on-surface'
                        : 'border border-outline bg-surface text-on-surface-variant hover:border-outline-strong hover:text-on-surface'
                    }`}
                  >
                    {pref.label}
                  </button>
                );
              })}
            </div>

            {estimate.budgetGuidance && (
              <div className="rounded-2xl bg-surface-container-low border border-outline/80 px-5 py-4 flex flex-col gap-1">
                <div className="font-label text-[14px] font-semibold text-on-surface">
                  {estimate.budgetGuidance.headline}
                </div>
                <p className="font-body text-[13.5px] leading-[1.55] text-on-surface-variant">
                  {estimate.budgetGuidance.message}
                </p>
              </div>
            )}
          </div>

          {/* LIVE PROJECT ESTIMATE CARD */}
          <div className="rounded-3xl bg-near-black text-on-dark-section border border-dark-border p-8 sm:p-10 md:p-12 shadow-xl mt-2">
            <div className="flex items-center justify-between gap-4 mb-6">
              <span className="font-mono text-[12px] font-semibold tracking-[0.14em] text-accent uppercase">
                LIVE PROJECT ESTIMATE
              </span>
              <span className="w-2 h-2 rounded-full bg-accent shrink-0" aria-hidden="true" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              <div className="lg:col-span-7 flex flex-col gap-5">
                <div>
                  <h2 className="font-headline text-[21px] md:text-[23px] font-bold text-on-dark-section leading-[1.3]">
                    {selectedProjectHeading}
                  </h2>
                  <div className="font-display text-[36px] sm:text-[44px] md:text-[50px] leading-[1.08] tracking-[-1.2px] font-bold text-accent mt-1.5 tabular-nums">
                    {estimate.displayEstimate}
                  </div>
                  <p className="font-body text-[14.5px] text-dark-section-muted mt-2 tabular-nums">
                    {estimate.timelineDisplay}
                  </p>
                </div>

                <div className="pt-5 border-t border-dark-border grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-body text-[14px] text-dark-section-muted">
                      Scope Level
                    </span>
                    <span className="font-label text-[14px] font-semibold text-on-dark-section">
                      {selectedScopeObj.title}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-body text-[14px] text-dark-section-muted">
                      Capabilities
                    </span>
                    <span className="font-label text-[14px] font-semibold text-on-dark-section tabular-nums">
                      {estimate.capabilityBreakdown.length} selected
                      {estimate.includedCapabilitiesCount > 0
                        ? ` (${estimate.includedCapabilitiesCount} included)`
                        : ''}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-body text-[14px] text-dark-section-muted">
                      Preferred Timeline
                    </span>
                    <span className="font-label text-[14px] font-semibold text-on-dark-section">
                      {selectedTimelineObj.shortLabel}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-body text-[14px] text-dark-section-muted">
                      Recurring Support
                    </span>
                    <span className="font-label text-[14px] font-semibold text-on-dark-section text-right">
                      {estimate.recurringSupportDisplay}
                    </span>
                  </div>
                </div>

                {estimate.priceDrivers.length > 0 && (
                  <div className="pt-4 border-t border-dark-border flex flex-col gap-2">
                    <div className="font-mono text-[11px] font-semibold tracking-[0.1em] uppercase text-dark-section-muted">
                      What Drives This Estimate
                    </div>
                    <p className="font-body text-[13.5px] leading-[1.5] text-dark-section-muted">
                      {estimate.explanationBody}
                    </p>
                    <div className="mt-1 flex flex-col gap-1.5">
                      {estimate.priceDrivers.map((driver) => (
                        <div
                          key={driver.label}
                          className="flex items-baseline justify-between gap-4 text-[13px]"
                        >
                          <span className="font-body text-dark-section-muted">
                            {driver.label}
                          </span>
                          <span className="font-label font-medium text-on-dark-section tabular-nums text-right">
                            {driver.detail}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 flex flex-col gap-3.5">
                <div className="rounded-2xl bg-dark-section border border-dark-border p-5 flex flex-col gap-2.5">
                  <p className="font-body text-[14px] leading-[1.55] text-on-dark-section">
                    {estimate.disclaimer}
                  </p>
                  <p className="font-body text-[12.5px] leading-[1.5] text-dark-section-muted">
                    {estimate.externalCostsNote}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={!hasSelectedProject}
                  onClick={scrollToReviewForm}
                  className="w-full inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-accent text-on-accent hover:bg-accent-container disabled:opacity-50 disabled:cursor-not-allowed font-label text-[15px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Request a Project Review</span>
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

          {/* REQUEST A PROJECT REVIEW (LEAD CAPTURE) */}
          <div
            ref={reviewSectionRef}
            id="request-project-review"
            className="rounded-3xl bg-surface border border-outline p-7 sm:p-9 shadow-2xs flex flex-col gap-6"
          >
            <div className="flex flex-col gap-2">
              <span className="font-mono text-[12px] font-semibold tracking-[0.12em] text-on-surface-variant uppercase">
                NEXT STEP · REQUIREMENTS REVIEW
              </span>
              <h2 className="font-headline text-[24px] md:text-[28px] font-bold text-on-surface tracking-[-0.5px]">
                Request a Project Review
              </h2>
              <p className="font-body text-[15px] leading-[1.55] text-on-surface-variant max-w-2xl">
                Send your selections and project overview to our team. We will confirm final scope, fixed pricing or milestone options, and realistic delivery dates.
              </p>
            </div>

            {submitSuccess ? (
              <div className="rounded-2xl bg-surface-container-low border border-outline p-6 sm:p-8 flex flex-col gap-4">
                <div className="flex items-start gap-3.5">
                  <CheckCircle2
                    className="w-6 h-6 text-success shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col gap-1.5">
                    <div className="font-mono text-[12px] font-semibold tracking-[0.1em] text-success uppercase">
                      REQUEST CONFIRMED · {submitSuccess.referenceId}
                    </div>
                    <h3 className="font-headline text-[20px] font-bold text-on-surface">
                      Your project review request has been sent.
                    </h3>
                    <p className="font-body text-[15px] leading-[1.6] text-on-surface-variant">
                      A confirmation email with your estimate summary has been delivered to{' '}
                      <span className="font-semibold text-on-surface">
                        {submitSuccess.email}
                      </span>{' '}
                      and copied to{' '}
                      <span className="font-semibold text-on-surface">
                        daniel@nouvrix.com
                      </span>
                      .
                    </p>
                  </div>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => setSubmitSuccess(null)}
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-full border border-outline-strong text-on-surface hover:border-primary font-label text-[14px] font-semibold transition-colors cursor-pointer"
                  >
                    Edit Estimate &amp; Send Another Request
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="flex flex-col gap-5">
                {/* Attached Estimate Snapshot */}
                <div className="rounded-2xl bg-surface-container-low border border-outline/80 p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-[13px]">
                  <div>
                    <div className="text-on-surface-variant">Project Type(s)</div>
                    <div className="font-semibold text-on-surface mt-0.5">
                      {selectedProjectHeading}
                    </div>
                  </div>
                  <div>
                    <div className="text-on-surface-variant">Scope &amp; Estimate</div>
                    <div className="font-semibold text-success mt-0.5">
                      {selectedScopeObj.title} · {estimate.displayEstimate}
                    </div>
                  </div>
                  <div>
                    <div className="text-on-surface-variant">Timeline &amp; Support</div>
                    <div className="font-semibold text-on-surface mt-0.5">
                      {selectedTimelineObj.shortLabel} · {selectedSupportObj.shortLabel}
                    </div>
                  </div>
                  <div className="sm:col-span-2 lg:col-span-3 pt-2 border-t border-outline/60">
                    <span className="text-on-surface-variant">Selected Features: </span>
                    <span className="font-medium text-on-surface">
                      {selectedCapabilitySummary}
                    </span>
                  </div>
                </div>

                {/* Honeypot */}
                <input
                  type="text"
                  name="website"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="review-name"
                      className="block font-label text-[14px] font-semibold text-on-surface mb-1.5"
                    >
                      Name *
                    </label>
                    <input
                      ref={nameInputRef}
                      id="review-name"
                      type="text"
                      required
                      maxLength={120}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="w-full px-4 py-3 rounded-2xl bg-surface border border-outline font-body text-[15px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="review-email"
                      className="block font-label text-[14px] font-semibold text-on-surface mb-1.5"
                    >
                      Email *
                    </label>
                    <input
                      id="review-email"
                      type="email"
                      required
                      maxLength={254}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@company.com"
                      className="w-full px-4 py-3 rounded-2xl bg-surface border border-outline font-body text-[15px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="review-company"
                    className="block font-label text-[14px] font-semibold text-on-surface mb-1.5"
                  >
                    Company (optional)
                  </label>
                  <input
                    id="review-company"
                    type="text"
                    maxLength={140}
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Northstar Ventures"
                    className="w-full px-4 py-3 rounded-2xl bg-surface border border-outline font-body text-[15px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="review-summary"
                    className="block font-label text-[14px] font-semibold text-on-surface mb-1.5"
                  >
                    Project description *
                  </label>
                  <textarea
                    id="review-summary"
                    required
                    minLength={15}
                    maxLength={5000}
                    rows={4}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="Share what you are building, who will use it, and any must-have workflows or target launch dates..."
                    className="w-full px-4 py-3 rounded-2xl bg-surface border border-outline font-body text-[15px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary resize-y"
                  />
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="rounded-2xl border border-danger/40 bg-danger/5 px-4 py-3.5 flex items-start gap-3 text-[14px] text-on-surface"
                  >
                    <AlertCircle
                      className="w-4.5 h-4.5 text-danger shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="flex flex-col gap-1">
                      <span>{submitError}</span>
                      <a
                        href="mailto:daniel@nouvrix.com?subject=Project%20Estimate%20Review%20Request"
                        className="font-semibold text-success hover:underline"
                      >
                        Email daniel@nouvrix.com directly →
                      </a>
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                  <p className="font-body text-[13px] text-on-surface-variant">
                    Includes your calculated estimate ({estimate.displayEstimate}), timeline preference, and selected scope.
                  </p>
                  <button
                    type="submit"
                    disabled={!hasSelectedProject || submitting}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-near-black text-on-dark-section hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed font-label text-[15px] font-semibold transition-colors whitespace-nowrap cursor-pointer shrink-0"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>Sending Request...</span>
                      </>
                    ) : (
                      <>
                        <span>Request a Project Review</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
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
                This calculator models preliminary planning ranges based on project type, scope level, capabilities, and delivery timeline.
              </p>
              <p>
                {NOUVRIX_PRICING_CONFIG.externalCostsNote} Post-launch care packages are billed separately once your product goes live.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
