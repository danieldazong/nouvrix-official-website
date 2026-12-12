import { ArrowLeft } from 'lucide-react';
import type { PageRoute } from '../data/nouvrixData';
import { ARTICLES, getRelated } from '../content/insights/catalog';
import type { Article } from '../content/insights/types';
import { ArticleBody } from '../components/insights/ArticleBody';
import { ArticleCover } from '../components/insights/ArticleCover';
import { ArticleCta } from '../components/insights/ArticleCta';
import { ArticleMeta } from '../components/insights/ArticleMeta';
import { ArticleSources } from '../components/insights/ArticleSources';
import { DraftNotice } from '../components/insights/DraftNotice';
import { RelatedArticles } from '../components/insights/RelatedArticles';
import { RouteLink } from '../components/RouteLink';

interface InsightArticlePageProps {
  article: Article;
  onNavigate: (route: PageRoute, preselectServiceSlug?: string) => void;
  /** Where related articles are drawn from; defaults to the build's catalog. */
  articles?: Article[];
}

export function InsightArticlePage({ article, onNavigate, articles = ARTICLES }: InsightArticlePageProps) {
  const related = getRelated(article, articles);
  return (
    <div>
      <article data-insight-article={article.slug}>
        <header className="bg-surface pt-10 md:pt-16 pb-10 md:pb-12">
          <div className="mx-auto max-w-3xl px-6 md:px-8 flex flex-col gap-6">
            <nav aria-label="Breadcrumb" className="font-body text-[14px] text-on-surface-variant">
              <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <li>
                  <RouteLink
                    route="insights"
                    onNavigate={onNavigate}
                    className="inline-flex items-center gap-1.5 font-medium text-on-surface hover:text-success transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    All insights
                  </RouteLink>
                </li>
              </ol>
            </nav>

            {article.status === 'draft' && (
              <DraftNotice>
                This article has not been approved for publication. It appears only on protected previews and is not part of the public website.
              </DraftNotice>
            )}

            <ArticleMeta article={article} linkCategory />

            <h1 className="font-display text-[34px] sm:text-[44px] md:text-[54px] font-bold leading-[1.08] tracking-[-0.03em] text-on-surface text-balance">
              {article.title}
            </h1>
            <p className="font-body text-[19px] md:text-[21px] leading-[1.6] text-on-surface-variant">{article.excerpt}</p>
            <p className="font-body text-[14px] text-on-surface-variant">
              By <span className="font-semibold text-on-surface">{article.author.name}</span>
            </p>
          </div>
        </header>

        <div className="bg-surface pb-12 md:pb-16">
          <div className="mx-auto max-w-5xl px-6 md:px-8">
            <ArticleCover article={article} className="aspect-[16/9] md:aspect-[21/9]" />
          </div>
        </div>

        <div className="bg-surface pb-16 md:pb-20">
          <div className="mx-auto max-w-3xl px-6 md:px-8 flex flex-col gap-14">
            <ArticleBody blocks={article.body} onNavigate={onNavigate} />
            {article.sources && article.sources.length > 0 && <ArticleSources sources={article.sources} />}
            <ArticleCta onNavigate={onNavigate} />
          </div>
        </div>
      </article>

      <RelatedArticles articles={related} onNavigate={onNavigate} />
    </div>
  );
}
