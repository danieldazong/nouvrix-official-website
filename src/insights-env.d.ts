/** Injected by Vite (see vite.config.ts): true only in local development and protected Preview builds. */
declare const __INSIGHTS_DRAFTS__: boolean;

declare module '@insights-drafts' {
  import type { Article } from './content/insights/types';
  export const DRAFT_ARTICLES: Article[];
}
