import assert from 'node:assert/strict';
import test from 'node:test';
import {
  NOUVRIX_PRICING_CONFIG,
  type ProjectTypeId,
} from '../src/pricing/pricingConfig.ts';
import { calculateProjectEstimate } from '../src/pricing/pricingEngine.ts';
import { validateAndBuildBrief } from '../server/projectEmailService.ts';

test('Section 1: All 6 project types match proposed Focused V1 and Standard Build base ranges', () => {
  const expected: Record<
    ProjectTypeId,
    { focused: [number, number]; standard: [number, number] }
  > = {
    websites: { focused: [1200, 2500], standard: [2500, 4500] },
    'web-applications': { focused: [3500, 6500], standard: [6500, 11000] },
    'mobile-apps': { focused: [4500, 8000], standard: [8000, 15000] },
    'saas-mvp': { focused: [5000, 9000], standard: [9000, 16000] },
    'ai-applications': { focused: [2500, 5000], standard: [5000, 10000] },
    'automation-integrations': { focused: [800, 2000], standard: [2000, 5000] },
  };

  for (const [id, ranges] of Object.entries(expected) as Array<
    [ProjectTypeId, { focused: [number, number]; standard: [number, number] }]
  >) {
    const focused = calculateProjectEstimate({
      projectTypeIds: [id],
      scopeLevelId: 'focused-v1',
      capabilityIds: [],
      timelineId: 'standard',
      supportId: 'launch-handoff',
    });
    assert.equal(focused.mode, 'numeric');
    assert.equal(focused.estimatedMin, ranges.focused[0], `${id} Focused V1 min`);
    assert.equal(focused.estimatedMax, ranges.focused[1], `${id} Focused V1 max`);

    const standard = calculateProjectEstimate({
      projectTypeIds: [id],
      scopeLevelId: 'standard-build',
      capabilityIds: [],
      timelineId: 'standard',
      supportId: 'launch-handoff',
    });
    assert.equal(standard.mode, 'numeric');
    assert.equal(standard.estimatedMin, ranges.standard[0], `${id} Standard Build min`);
    assert.equal(standard.estimatedMax, ranges.standard[1], `${id} Standard Build max`);
  }
});

test('Section 2: Full Platform always returns Custom Estimate and discovery timeline', () => {
  for (const project of NOUVRIX_PRICING_CONFIG.projectTypes) {
    const result = calculateProjectEstimate({
      projectTypeIds: [project.id],
      scopeLevelId: 'full-platform',
      capabilityIds: ['user-accounts', 'payments-subscriptions'],
      timelineId: 'expedited',
      supportId: 'managed-support',
    });

    assert.equal(result.mode, 'custom-estimate');
    assert.equal(result.customReason, 'full-platform');
    assert.equal(result.displayEstimate, 'Custom Estimate');
    assert.equal(result.timelineDisplay, 'Timeline to be confirmed after discovery');
    assert.equal(result.recurringSupportDisplay, 'Custom quote');
  }
});

test('Section 4: Individual capabilities add cleanly without double-charging included capabilities', () => {
  // Custom Web App (Focused V1: 3500-6500) + User Accounts (500-1200) + Admin Panel (700-2000)
  const webAppWithCaps = calculateProjectEstimate({
    projectTypeIds: ['web-applications'],
    scopeLevelId: 'focused-v1',
    capabilityIds: ['user-accounts', 'admin-analytics'],
    timelineId: 'standard',
    supportId: 'launch-handoff',
  });
  assert.equal(webAppWithCaps.estimatedMin, 4700);
  assert.equal(webAppWithCaps.estimatedMax, 9700);

  // Changing project type to AI-Powered App with 'ai-search' selected must treat ai-search as Included (0 extra)
  const aiAppWithSearch = calculateProjectEstimate({
    projectTypeIds: ['ai-applications'],
    scopeLevelId: 'focused-v1',
    capabilityIds: ['ai-search'],
    timelineId: 'standard',
    supportId: 'launch-handoff',
  });
  assert.equal(aiAppWithSearch.estimatedMin, 2500);
  assert.equal(aiAppWithSearch.estimatedMax, 5000);
  assert.equal(aiAppWithSearch.includedCapabilitiesCount, 1);

  // Switching same selection to Business Website charges ai-search (+800 to +2500)
  const websiteWithAi = calculateProjectEstimate({
    projectTypeIds: ['websites'],
    scopeLevelId: 'focused-v1',
    capabilityIds: ['ai-search'],
    timelineId: 'standard',
    supportId: 'launch-handoff',
  });
  assert.equal(websiteWithAi.estimatedMin, 2000);
  assert.equal(websiteWithAi.estimatedMax, 5000);
  assert.equal(websiteWithAi.includedCapabilitiesCount, 0);

  // SaaS Standard Build includes User Accounts and Payments without charging twice
  const saasStandard = calculateProjectEstimate({
    projectTypeIds: ['saas-mvp'],
    scopeLevelId: 'standard-build',
    capabilityIds: ['user-accounts', 'payments-subscriptions'],
    timelineId: 'standard',
    supportId: 'launch-handoff',
  });
  assert.equal(saasStandard.estimatedMin, 9000);
  assert.equal(saasStandard.estimatedMax, 16000);
  assert.equal(saasStandard.includedCapabilitiesCount, 2);

  // Automation & Integrations: 1 integration included, 3 integrations charges 2 additional units
  const automationThree = calculateProjectEstimate({
    projectTypeIds: ['automation-integrations'],
    scopeLevelId: 'focused-v1',
    capabilityIds: ['third-party-integrations'],
    integrationCount: 3,
    timelineId: 'standard',
    supportId: 'launch-handoff',
  });
  assert.equal(automationThree.estimatedMin, 1600);
  assert.equal(automationThree.estimatedMax, 5000);
});

