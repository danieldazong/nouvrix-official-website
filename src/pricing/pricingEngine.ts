import {
  NOUVRIX_PRICING_CONFIG,
  type BudgetPreferenceConfig,
  type BudgetPreferenceId,
  type CapabilityConfig,
  type CapabilityId,
  type PricingConfiguration,
  type ProjectTypeConfig,
  type ProjectTypeId,
  type ScopeLevelConfig,
  type ScopeLevelId,
  type SupportConfig,
  type SupportId,
  type TimelineConfig,
  type TimelineId,
} from './pricingConfig.ts';

export interface CalculatorInput {
  projectTypeIds: ProjectTypeId[];
  scopeLevelId: ScopeLevelId;
  capabilityIds: CapabilityId[];
  integrationCount?: number;
  timelineId: TimelineId;
  supportId: SupportId;
  budgetPreferenceId?: BudgetPreferenceId;
}

export interface CapabilityBreakdownItem {
  capability: CapabilityConfig;
  isIncluded: boolean;
  units: number;
  addedMin: number;
  addedMax: number;
  note: string;
}

export interface BudgetGuidanceResult {
  status: 'aligned' | 'exceeds-budget' | 'below-budget' | 'neutral' | 'custom-review';
  headline: string;
  message: string;
}

export interface PriceDriverItem {
  label: string;
  detail: string;
}

export interface CalculatorEstimateResult {
  mode: 'incomplete' | 'numeric' | 'custom-estimate';
  customReason?:
    | 'full-platform'
    | 'multi-project-custom'
    | 'high-complexity'
    | null;
  primaryProject: ProjectTypeConfig | null;
  extensionProject: ProjectTypeConfig | null;
  selectedProjects: ProjectTypeConfig[];
  scopeLevel: ScopeLevelConfig;
  timeline: TimelineConfig;
  support: SupportConfig;
  budgetPreference: BudgetPreferenceConfig;
  capabilityBreakdown: CapabilityBreakdownItem[];
  includedCapabilitiesCount: number;
  paidCapabilitiesCount: number;
  baseMin: number;
  baseMax: number;
  extensionMin: number;
  extensionMax: number;
  featuresMin: number;
  featuresMax: number;
  timelinePremiumMin: number;
  timelinePremiumMax: number;
  estimatedMin: number;
  estimatedMax: number;
  displayEstimate: string;
  timelineDisplay: string;
  timelineMinWeeks: number | null;
  timelineMaxWeeks: number | null;
  timelineIsPreliminary: boolean;
  timelineSubjectToFeasibility: boolean;
  recurringSupportDisplay: string;
  explanationHeadline: string;
  explanationBody: string;
  priceDrivers: PriceDriverItem[];
  budgetGuidance: BudgetGuidanceResult | null;
  disclaimer: string;
  externalCostsNote: string;
}

function roundToFriendlyHundred(amount: number): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  return Math.round(amount / 100) * 100;
}

function isComplementaryPair(
  a: ProjectTypeId,
  b: ProjectTypeId,
  config: PricingConfiguration
): boolean {
  return config.multiProjectRules.complementaryPairs.some(
    ([x, y]) => (x === a && y === b) || (x === b && y === a)
  );
}

