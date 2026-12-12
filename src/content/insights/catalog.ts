import { DRAFT_ARTICLES } from '@insights-drafts';
import { PUBLISHED_ARTICLES } from './published';
import type { Article, Block, CategoryId, Span } from './types';

/**
 * Whether drafts are part of this build. In the browser bundle Vite replaces `__INSIGHTS_DRAFTS__`;
 * under Node (tests, the prerender script) the `INSIGHTS_INCLUDE_DRAFTS` environment variable decides.
 * In a Production bundle the draft modules are not even imported (see `@insights-drafts` alias).
 */
export const INCLUDE_DRAFTS: boolean =
  typeof __INSIGHTS_DRAFTS__ !== 'undefined'
    ? __INSIGHTS_DRAFTS__
    : typeof process !== 'undefined' && process.env.INSIGHTS_INCLUDE_DRAFTS === '1';

/** Pure: which articles exist for a given build. Published ones first (newest first), then drafts. */
export function buildCatalog(published: Article[], drafts: Article[], includeDrafts: boolean): Article[] {
  const live = published
    .filter((a) => a.status === 'published')
    .sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''));
  const pending = includeDrafts ? drafts.filter((a) => a.status === 'draft') : [];
  return [...live, ...pending];
}

export const ARTICLES: Article[] = buildCatalog(PUBLISHED_ARTICLES, DRAFT_ARTICLES, INCLUDE_DRAFTS);

/** The Insights experience is switched on only when there is something to show. */
export const INSIGHTS_PLATFORM_ENABLED = ARTICLES.length > 0;

export function getArticle(slug: string, articles: Article[] = ARTICLES): Article | undefined {
  return articles.find((a) => a.slug === slug);
}

export function isInsightSlug(slug: string | null | undefined): slug is string {
  return !!slug && ARTICLES.some((a) => a.slug === slug);
}

export function publishedOnly(articles: Article[] = ARTICLES): Article[] {
  return articles.filter((a) => a.status === 'published');
}

export function spanText(spans: Span[]): string {
  return spans.map((s) => (typeof s === 'string' ? s : s.text)).join('');
}

export function blockText(block: Block): string {
  switch (block.type) {
    case 'paragraph':
    case 'callout':
      return (block.type === 'callout' && block.title ? block.title + ' ' : '') + spanText(block.text);
    case 'heading':
      return block.text;
    case 'list':
      return block.items.map(spanText).join(' ');
    case 'quote':
      return block.text;
    case 'table':
      return [block.caption, ...block.headers, ...block.rows.flat()].join(' ');
  }
}

export function articleWordCount(article: Article): number {
  return article.body
    .map(blockText)
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
}

/** Reading time at 200 words per minute, never less than one minute. */
export function readingMinutes(article: Article): number {
  return Math.max(1, Math.ceil(articleWordCount(article) / 200));
}

export function readingTimeLabel(article: Article): string {
  return `${readingMinutes(article)} min read`;
}

/** Hand-picked related articles first, then the same category, then anything else. Never includes itself. */
export function getRelated(article: Article, articles: Article[] = ARTICLES, limit = 3): Article[] {
  const others = articles.filter((a) => a.slug !== article.slug);
  const picked = (article.related ?? [])
    .map((slug) => others.find((a) => a.slug === slug))
    .filter((a): a is Article => !!a);
  const rest = others.filter((a) => !picked.includes(a));
  const sameCategory = rest.filter((a) => a.category === article.category);
  const different = rest.filter((a) => a.category !== article.category);
  return [...picked, ...sameCategory, ...different].slice(0, limit);
}

export function articlesInCategory(category: CategoryId | null, articles: Article[] = ARTICLES): Article[] {
  return category ? articles.filter((a) => a.category === category) : articles;
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}