test('Section 5 & 6: Timelines apply 15-25% only on Expedited and recurring support stays separate', () => {
  const baseStandard = calculateProjectEstimate({
    projectTypeIds: ['web-applications'],
    scopeLevelId: 'focused-v1',
    capabilityIds: [],
    timelineId: 'standard',
    supportId: 'launch-handoff',
  });
  const flexible = calculateProjectEstimate({
    projectTypeIds: ['web-applications'],
    scopeLevelId: 'focused-v1',
    capabilityIds: [],
    timelineId: 'flexible',
    supportId: 'essential-support',
  });
  const expedited = calculateProjectEstimate({
    projectTypeIds: ['web-applications'],
    scopeLevelId: 'focused-v1',
    capabilityIds: [],
    timelineId: 'expedited',
    supportId: 'growth-support',
  });

  // Flexible & Standard have no urgency premium, and support never inflates one-time totals
  assert.equal(flexible.estimatedMin, baseStandard.estimatedMin);
  assert.equal(flexible.estimatedMax, baseStandard.estimatedMax);
  assert.equal(flexible.recurringSupportDisplay, 'From $150/month');

  // Expedited adds 15-25% premium (rounded to $100) and growth support stays separate
  assert.equal(expedited.estimatedMin, 4000); // 3500 * 1.15 = 4025 -> 4000
  assert.equal(expedited.estimatedMax, 8100); // 6500 * 1.25 = 8125 -> 8100
  assert.equal(expedited.recurringSupportDisplay, 'From $350/month');
  assert.equal(expedited.timelineSubjectToFeasibility, true);
  assert.ok(!expedited.timelineDisplay.includes('8–12 weeks'));
});

test('Multi-project & edge cases: complementary pairs, multi-platform custom review, and empty selection', () => {
  const empty = calculateProjectEstimate({
    projectTypeIds: [],
    scopeLevelId: 'focused-v1',
    capabilityIds: [],
    timelineId: 'standard',
    supportId: 'launch-handoff',
  });
  assert.equal(empty.mode, 'incomplete');
  assert.equal(empty.estimatedMin, 0);
  assert.equal(empty.estimatedMax, 0);

  // Complementary: Business Website (1200-2500) + Automation (800-2000 * 60% = 500-1200)
  const complementary = calculateProjectEstimate({
    projectTypeIds: ['websites', 'automation-integrations'],
    scopeLevelId: 'focused-v1',
    capabilityIds: [],
    timelineId: 'standard',
    supportId: 'launch-handoff',
  });
  assert.equal(complementary.mode, 'numeric');
  assert.equal(complementary.estimatedMin, 1700);
  assert.equal(complementary.estimatedMax, 3700);

  // Non-complementary: Mobile + SaaS -> Custom Estimate
  const unclearCombo = calculateProjectEstimate({
    projectTypeIds: ['mobile-apps', 'saas-mvp'],
    scopeLevelId: 'focused-v1',
    capabilityIds: [],
    timelineId: 'standard',
    supportId: 'launch-handoff',
  });
  assert.equal(unclearCombo.mode, 'custom-estimate');
  assert.equal(unclearCombo.customReason, 'multi-project-custom');

  // Budget guidance never reduces build price artificially
  const tightBudget = calculateProjectEstimate({
    projectTypeIds: ['mobile-apps'],
    scopeLevelId: 'standard-build',
    capabilityIds: [],
    timelineId: 'standard',
    supportId: 'launch-handoff',
    budgetPreferenceId: 'under-2000',
  });
  assert.equal(tightBudget.estimatedMin, 8000);
  assert.equal(tightBudget.estimatedMax, 15000);
  assert.equal(tightBudget.budgetGuidance?.status, 'exceeds-budget');
});

test('Server validation accepts calculator-review & start-project payloads and rejects invalid input', () => {
  const calcValid = validateAndBuildBrief({
    submissionType: 'calculator-review',
    projectTypeIds: ['web-applications'],
    scopeLevelId: 'focused-v1',
    capabilityIds: ['user-accounts'],
    integrationCount: 1,
    timelineId: 'standard',
    supportId: 'essential-support',
    budgetPreferenceId: '5000-10000',
    name: 'Jordan Lee',
    email: 'jordan@example.com',
    company: 'Northstar Ops',
    summary: 'Building a lightweight customer portal with role-based permissions.',
  });
  assert.equal(calcValid.ok, true);
  if (calcValid.ok) {
    const calcRow = calcValid.brief.rows.find((r) => r.label === 'Calculated Estimate');
    assert.equal(calcRow?.value, '$4,000 – $7,700');
  }

  const spValid = validateAndBuildBrief({
    selectedService: 'web-applications',
    budget: '$10,000 – $20,000',
    timeline: '1–2 months',
    name: 'Jordan Lee',
    email: 'jordan@example.com',
    company: 'Northstar Ops',
    summary: 'Need a bespoke operations dashboard with invoice reconciliation.',
  });
  assert.equal(spValid.ok, true);

  const botBlocked = validateAndBuildBrief({
    submissionType: 'calculator-review',
    projectTypeIds: ['websites'],
    scopeLevelId: 'focused-v1',
    capabilityIds: [],
    timelineId: 'standard',
    supportId: 'launch-handoff',
    name: 'Bot',
    email: 'bot@example.com',
    summary: 'Spam submission attempt from automated script.',
    website: 'https://spam.example.com',
  });
  assert.equal(botBlocked.ok, false);
});