function buildBudgetGuidance(
  budgetPref: BudgetPreferenceConfig,
  mode: CalculatorEstimateResult['mode'],
  estimatedMin: number,
  estimatedMax: number,
  scopeLevel: ScopeLevelConfig
): BudgetGuidanceResult | null {
  if (budgetPref.id === 'not-sure') {
    return {
      status: 'neutral',
      headline: 'Guidance based on your selection',
      message:
        'Start with Focused v1 to test your core workflow with real users, then layer integrations or custom design systems in a second phase.',
    };
  }

  if (mode === 'incomplete') {
    if (budgetPref.id === 'under-2000') {
      return {
        status: 'neutral',
        headline: 'Strong options under $2,000',
        message:
          'This budget is a great match for a Focused v1 Business Website ($1,200–$2,500), an Automation & Integrations workflow ($800–$2,000), or initial technical scoping.',
      };
    }
    if (budgetPref.id === '2000-5000') {
      return {
        status: 'neutral',
        headline: 'Strong options around $2,000–$5,000',
        message:
          'Ideal for a Standard Business Website, a Focused v1 Custom Web App ($3,500–$6,500), or a Focused v1 AI-Powered Application ($2,500–$5,000).',
      };
    }
    return {
      status: 'neutral',
      headline: `Planning within ${budgetPref.label}`,
      message:
        'Select one or more project types above to see which scope level and feature set align best with this range.',
    };
  }

  if (mode === 'custom-estimate') {
    if (budgetPref.maxBudget !== null && budgetPref.maxBudget < 10000) {
      return {
        status: 'custom-review',
        headline: 'Phased delivery recommended for this budget',
        message:
          scopeLevel.id === 'full-platform'
            ? `Full Platform builds typically require higher investment than ${budgetPref.label}. Switching to Focused v1 or delivering one core module first can keep your launch within budget.`
            : `Combining multiple platforms typically exceeds ${budgetPref.label}. We can help prioritize your primary product first and phase secondary deliverables later.`,
      };
    }

    return {
      status: 'custom-review',
      headline: `Budget context noted (${budgetPref.label})`,
      message:
        'Your available budget helps us structure milestone phases and architecture choices during your requirements review.',
    };
  }

  const budgetMax = budgetPref.maxBudget;
  const budgetMin = budgetPref.minBudget ?? 0;

  if (budgetMax !== null && estimatedMin > budgetMax) {
    return {
      status: 'exceeds-budget',
      headline: `Current selections exceed ${budgetPref.label}`,
      message:
        'Rather than cutting build quality, consider switching to Focused v1, deferring secondary add-on capabilities to Phase 2, or choosing a non-expedited timeline.',
    };
  }

  if (budgetMax !== null && estimatedMax > budgetMax && estimatedMin <= budgetMax) {
    return {
      status: 'aligned',
      headline: `Lower end fits within ${budgetPref.label}`,
      message:
        'Your core estimate overlaps this budget band. Trimming optional capabilities or locking a tightly scoped Focused v1 keeps you comfortably at the lower end.',
    };
  }

  if (estimatedMax < budgetMin && budgetMin >= 10000) {
    return {
      status: 'below-budget',
      headline: `Comfortably within ${budgetPref.label}`,
      message:
        'You have room in this budget to upgrade to Standard Build, add custom UI polish, or reserve budget for post-launch iteration.',
    };
  }

  return {
    status: 'aligned',
    headline: `Well aligned with ${budgetPref.label}`,
    message:
      'Your selected project scope and capabilities fit realistically within your target budget band.',
  };
}

