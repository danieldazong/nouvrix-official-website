export type PricingConfigStatus = 'proposed' | 'published';

export type ProjectTypeId =
  | 'websites'
  | 'web-applications'
  | 'mobile-apps'
  | 'saas-mvp'
  | 'ai-applications'
  | 'automation-integrations';

export type ScopeLevelId = 'focused-v1' | 'standard-build' | 'full-platform';

export type CapabilityId =
  | 'user-accounts'
  | 'payments-subscriptions'
  | 'ai-search'
  | 'third-party-integrations'
  | 'custom-ui-system'
  | 'admin-analytics';

export type TimelineId = 'flexible' | 'standard' | 'expedited';

export type SupportId =
  | 'launch-handoff'
  | 'essential-support'
  | 'growth-support'
  | 'managed-support';

export type BudgetPreferenceId =
  | 'under-2000'
  | '2000-5000'
  | '5000-10000'
  | '10000-20000'
  | '20000-plus'
  | 'not-sure';

export interface PriceRange {
  min: number;
  max: number;
}

export interface WeekRange {
  minWeeks: number;
  maxWeeks: number;
}

export interface ProjectTypeConfig {
  id: ProjectTypeId;
  serviceSlug: string;
  title: string;
  subtitle: string;
  tiers: {
    'focused-v1': {
      price: PriceRange;
      weeks: WeekRange;
      includedCapabilities: CapabilityId[];
    };
    'standard-build': {
      price: PriceRange;
      weeks: WeekRange;
      includedCapabilities: CapabilityId[];
    };
    'full-platform': {
      requiresCustomEstimate: true;
      minimumBudgetGuidance?: number;
      includedCapabilities: CapabilityId[];
    };
  };
}

export interface ScopeLevelConfig {
  id: ScopeLevelId;
  title: string;
  description: string;
  assumptions: string[];
  triggersCustomEstimate: boolean;
}

export interface CapabilityConfig {
  id: CapabilityId;
  title: string;
  subtitle: string;
  priceRange: PriceRange;
  addWeeksMin: number;
  addWeeksMax: number;
  perUnitLabel?: string;
  maxUnits?: number;
}

export interface TimelineConfig {
  id: TimelineId;
  label: string;
  shortLabel: string;
  urgencyDescription: string;
  premiumPercentMin: number;
  premiumPercentMax: number;
  weeksDelta: number;
  allowExpeditedOnComplex: boolean;
}

export interface SupportConfig {
  id: SupportId;
  label: string;
  shortLabel: string;
  pricingType: 'none' | 'fixed' | 'custom';
  monthlyStartingPrice: number | null;
  displayPrice: string;
  description: string;
}

export interface BudgetPreferenceConfig {
  id: BudgetPreferenceId;
  label: string;
  minBudget: number | null;
  maxBudget: number | null;
}

export interface MultiProjectRule {
  /** Extension percentage applied to a complementary 2nd project type (integer 0–100) */
  complementaryExtensionPercent: number;
  /** Maximum number of project types eligible for automatic estimate before custom review */
  maxAutoEstimateProjectTypes: number;
  /** Pairs of project types that share an obvious primary/extension architecture */
  complementaryPairs: Array<[ProjectTypeId, ProjectTypeId]>;
}

export interface PricingConfiguration {
  schemaVersion: number;
  configId: string;
  status: PricingConfigStatus;
  currency: 'USD';
  lastUpdated: string;
  adminSettings: {
    minimumViableProjectFloor: number;
    maxPaidFeaturesBeforeReview: number;
    maxIntegrationUnitsBeforeReview: number;
  };
  disclaimer: string;
  externalCostsNote: string;
  projectTypes: ProjectTypeConfig[];
  scopeLevels: ScopeLevelConfig[];
  capabilities: CapabilityConfig[];
  timelines: TimelineConfig[];
  supportPackages: SupportConfig[];
  budgetPreferences: BudgetPreferenceConfig[];
  multiProjectRules: MultiProjectRule;
}

