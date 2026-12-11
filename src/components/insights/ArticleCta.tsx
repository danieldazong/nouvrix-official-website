import { ArrowRight } from 'lucide-react';
import type { PageRoute } from '../../data/nouvrixData';
import { RouteLink } from '../RouteLink';

/** Deliberately quiet: a single bordered note, not a full-width banner. */
export function ArticleCta({ onNavigate }: { onNavigate: (route: PageRoute) => void }) {
  return (
    <aside
      aria-label="Start a project"
      className="flex flex-col gap-5 rounded-2xl border border-outline bg-surface-container-low p-6 md:flex-row md:items-center md:justify-between md:p-8"
    >
      <div className="max-w-md">
        <p className="font-headline text-[20px] font-bold leading-[1.25] text-on-surface">Weighing up an idea?</p>
        <p className="mt-1.5 font-body text-[15px] leading-[1.6] text-on-surface-variant">
          Tell us what you are trying to build or improve, and we will help you work out a sensible starting point.
        </p>
      </div>
      <RouteLink
        route="start-project"
        onNavigate={onNavigate}
        className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2.5 self-start rounded-full bg-primary px-7 font-label text-[15px] font-semibold text-on-primary transition-colors hover:bg-dark-section md:self-auto"
      >
        Start a Project
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </RouteLink>
    </aside>
  );
}
