import { ArrowRight } from 'lucide-react';
import type { PageRoute } from '../data/nouvrixData';

interface BottomCtaProps {
  title?: string;
  subtitle?: string;
  onNavigate: (route: PageRoute, preselectServiceSlug?: string) => void;
  serviceSlug?: string;
}

export function BottomCta({
  title = 'Not sure which service fits best?',
  subtitle = "Tell us what you're trying to build or improve and we'll help scope the right starting point.",
  onNavigate,
  serviceSlug,
}: BottomCtaProps) {
  return (
    <section className="bg-surface pb-24">
      <div className="max-w-5xl mx-auto px-6 md:px-8">
        <div className="bg-dark-section text-on-dark-section rounded-3xl p-10 md:p-14 border border-dark-border text-center flex flex-col items-center gap-5">
          <h2 className="font-headline text-[32px] md:text-[44px] leading-[1.12] tracking-[-0.9px] font-bold text-on-dark-section text-balance">
            {title}
          </h2>
          <p className="font-body text-[17px] md:text-[18px] leading-[1.6] text-dark-section-muted max-w-2xl">
            {subtitle}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('start-project', serviceSlug)}
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-accent text-on-accent hover:bg-accent-container font-label text-[15px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Start Your Project</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('pricing')}
              className="inline-flex items-center justify-center px-8 py-4 rounded-full border border-dark-border text-on-dark-section hover:border-accent font-label text-[15px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              View Pricing
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
