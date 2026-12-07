/**
 * Anticipated-budget choices for the Start a Project form.
 *
 * Shared by the form (client) and the API validator (server) so the two cannot drift apart.
 * A budget here is what the customer says they can invest. It is NOT a price or an estimate:
 * project estimates come exclusively from the pricing engine (see serviceEstimates.ts).
 */
export const START_PROJECT_BUDGET_OPTIONS = [
  'Under $1,000',
  '$1,000 – $1,999',
  '$2,000 – $4,999',
  '$5,000 – $9,999',
  '$10,000 – $19,999',
  '$20,000 – $39,999',
  '$40,000+',
  'Ongoing Retainer',
  'Not sure yet',
] as const;

/** Values sent by earlier versions of the form. The server still accepts them; the form no longer offers them. */
export const LEGACY_START_PROJECT_BUDGETS = [
  'Under $10,000',
  '$10,000 – $20,000',
  '$20,000 – $40,000',
] as const;

export const DEFAULT_START_PROJECT_BUDGET = 'Not sure yet';

export const ACCEPTED_START_PROJECT_BUDGETS: ReadonlySet<string> = new Set<string>([
  ...START_PROJECT_BUDGET_OPTIONS,
  ...LEGACY_START_PROJECT_BUDGETS,
]);