/**
 * Centralized Nouvrix Project Cost Calculator configuration.
 * All base ranges, feature increments, timeline premiums, support rates,
 * and complexity rules live here in integer USD amounts so they can be
 * loaded from and edited by the Nouvrix administrative dashboard later.
 */
export const NOUVRIX_PRICING_CONFIG: PricingConfiguration = {
  schemaVersion: 2,
  configId: 'nouvrix-proposed-2026-q4',
  status: 'proposed',
  currency: 'USD',
  lastUpdated: '2026-12-06',
  adminSettings: {
    minimumViableProjectFloor: 800,
    maxPaidFeaturesBeforeReview: 6,
    maxIntegrationUnitsBeforeReview: 4,
  },
  disclaimer:
    'Your estimate is a preliminary planning range based on the information provided. Final pricing and delivery timelines are confirmed after we review your project requirements.',
  externalCostsNote:
    'Third-party hosting, AI/API usage, external subscriptions, app-store developer accounts, and data migrations are billed separately.',
  projectTypes: [
    {
      id: 'websites',
      serviceSlug: 'websites',
      title: 'Business Website',
      subtitle: 'Marketing site, service pages & lead capture',
      tiers: {
        'focused-v1': {
          price: { min: 1200, max: 2500 },
          weeks: { minWeeks: 1, maxWeeks: 2 },
          includedCapabilities: [],
        },
        'standard-build': {
          price: { min: 2500, max: 4500 },
          weeks: { minWeeks: 2, maxWeeks: 4 },
          includedCapabilities: [],
        },
        'full-platform': {
          requiresCustomEstimate: true,
          includedCapabilities: [],
        },
      },
    },
    {
      id: 'web-applications',
      serviceSlug: 'web-applications',
      title: 'Custom Web Application',
      subtitle: 'Client portals, dashboards & internal tools',
      tiers: {
        'focused-v1': {
          price: { min: 3500, max: 6500 },
          weeks: { minWeeks: 3, maxWeeks: 5 },
          includedCapabilities: [],
        },
        'standard-build': {
          price: { min: 6500, max: 11000 },
          weeks: { minWeeks: 5, maxWeeks: 8 },
          includedCapabilities: [],
        },
        'full-platform': {
          requiresCustomEstimate: true,
          includedCapabilities: ['user-accounts'],
        },
      },
    },
    {
      id: 'mobile-apps',
      serviceSlug: 'mobile-apps',
      title: 'Mobile Application',
      subtitle: 'iOS & Android app with store release prep',
      tiers: {
        'focused-v1': {
          price: { min: 4500, max: 8000 },
          weeks: { minWeeks: 4, maxWeeks: 7 },
          includedCapabilities: [],
        },
        'standard-build': {
          price: { min: 8000, max: 15000 },
          weeks: { minWeeks: 6, maxWeeks: 10 },
          includedCapabilities: [],
        },
        'full-platform': {
          requiresCustomEstimate: true,
          includedCapabilities: ['user-accounts'],
        },
      },
    },
    {
      id: 'saas-mvp',
      serviceSlug: 'saas-mvp',
      title: 'SaaS Platform / MVP',
      subtitle: 'Subscription product built for early traction',
      tiers: {
        'focused-v1': {
          price: { min: 5000, max: 9000 },
          weeks: { minWeeks: 4, maxWeeks: 7 },
          includedCapabilities: [],
        },
        'standard-build': {
          price: { min: 9000, max: 16000 },
          weeks: { minWeeks: 7, maxWeeks: 10 },
          includedCapabilities: ['user-accounts', 'payments-subscriptions'],
        },
        'full-platform': {
          requiresCustomEstimate: true,
          includedCapabilities: ['user-accounts', 'payments-subscriptions'],
        },
      },
    },
    {
      id: 'ai-applications',
      serviceSlug: 'ai-applications',
      title: 'AI-Powered Application',
      subtitle: 'Document agents, RAG search & assistants',
      tiers: {
        'focused-v1': {
          price: { min: 2500, max: 5000 },
          weeks: { minWeeks: 2, maxWeeks: 4 },
          includedCapabilities: ['ai-search'],
        },
        'standard-build': {
          price: { min: 5000, max: 10000 },
          weeks: { minWeeks: 4, maxWeeks: 7 },
          includedCapabilities: ['ai-search'],
        },
        'full-platform': {
          requiresCustomEstimate: true,
          includedCapabilities: ['ai-search'],
        },
      },
    },
    {
      id: 'automation-integrations',
      serviceSlug: 'automation-integrations',
      title: 'Automation & Integrations',
      subtitle: 'Workflows connecting CRMs, billing & APIs',
      tiers: {
        'focused-v1': {
          price: { min: 800, max: 2000 },
          weeks: { minWeeks: 1, maxWeeks: 2 },
          includedCapabilities: ['third-party-integrations'],
        },
        'standard-build': {
          price: { min: 2000, max: 5000 },
          weeks: { minWeeks: 2, maxWeeks: 4 },
          includedCapabilities: ['third-party-integrations'],
        },
        'full-platform': {
          requiresCustomEstimate: true,
          includedCapabilities: ['third-party-integrations'],
        },
      },
    },
  ],
  scopeLevels: [
    {
      id: 'focused-v1',
      title: 'Focused v1',
      description:
        'A smaller first version focused on the most important features needed to get started.',
      assumptions: [
        'One primary product or business workflow',
        'Limited screens and essential interface',
        'Limited user roles and minimal integrations',
      ],
      triggersCustomEstimate: false,
    },
    {
      id: 'standard-build',
      title: 'Standard Build',
      description:
        'A more complete application with additional workflows, features, integrations, and customization.',
      assumptions: [
        'Multiple workflows and expanded screens',
        'Additional user roles and business rules',
        'Broader integration requirements',
      ],
      triggersCustomEstimate: false,
    },
    {
      id: 'full-platform',
      title: 'Full Platform',
      description:
        'A comprehensive solution requiring tailored architecture, advanced functionality, or significant scale.',
      assumptions: [
        'Complex multi-role or multi-tenant architecture',
        'Sophisticated permissions, reporting, or enterprise integrations',
        'Scoped via a dedicated requirements review',
      ],
      triggersCustomEstimate: true,
    },
  ],
  capabilities: [
    {
      id: 'user-accounts',
      title: 'User Accounts & Roles',
      subtitle: 'Sign-in, permissions & team access',
      priceRange: { min: 500, max: 1200 },
      addWeeksMin: 1,
      addWeeksMax: 1,
    },
    {
      id: 'payments-subscriptions',
      title: 'Payments & Subscriptions',
      subtitle: 'Stripe checkout, plans & invoicing',
      priceRange: { min: 600, max: 1500 },
      addWeeksMin: 1,
      addWeeksMax: 1,
    },
    {
      id: 'ai-search',
      title: 'AI Search or Assistant',
      subtitle: 'LLM workflows or document parsing',
      priceRange: { min: 800, max: 2500 },
      addWeeksMin: 1,
      addWeeksMax: 2,
    },
    {
      id: 'third-party-integrations',
      title: 'Third-Party Integrations',
      subtitle: 'CRM, ERP, webhooks & external APIs ($400–$1,500 per integration)',
      priceRange: { min: 400, max: 1500 },
      addWeeksMin: 1,
      addWeeksMax: 1,
      perUnitLabel: 'integration',
      maxUnits: 5,
    },
    {
      id: 'custom-ui-system',
      title: 'Custom UI Design System',
      subtitle: 'Tailored brand UI & component library',
      priceRange: { min: 500, max: 1500 },
      addWeeksMin: 1,
      addWeeksMax: 2,
    },
    {
      id: 'admin-analytics',
      title: 'Admin & Analytics Panel',
      subtitle: 'Operations console & reporting',
      priceRange: { min: 700, max: 2000 },
      addWeeksMin: 1,
      addWeeksMax: 2,
    },
  ],
  timelines: [
    {
      id: 'flexible',
      label: 'Flexible Timeline (No urgency premium)',
      shortLabel: 'Flexible',
      urgencyDescription: 'No urgency premium',
      premiumPercentMin: 0,
      premiumPercentMax: 0,
      weeksDelta: 2,
      allowExpeditedOnComplex: true,
    },
    {
      id: 'standard',
      label: 'Standard Timeline (No urgency premium)',
      shortLabel: 'Standard',
      urgencyDescription: 'No urgency premium',
      premiumPercentMin: 0,
      premiumPercentMax: 0,
      weeksDelta: 0,
      allowExpeditedOnComplex: true,
    },
    {
      id: 'expedited',
      label: 'Expedited Delivery (+15–25% if feasible)',
      shortLabel: 'Expedited',
      urgencyDescription: 'Potential 15–25% premium when feasible to accelerate',
      premiumPercentMin: 15,
      premiumPercentMax: 25,
      weeksDelta: -1,
      allowExpeditedOnComplex: false,
    },
  ],
  supportPackages: [
    {
      id: 'launch-handoff',
      label: 'Launch Handoff Only (No recurring package)',
      shortLabel: 'Launch Handoff Only',
      pricingType: 'none',
      monthlyStartingPrice: 0,
      displayPrice: 'No recurring package',
      description: 'Clean repository handoff and launch documentation.',
    },
    {
      id: 'essential-support',
      label: 'Essential Support (From $150/month)',
      shortLabel: 'Essential Support',
      pricingType: 'fixed',
      monthlyStartingPrice: 150,
      displayPrice: 'From $150/month',
      description: 'Monitoring, dependency updates, and essential maintenance.',
    },
    {
      id: 'growth-support',
      label: 'Growth Support (From $350/month)',
      shortLabel: 'Growth Support',
      pricingType: 'fixed',
      monthlyStartingPrice: 350,
      displayPrice: 'From $350/month',
      description: 'Ongoing refinements, priority support, and iterative improvements.',
    },
    {
      id: 'managed-support',
      label: 'Managed Support (Custom quote)',
      shortLabel: 'Managed Support',
      pricingType: 'custom',
      monthlyStartingPrice: null,
      displayPrice: 'Custom quote',
      description: 'Dedicated SLA coverage and ongoing product engineering.',
    },
  ],
  budgetPreferences: [
    { id: 'under-2000', label: 'Under $2,000', minBudget: 0, maxBudget: 2000 },
    { id: '2000-5000', label: '$2,000–$5,000', minBudget: 2000, maxBudget: 5000 },
    { id: '5000-10000', label: '$5,000–$10,000', minBudget: 5000, maxBudget: 10000 },
    { id: '10000-20000', label: '$10,000–$20,000', minBudget: 10000, maxBudget: 20000 },
    { id: '20000-plus', label: '$20,000+', minBudget: 20000, maxBudget: null },
    { id: 'not-sure', label: 'Not sure yet', minBudget: null, maxBudget: null },
  ],
  multiProjectRules: {
    complementaryExtensionPercent: 60,
    maxAutoEstimateProjectTypes: 2,
    complementaryPairs: [
      ['websites', 'automation-integrations'],
      ['websites', 'web-applications'],
      ['websites', 'ai-applications'],
      ['web-applications', 'automation-integrations'],
      ['web-applications', 'ai-applications'],
      ['saas-mvp', 'ai-applications'],
      ['saas-mvp', 'automation-integrations'],
      ['ai-applications', 'automation-integrations'],
      ['mobile-apps', 'automation-integrations'],
      ['mobile-apps', 'ai-applications'],
    ],
  },
};
