import type { Article } from '../types';

/**
 * Approved, publicly visible articles. This list is intentionally empty until the first article is
 * approved. To publish: move the file from `../drafts/`, set `status: 'published'` and the real
 * `publishedAt` date, and list it here.
 */
export const PUBLISHED_ARTICLES: Article[] = [];
