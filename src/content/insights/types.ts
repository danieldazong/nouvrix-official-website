import type { PageRoute } from '../../data/nouvrixData';

/**
 * Content model for Insights articles.
 *
 * Everything here is plain JSON-serialisable data (no JSX, no functions), so the same shape can
 * later be stored in a database column and edited from the admin dashboard.
 */

export type CategoryId =
  | 'product-strategy'
  | 'custom-software'
  | 'automation'
  | 'ai-engineering'
  | 'security-reliability'
  | 'company';

export interface Category {
  id: CategoryId;
  label: string;
  /** One-line description, used on the category filter and for accessibility. */
  summary: string;
}

/**
 * Inline text. Plain strings stay plain; objects add emphasis, an internal link (`route`) or an external
 * link (`href`, https only). Every external `href` must also appear in the article's `sources`.
 */
export type Span = string | { text: string; strong?: true; route?: PageRoute; href?: string };

export type Block =
  | { type: 'paragraph'; text: Span[] }
  /** `kicker` is an optional small label (for example a step number) shown above the heading. */
  | { type: 'heading'; level: 2 | 3; id: string; text: string; kicker?: string }
  /** `variant: 'check'` draws a checklist instead of bullets. */
  | { type: 'list'; ordered?: boolean; variant?: 'check'; items: Span[][] }
  /** A small comparison table. The first column acts as the row header. */
  | { type: 'table'; caption: string; headers: string[]; rows: string[][] }
  | { type: 'callout'; title?: string; text: Span[] }
  | { type: 'quote'; text: string };

/** Decorative CSS cover. `glyph` selects a small line icon; there is no image file to host. */
export interface CoverDesign {
  tone: 'dark' | 'light';
  glyph: CoverGlyph;
}

export type CoverGlyph =
  | 'compass'
  | 'layers'
  | 'workflow'
  | 'bot'
  | 'scissors'
  | 'wrench'
  | 'search'
  | 'globe'
  | 'shield'
  | 'hammer';

export interface Author {
  name: string;
}

/** A source the article relies on for an externally verifiable claim. */
export interface Source {
  title: string;
  publisher: string;
  /** https URL of the primary document. */
  url: string;
}

export interface Article {
  /** Unique, lowercase, hyphenated. Becomes `/insights/:slug`. */
  slug: string;
  /**
   * `draft` articles live in `drafts/` and are only built into protected Vercel Previews and local
   * development. `published` articles live in `published/`. A test keeps the folder and this field in step.
   */
  status: 'draft' | 'published';
  title: string;
  /** Meta description (aim for 120-160 characters). */
  description: string;
  /** Short introduction shown under the title and on cards. */
  excerpt: string;
  category: CategoryId;
  author: Author;
  /** ISO date (YYYY-MM-DD). Set only when the article is approved for publication; never on drafts. */
  publishedAt?: string;
  updatedAt?: string;
  cover: CoverDesign;
  body: Block[];
  /** Primary documentation behind externally verifiable claims, listed at the end of the article. */
  sources?: Source[];
  /** Slugs of hand-picked related articles; the page tops up from the same category if needed. */
  related?: string[];
  featured?: boolean;
}
