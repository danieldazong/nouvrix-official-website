import { useLocation } from 'react-router';
import type { PageRoute } from '../data/nouvrixData';
import { ARTICLES, articlesInCategory } from '../content/insights/catalog';
import { getCategory, isCategoryId } from '../content/insights/categories';
import type { Article } from '../content/insights/types';
import { ArticleCard } from '../components/insights/ArticleCard';
import { CategoryFilter } from '../components/insights/CategoryFilter';
import { DraftNotice } from '../components/insights/DraftNotice';
import { FeaturedArticle } from '../components/insights/FeaturedArticle';
import { useHydrated } from '../insights/useHydrated';

interface InsightsListingPageProps {
  onNavigate: (route: PageRoute, preselectServiceSlug?: string) => void;
  /** Defaults to the build's catalog; tests and previews can pass their own. */
  articles?: Article[];
}

export function InsightsListingPage({ onNavigate, articles = ARTICLES }: InsightsListingPageProps) {
  const location = useLocation();
  const hydrated = useHydrated();
  // The prerendered page is the unfiltered list, so the filter is applied only once the browser URL is known.
  const param = hydrated ? new URLSearchParams(location.search).get('category') : null;
  const active = isCategoryId(param) ? param : null;

  const visible = articlesInCategory(active, articles);
  const featured = active ? undefined : articles.find((a) => a.featured) ?? articles[0];
  const rest = featured ? visible.filter((a) => a.slug !== featured.slug) : visible;
  const hasDrafts = articles.some((a) => a.status === 'draft');

  return (
    <div>
      <section className="bg-surface pt-16 md:pt-24 pb-10 md:pb-14">
        <div className="mx-auto max-w-5xl px-6 md:px-8 flex flex-col items-center gap-5 text-center">
          <span className="font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-on-accent-container">
            Insights
          </span>
          <h1 className="font-display text-[40px] sm:text-[54px] md:text-[66px] lg:text-[72px] font-bold leading-[1.06] tracking-[-0.03em] text-on-surface text-balance">
            Ideas worth <span className="text-success">building</span> on.
          </h1>
          <p className="max-w-2xl font-body text-[18px] md:text-[20px] leading-[1.55] text-on-surface-variant">
            Practical writing on software, AI, automation and building useful products, for the people deciding what to build next.
          </p>
        </div>
      </section>

      <section className="bg-surface pb-20 md:pb-28">
        <div className="mx-auto max-w-6xl px-6 md:px-8 flex flex-col gap-10">
          {hasDrafts && (
            <DraftNotice>
              This build includes unpublished draft articles. They exist only on protected previews and are not part of the public website.
            </DraftNotice>
          )}

          {featured && <FeaturedArticle article={featured} onNavigate={onNavigate} />}

          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-4">
              <h2 className="font-headline text-[24px] md:text-[28px] font-bold tracking-[-0.02em] text-on-surface">
                {active ? getCategory(active).label : 'All articles'}
              </h2>
              <CategoryFilter active={active} />
              <p role="status" aria-live="polite" className="sr-only">
                {`Showing ${visible.length} ${visible.length === 1 ? 'article' : 'articles'}${active ? ` in ${getCategory(active).label}` : ''}.`}
              </p>
            </div>

            {rest.length > 0 ? (
              <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {rest.map((a) => (
                  <li key={a.slug}>
                    <ArticleCard article={a} onNavigate={onNavigate} />
                  </li>
                ))}
              </ul>
            ) : (
              <p
                data-insights-empty
                className="rounded-2xl border border-dashed border-outline-strong px-6 py-10 text-center font-body text-[16px] text-on-surface-variant"
              >
                {visible.length === 0
                  ? 'Nothing in this category yet. More articles are on the way.'
                  : 'More articles are on the way.'}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
