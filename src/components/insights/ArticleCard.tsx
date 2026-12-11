import type { PageRoute } from '../../data/nouvrixData';
import type { Article } from '../../content/insights/types';
import { RouteLink } from '../RouteLink';
import { ArticleCover } from './ArticleCover';
import { ArticleMeta } from './ArticleMeta';

interface ArticleCardProps {
  article: Article;
  onNavigate: (route: PageRoute) => void;
}

/** Grid card. The title is the single link; its hit area covers the whole card. */
export function ArticleCard({ article, onNavigate }: ArticleCardProps) {
  return (
    <article
      data-article-card={article.slug}
      className="group relative flex h-full flex-col gap-5 rounded-3xl border border-outline bg-surface p-3 sm:p-4 transition-colors hover:border-outline-strong has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-primary"
    >
      <ArticleCover article={article} className="aspect-[16/10]" />
      <div className="flex flex-1 flex-col gap-3 px-2 pb-2 sm:px-3 sm:pb-3">
        <ArticleMeta article={article} />
        <h3 className="font-headline text-[20px] sm:text-[22px] font-bold leading-[1.25] tracking-[-0.01em] text-on-surface text-balance">
          <RouteLink
            route={`insight:${article.slug}`}
            onNavigate={onNavigate}
            className="outline-none after:absolute after:inset-0 after:content-['']"
          >
            {article.title}
          </RouteLink>
        </h3>
        <p className="font-body text-[15px] leading-[1.6] text-on-surface-variant">{article.excerpt}</p>
      </div>
    </article>
  );
}
