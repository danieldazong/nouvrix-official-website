import type { PageRoute } from '../../data/nouvrixData';
import type { Article } from '../../content/insights/types';
import { ArticleCard } from './ArticleCard';

export function RelatedArticles({ articles, onNavigate }: { articles: Article[]; onNavigate: (route: PageRoute) => void }) {
  if (articles.length === 0) return null;
  return (
    <section aria-labelledby="related-articles-heading" className="bg-surface-container-low border-t border-outline py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-6 md:px-8">
        <h2
          id="related-articles-heading"
          className="mb-8 font-headline text-[28px] md:text-[34px] font-bold tracking-[-0.02em] text-on-surface"
        >
          Keep reading
        </h2>
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => (
            <li key={a.slug}>
              <ArticleCard article={a} onNavigate={onNavigate} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
