/**
 * Single rule for whether draft Insights articles are built.
 * Shared by vite.config.ts (client bundle) and scripts/prerender.tsx (static HTML) so the two can never disagree.
 *
 * Drafts are included only in local development, Vercel Preview builds, or when explicitly forced.
 * Anything else, including Vercel Production and a plain local `npm run build`, excludes them.
 */
export function resolveIncludeDrafts(
  env: Record<string, string | undefined>,
  command: 'serve' | 'build' = 'build',
): boolean {
  if (env.INSIGHTS_INCLUDE_DRAFTS === '1') return true;
  if (env.INSIGHTS_INCLUDE_DRAFTS === '0') return false;
  if (command === 'serve') return true;
  return env.VERCEL_ENV === 'preview';
}
