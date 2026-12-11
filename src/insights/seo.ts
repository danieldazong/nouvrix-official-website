import { SITE_URL, insightPath } from '../routes';
import { getCategory } from '../content/insights/categories';
import type { Article } from '../content/insights/types';

/** Logo already used as the site's favicon; used as the Article publisher logo. */
export const PUBLISHER_LOGO_URL = 'https://tki5i6kepovjdtqi.public.blob.vercel-storage.com/nouvrix-circular-logo.png';

export { INSIGHTS_DESCRIPTION } from './descriptions';

export function articleUrl(article: Pick<Article, 'slug'>): string {
  return `${SITE_URL}${insightPath(article.slug)}`;
}

/**
 * Article structured data, built only from the article's own data. Returns null for drafts (they have no
 * publication date and must not be described to search engines) and omits `image` because the cover is
 * a CSS design rather than an image file.
 */
export function articleJsonLd(article: Article): Record<string, unknown> | null {
  if (article.status !== 'published' || !article.publishedAt) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.description,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt ?? article.publishedAt,
    inLanguage: 'en',
    articleSection: getCategory(article.category).label,
    author: { '@type': 'Organization', name: article.author.name, url: `${SITE_URL}/` },
    publisher: {
      '@type': 'Organization',
      name: 'Nouvrix',
      url: `${SITE_URL}/`,
      logo: { '@type': 'ImageObject', url: PUBLISHER_LOGO_URL },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': articleUrl(article) },
  };
}

/** JSON for a `<script type="application/ld+json">` element. `<` is escaped so content can never close the tag. */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
