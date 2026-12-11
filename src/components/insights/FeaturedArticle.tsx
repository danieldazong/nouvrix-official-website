import { ArrowRight } from 'lucide-react';
import type { PageRoute } from '../../data/nouvrixData';
import type { Article } from '../../content/insights/types';
import { EngineeringBackdrop } from '../EngineeringBackdrop';
import { RouteLink } from '../RouteLink';
import { ArticleCover } from './ArticleCover';
import { ArticleMeta } from './ArticleMeta';

interface FeaturedArticleProps {
  article: Article;
  onNavigate: (route: PageRoute) => void;
}

/** The one charcoal feature block on the listing page. */
export function FeaturedArticle({ article, onNavigate }: FeaturedArticleProps) {
  return (
    <article
      data-featured-article={article.slug}
      className="group relative isolate overflow-hidden rounded-3xl bg-dark-section text-on-dark-section border border-dark-border p-5 sm:p-8 md:p-10 grid gap-8 md:grid-cols-2 md:items-center has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-primary"
    >
      <EngineeringBackdrop tone="dark" glow="top" />
      <div className="flex flex-col gap-4 md:order-1">
        <span className="font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-dark-section-muted">
          Featured
        </span>
        <ArticleMeta article={article} tone="dark" />
        <h2 className="font-headline text-[28px] sm:text-[34px] md:text-[38px] font-bold leading-[1.12] tracking-[-0.02em] text-on-dark-section text-balance">
          <RouteLink
            route={`insight:${article.slug}`}
            onNavigate={onNavigate}
            className="outline-none after:absolute after:inset-0 after:content-['']"
          >
            {article.title}
          </RouteLink>
        </h2>
        <p className="font-body text-[16px] md:text-[17px] leading-[1.65] text-dark-section-muted">{article.excerpt}</p>
        <span className="inline-flex items-center gap-2 pt-1 font-label text-[15px] font-semibold text-accent" aria-hidden="true">
          Read the article
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
      <ArticleCover article={article} className="aspect-[16/10] md:order-2" />
    </article>
  );
}
