import type { Source } from '../../content/insights/types';

/** Primary documentation behind the article's externally verifiable claims. */
export function ArticleSources({ sources }: { sources: Source[] }) {
  if (sources.length === 0) return null;
  return (
    <section aria-labelledby="article-sources-heading" data-article-sources className="border-t border-outline pt-8">
      <h2 id="article-sources-heading" className="font-headline text-[20px] font-bold text-on-surface">
        Sources and further reading
      </h2>
      <ul className="mt-4 space-y-3 font-body text-[15px] leading-[1.6] text-on-surface-variant">
        {sources.map((s) => (
          <li key={s.url}>
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-on-surface underline decoration-accent decoration-2 underline-offset-4 hover:text-success transition-colors"
            >
              {s.title}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <span>, {s.publisher}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
