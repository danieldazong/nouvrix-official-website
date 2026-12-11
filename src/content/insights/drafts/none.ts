import type { Article } from '../types';

/**
 * Production stand-in for `./index.ts`. Production builds alias `@insights-drafts` to this file
 * (see vite.config.ts), so draft article modules are never part of the Production module graph,
 * HTML, JavaScript or sitemap.
 */
export const DRAFT_ARTICLES: Article[] = [];
