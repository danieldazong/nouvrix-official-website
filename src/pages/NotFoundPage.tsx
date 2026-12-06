import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <section className="bg-surface py-24 md:py-32">
      <div className="max-w-3xl mx-auto px-6 md:px-8 text-center flex flex-col items-center gap-5">
        <span className="font-mono text-[12px] font-semibold text-on-surface-variant uppercase tracking-[0.16em]">
          404
        </span>
        <h1 className="font-display text-[40px] sm:text-[54px] leading-[1.06] tracking-[-1.4px] font-bold text-on-surface text-balance">
          We couldn&apos;t find that page.
        </h1>
        <p className="font-body text-[18px] leading-[1.55] text-on-surface-variant max-w-xl">
          The link may be outdated or mistyped. Head back to the homepage or explore what we build.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-3">
          <Link
            to="/"
            className="inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-primary text-on-primary hover:bg-dark-section font-label text-[14px] font-semibold transition-colors"
          >
            Back to Home
          </Link>
          <Link
            to="/services"
            className="inline-flex items-center justify-center px-8 py-3.5 rounded-full border border-outline text-on-surface hover:border-primary font-label text-[14px] font-medium transition-colors"
          >
            View Services
          </Link>
        </div>
      </div>
    </section>
  );
}
