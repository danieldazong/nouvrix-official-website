import {
  Bot, Compass, Globe, Hammer, Layers, Scissors, Search, ShieldCheck, Workflow, Wrench,
  type LucideIcon,
} from 'lucide-react';
import { EngineeringBackdrop } from '../EngineeringBackdrop';
import { getCategory } from '../../content/insights/categories';
import type { Article, CoverGlyph } from '../../content/insights/types';

const GLYPHS: Record<CoverGlyph, LucideIcon> = {
  compass: Compass,
  layers: Layers,
  workflow: Workflow,
  bot: Bot,
  scissors: Scissors,
  wrench: Wrench,
  search: Search,
  globe: Globe,
  shield: ShieldCheck,
  hammer: Hammer,
};

interface ArticleCoverProps {
  article: Pick<Article, 'cover' | 'category'>;
  className?: string;
}

/**
 * Editorial cover drawn entirely in CSS (grid backdrop, soft mint glow, one line icon).
 * It is decorative: the title and category are always present as real text next to it.
 */
export function ArticleCover({ article, className = '' }: ArticleCoverProps) {
  const { tone, glyph } = article.cover;
  const Glyph = GLYPHS[glyph];
  const dark = tone === 'dark';
  return (
    <div
      aria-hidden="true"
      data-article-cover={tone}
      className={`relative isolate overflow-hidden rounded-2xl ${
        dark ? 'bg-dark-section border border-dark-border' : 'bg-surface-container-low border border-outline'
      } ${className}`}
    >
      <EngineeringBackdrop tone={tone} glow={dark ? 'top' : 'right'} />
      <Glyph
        className={`absolute right-[8%] top-1/2 -translate-y-1/2 h-[46%] w-auto aspect-square ${
          dark ? 'text-accent' : 'text-success'
        } opacity-90`}
        strokeWidth={1}
      />
      <span
        className={`absolute left-4 bottom-3.5 sm:left-5 sm:bottom-4 font-mono text-[11px] font-medium uppercase tracking-[0.14em] ${
          dark ? 'text-dark-section-muted' : 'text-on-surface-variant'
        }`}
      >
        {getCategory(article.category).label}
      </span>
    </div>
  );
}
