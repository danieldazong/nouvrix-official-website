import { NOUVRIX_PRICING_CONFIG, type ProjectTypeId, type ScopeLevelId } from './pricingConfig.ts';
import { calculateProjectEstimate } from './pricingEngine.ts';

export interface ServiceScopeEstimate {
  scopeLevelId: ScopeLevelId;
  scopeTitle: string;
  /** e.g. "$1,200 – $2,500", or "Custom estimate" when the engine requires a requirements review. */
  priceDisplay: string;
  /** e.g. "1–2 weeks", or null when the timeline can only be confirmed after discovery. */
  weeksDisplay: string | null;
  isCustom: boolean;
}

/**
 * Preliminary estimate per scope level for a single service, produced by the same engine the
 * Pricing page calculator uses (no add-on capabilities, standard timeline, no recurring support).
 * Returns null when the slug does not map to exactly one calculator project type.
 */
export function getServiceScopeEstimates(serviceSlug: string): ServiceScopeEstimate[] | null {
  const matches = NOUVRIX_PRICING_CONFIG.projectTypes.filter((p) => p.serviceSlug === serviceSlug);
  if (matches.length !== 1) return null;
  const projectId: ProjectTypeId = matches[0].id;

  return NOUVRIX_PRICING_CONFIG.scopeLevels.map((scope) => {
    const result = calculateProjectEstimate({
      projectTypeIds: [projectId],
      scopeLevelId: scope.id,
      capabilityIds: [],
      timelineId: 'standard',
      supportId: 'launch-handoff',
    });
    const isCustom = result.mode !== 'numeric';
    return {
      scopeLevelId: scope.id,
      scopeTitle: scope.title,
      priceDisplay: isCustom ? 'Custom estimate' : result.displayEstimate,
      weeksDisplay:
        isCustom || result.timelineMinWeeks === null || result.timelineMaxWeeks === null
          ? null
          : `${result.timelineMinWeeks}–${result.timelineMaxWeeks} weeks`,
      isCustom,
    };
  });
}