export function calculateProjectEstimate(
  input: CalculatorInput,
  config: PricingConfiguration = NOUVRIX_PRICING_CONFIG
): CalculatorEstimateResult {
  const uniqueProjectIds = Array.from(new Set(input.projectTypeIds)).filter((id) =>
    config.projectTypes.some((p) => p.id === id)
  );
  const selectedProjects = uniqueProjectIds
    .map((id) => config.projectTypes.find((p) => p.id === id))
    .filter((item): item is ProjectTypeConfig => Boolean(item));

  const scopeLevel =
    config.scopeLevels.find((s) => s.id === input.scopeLevelId) ?? config.scopeLevels[0];
  const timeline =
    config.timelines.find((t) => t.id === input.timelineId) ?? config.timelines[1];
  const support =
    config.supportPackages.find((s) => s.id === input.supportId) ?? config.supportPackages[0];
  const budgetPreference =
    config.budgetPreferences.find((b) => b.id === input.budgetPreferenceId) ??
    config.budgetPreferences[config.budgetPreferences.length - 1];

  const uniqueCapIds = Array.from(new Set(input.capabilityIds)).filter((id) =>
    config.capabilities.some((c) => c.id === id)
  );
  const rawUnits = Number.isFinite(input.integrationCount)
    ? Math.floor(input.integrationCount as number)
    : 1;
  const integrationUnits = Math.max(1, Math.min(5, rawUnits));

  const recurringSupportDisplay = support.displayPrice;

  if (selectedProjects.length === 0) {
    const capabilityBreakdown: CapabilityBreakdownItem[] = uniqueCapIds
      .map((id) => config.capabilities.find((c) => c.id === id))
      .filter((c): c is CapabilityConfig => Boolean(c))
      .map((cap) => {
        const units = cap.id === 'third-party-integrations' ? integrationUnits : 1;
        return {
          capability: cap,
          isIncluded: false,
          units,
          addedMin: cap.priceRange.min * units,
          addedMax: cap.priceRange.max * units,
          note:
            cap.perUnitLabel && units > 1
              ? `${units} ${cap.perUnitLabel}s`
              : cap.perUnitLabel
              ? `1 ${cap.perUnitLabel}`
              : 'Optional add-on',
        };
      });

    return {
      mode: 'incomplete',
      customReason: null,
      primaryProject: null,
      extensionProject: null,
      selectedProjects: [],
      scopeLevel,
      timeline,
      support,
      budgetPreference,
      capabilityBreakdown,
      includedCapabilitiesCount: 0,
      paidCapabilitiesCount: capabilityBreakdown.length,
      baseMin: 0,
      baseMax: 0,
      extensionMin: 0,
      extensionMax: 0,
      featuresMin: 0,
      featuresMax: 0,
      timelinePremiumMin: 0,
      timelinePremiumMax: 0,
      estimatedMin: 0,
      estimatedMax: 0,
      displayEstimate: 'Select a project type',
      timelineDisplay: 'Select at least one project type above',
      timelineMinWeeks: null,
      timelineMaxWeeks: null,
      timelineIsPreliminary: true,
      timelineSubjectToFeasibility: false,
      recurringSupportDisplay,
      explanationHeadline: 'Choose what you want to build',
      explanationBody:
        'Select at least one project type in Step 01 to view a preliminary planning range.',
      priceDrivers: [],
      budgetGuidance: buildBudgetGuidance(budgetPreference, 'incomplete', 0, 0, scopeLevel),
      disclaimer: config.disclaimer,
      externalCostsNote: config.externalCostsNote,
    };
  }

  const activeTierKey: 'focused-v1' | 'standard-build' =
    scopeLevel.id === 'standard-build' ? 'standard-build' : 'focused-v1';

  // Sort deterministically by active tier upper range descending to identify primary project
  const rankedProjects = [...selectedProjects].sort((a, b) => {
    const aMax = a.tiers[activeTierKey].price.max;
    const bMax = b.tiers[activeTierKey].price.max;
    return bMax - aMax;
  });

  const primaryProject = rankedProjects[0];
  const extensionProject = rankedProjects.length === 2 ? rankedProjects[1] : null;

  // Union of included capabilities from selected projects at active scope
  const includedSet = new Set<CapabilityId>();
  for (const proj of selectedProjects) {
    const tierIncluded =
      scopeLevel.id === 'full-platform'
        ? proj.tiers['full-platform'].includedCapabilities
        : proj.tiers[activeTierKey].includedCapabilities;
    for (const capId of tierIncluded) {
      includedSet.add(capId);
    }
  }

  const capabilityBreakdown: CapabilityBreakdownItem[] = uniqueCapIds
    .map((id) => config.capabilities.find((c) => c.id === id))
    .filter((c): c is CapabilityConfig => Boolean(c))
    .map((cap) => {
      const isIncluded = includedSet.has(cap.id);
      const units = cap.id === 'third-party-integrations' ? integrationUnits : 1;

      if (isIncluded && cap.id !== 'third-party-integrations') {
        return {
          capability: cap,
          isIncluded: true,
          units: 1,
          addedMin: 0,
          addedMax: 0,
          note: `Included in ${scopeLevel.title} ${primaryProject.title}`,
        };
      }

      // If automation-integrations includes 1 core integration, extra integrations add per-unit cost
      if (isIncluded && cap.id === 'third-party-integrations') {
        const extraUnits = Math.max(0, units - 1);
        return {
          capability: cap,
          isIncluded: extraUnits === 0,
          units,
          addedMin: cap.priceRange.min * extraUnits,
          addedMax: cap.priceRange.max * extraUnits,
          note:
            extraUnits === 0
              ? 'Core integration included in base scope'
              : `1 included + ${extraUnits} additional`,
        };
      }

      return {
        capability: cap,
        isIncluded: false,
        units,
        addedMin: cap.priceRange.min * units,
        addedMax: cap.priceRange.max * units,
        note:
          cap.perUnitLabel && units > 1
            ? `${units} integrations ($${cap.priceRange.min}–$${cap.priceRange.max} each)`
            : cap.perUnitLabel
            ? '1 integration'
            : `+$${cap.priceRange.min.toLocaleString()}–$${cap.priceRange.max.toLocaleString()}`,
      };
    });

  const includedCapabilitiesCount = capabilityBreakdown.filter((c) => c.isIncluded).length;
  const paidCapabilitiesCount = capabilityBreakdown.filter((c) => !c.isIncluded).length;

  // Check Custom Estimate triggers
  const isFullPlatform = scopeLevel.triggersCustomEstimate;
  const tooManyProjectTypes =
    selectedProjects.length > config.multiProjectRules.maxAutoEstimateProjectTypes;
  const isUnclearTwoProjectCombo =
    selectedProjects.length === 2 &&
    extensionProject !== null &&
    !isComplementaryPair(primaryProject.id, extensionProject.id, config);
  const isHighComplexityFeatures =
    paidCapabilitiesCount >= config.adminSettings.maxPaidFeaturesBeforeReview ||
    (uniqueCapIds.includes('third-party-integrations') &&
      integrationUnits >= config.adminSettings.maxIntegrationUnitsBeforeReview);

  let customReason: CalculatorEstimateResult['customReason'] = null;
  if (isFullPlatform) {
    customReason = 'full-platform';
  } else if (tooManyProjectTypes || isUnclearTwoProjectCombo) {
    customReason = 'multi-project-custom';
  } else if (isHighComplexityFeatures) {
    customReason = 'high-complexity';
  }

  if (customReason !== null) {
    const timelineDisplay = 'Timeline to be confirmed after discovery';
    const explanationHeadline =
      customReason === 'full-platform'
        ? 'Full Platform requires a requirements review'
        : customReason === 'multi-project-custom'
        ? 'Combined multi-project scope requires review'
        : 'Extended feature scope requires a tailored review';

    const explanationBody =
      customReason === 'full-platform'
        ? 'Full Platform builds involve tailored architecture, advanced permissions, or multi-tenant scale. Submit your requirements below for a customized scoping review.'
        : customReason === 'multi-project-custom'
        ? 'Combining multiple distinct platforms (such as web, mobile, or standalone systems) depends on shared backend architecture. Request a review so we can scope them cleanly without over- or under-estimating.'
        : 'With this many integrations and custom capabilities selected, a short discovery check ensures accurate pricing and feasibility.';

    const priceDrivers: PriceDriverItem[] = [
      {
        label: 'Project Scope',
        detail: `${selectedProjects.map((p) => p.title).join(' + ')} (${scopeLevel.title})`,
      },
      {
        label: 'Capabilities',
        detail:
          capabilityBreakdown.length > 0
            ? capabilityBreakdown
                .map((c) => (c.isIncluded ? `${c.capability.title} (Included)` : c.capability.title))
                .join(', ')
            : 'Core architecture only',
      },
      {
        label: 'Timeline Preference',
        detail:
          timeline.id === 'expedited'
            ? 'Expedited Delivery (Feasibility confirmed in discovery)'
            : timeline.label,
      },
      {
        label: 'Post-Launch Support',
        detail: `${support.shortLabel} (${support.displayPrice})`,
      },
    ];

    return {
      mode: 'custom-estimate',
      customReason,
      primaryProject,
      extensionProject,
      selectedProjects,
      scopeLevel,
      timeline,
      support,
      budgetPreference,
      capabilityBreakdown,
      includedCapabilitiesCount,
      paidCapabilitiesCount,
      baseMin: 0,
      baseMax: 0,
      extensionMin: 0,
      extensionMax: 0,
      featuresMin: 0,
      featuresMax: 0,
      timelinePremiumMin: 0,
      timelinePremiumMax: 0,
      estimatedMin: 0,
      estimatedMax: 0,
      displayEstimate: 'Custom Estimate',
      timelineDisplay,
      timelineMinWeeks: null,
      timelineMaxWeeks: null,
      timelineIsPreliminary: true,
      timelineSubjectToFeasibility: timeline.id === 'expedited',
      recurringSupportDisplay,
      explanationHeadline,
      explanationBody,
      priceDrivers,
      budgetGuidance: buildBudgetGuidance(budgetPreference, 'custom-estimate', 0, 0, scopeLevel),
      disclaimer: config.disclaimer,
      externalCostsNote: config.externalCostsNote,
    };
  }

  // Integer deterministic numeric calculation
  const primaryTier = primaryProject.tiers[activeTierKey];
  const baseMin = primaryTier.price.min;
  const baseMax = primaryTier.price.max;

  let extensionMin = 0;
  let extensionMax = 0;
  if (extensionProject) {
    const extTier = extensionProject.tiers[activeTierKey];
    const pct = config.multiProjectRules.complementaryExtensionPercent;
    extensionMin = roundToFriendlyHundred(Math.round((extTier.price.min * pct) / 100));
    extensionMax = roundToFriendlyHundred(Math.round((extTier.price.max * pct) / 100));
  }

  const featuresMin = capabilityBreakdown.reduce((sum, item) => sum + item.addedMin, 0);
  const featuresMax = capabilityBreakdown.reduce((sum, item) => sum + item.addedMax, 0);

  const subtotalMin = Math.max(0, baseMin + extensionMin + featuresMin);
  const subtotalMax = Math.max(subtotalMin, baseMax + extensionMax + featuresMax);

  const timelinePremiumMin = roundToFriendlyHundred(
    Math.round((subtotalMin * timeline.premiumPercentMin) / 100)
  );
  const timelinePremiumMax = roundToFriendlyHundred(
    Math.round((subtotalMax * timeline.premiumPercentMax) / 100)
  );

  const rawFinalMin = Math.max(
    config.adminSettings.minimumViableProjectFloor,
    subtotalMin + timelinePremiumMin
  );
  const rawFinalMax = Math.max(rawFinalMin, subtotalMax + timelinePremiumMax);

  const estimatedMin = roundToFriendlyHundred(rawFinalMin);
  const estimatedMax = Math.max(estimatedMin, roundToFriendlyHundred(rawFinalMax));

  // Preliminary timeline calculation (never hardcodes 8-12 weeks for everything)
  const isComplexForExpedited =
    timeline.id === 'expedited' &&
    (!timeline.allowExpeditedOnComplex &&
      (extensionProject !== null || paidCapabilitiesCount >= 3));

  let timelineDisplay: string;
  let timelineMinWeeks: number | null = null;
  let timelineMaxWeeks: number | null = null;

  if (isComplexForExpedited) {
    timelineDisplay = 'Timeline to be confirmed after discovery';
  } else {
    const extWeeksMin = extensionProject ? 1 : 0;
    const extWeeksMax = extensionProject ? 2 : 0;
    const capWeeksMin = capabilityBreakdown.reduce(
      (sum, item) => sum + (item.isIncluded ? 0 : Math.min(1, item.capability.addWeeksMin)),
      0
    );
    const capWeeksMax = capabilityBreakdown.reduce(
      (sum, item) => sum + (item.isIncluded ? 0 : item.capability.addWeeksMax),
      0
    );

    const rawMinW = primaryTier.weeks.minWeeks + extWeeksMin + Math.min(3, capWeeksMin) + timeline.weeksDelta;
    const rawMaxW = primaryTier.weeks.maxWeeks + extWeeksMax + Math.min(5, capWeeksMax) + timeline.weeksDelta;

    timelineMinWeeks = Math.max(1, rawMinW);
    timelineMaxWeeks = Math.max(timelineMinWeeks + 1, rawMaxW);
    timelineDisplay = `Preliminary timeline: ${timelineMinWeeks}–${timelineMaxWeeks} weeks (subject to scope & capacity review)`;
  }

  const priceDrivers: PriceDriverItem[] = [
    {
      label: `Base: ${primaryProject.title} (${scopeLevel.title})`,
      detail: `$${baseMin.toLocaleString()}–$${baseMax.toLocaleString()}`,
    },
  ];

  if (extensionProject) {
    priceDrivers.push({
      label: `Extension: ${extensionProject.title}`,
      detail: `+$${extensionMin.toLocaleString()}–$${extensionMax.toLocaleString()}`,
    });
  }

  for (const item of capabilityBreakdown) {
    priceDrivers.push({
      label: item.capability.title,
      detail: item.isIncluded
        ? 'Included'
        : `+$${item.addedMin.toLocaleString()}–$${item.addedMax.toLocaleString()}`,
    });
  }

  if (timelinePremiumMax > 0) {
    priceDrivers.push({
      label: `${timeline.shortLabel} Urgency Factor (${timeline.premiumPercentMin}–${timeline.premiumPercentMax}%)`,
      detail: `+$${timelinePremiumMin.toLocaleString()}–$${timelinePremiumMax.toLocaleString()}`,
    });
  }

  return {
    mode: 'numeric',
    customReason: null,
    primaryProject,
    extensionProject,
    selectedProjects,
    scopeLevel,
    timeline,
    support,
    budgetPreference,
    capabilityBreakdown,
    includedCapabilitiesCount,
    paidCapabilitiesCount,
    baseMin,
    baseMax,
    extensionMin,
    extensionMax,
    featuresMin,
    featuresMax,
    timelinePremiumMin,
    timelinePremiumMax,
    estimatedMin,
    estimatedMax,
    displayEstimate: `$${estimatedMin.toLocaleString()} – $${estimatedMax.toLocaleString()}`,
    timelineDisplay,
    timelineMinWeeks,
    timelineMaxWeeks,
    timelineIsPreliminary: true,
    timelineSubjectToFeasibility: timeline.id === 'expedited',
    recurringSupportDisplay,
    explanationHeadline: `${primaryProject.title}${
      extensionProject ? ` + ${extensionProject.title}` : ''
    }`,
    explanationBody:
      timeline.id === 'expedited'
        ? 'Includes a 15–25% expedited delivery range; acceleration feasibility is confirmed after a brief scope and capacity review.'
        : scopeLevel.description,
    priceDrivers,
    budgetGuidance: buildBudgetGuidance(
      budgetPreference,
      'numeric',
      estimatedMin,
      estimatedMax,
      scopeLevel
    ),
    disclaimer: config.disclaimer,
    externalCostsNote: config.externalCostsNote,
  };
}
