import { Link } from 'react-router';
import { getCategory } from '../../content/insights/categories';
import { formatDate, readingTimeLabel } from '../../content/insights/catalog';
import type { Article } from '../../content/insights/types';

interface ArticleMetaProps {
  article: Article;
  /** Make the category a link to the filtered listing. */
  linkCategory?: boolean;
  tone?: 'light' | 'dark';
  className?: string;
}

export function ArticleMeta({ article, linkCategory = false, tone = 'light', className = '' }: ArticleMetaProps) {
  const category = getCategory(article.category);
  const dark = tone === 'dark';
  const categoryClass = `font-mono text-[12px] font-semibold uppercase tracking-[0.12em] ${
    dark ? 'text-accent' : 'text-on-accent-container'
  }`;
  return (
    <div
      className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 font-body text-[13px] ${
        dark ? 'text-dark-section-muted' : 'text-on-surface-variant'
      } ${className}`}
    >
      {linkCategory ? (
        <Link to={`/insights?category=${category.id}`} className={`${categoryClass} hover:underline underline-offset-4`}>
          {category.label}
        </Link>
      ) : (
        <span className={categoryClass}>{category.label}</span>
      )}
      <span aria-hidden="true">·</span>
      {article.publishedAt ? (
        <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
      ) : (
        <span>Unpublished draft</span>
      )}
      <span aria-hidden="true">·</span>
      <span>{readingTimeLabel(article)}</span>
    </div>
  );
}
