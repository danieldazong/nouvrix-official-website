import type { PageRoute } from '../../data/nouvrixData';
import type { Block, Span } from '../../content/insights/types';
import { RouteLink } from '../RouteLink';

interface ArticleBodyProps {
  blocks: Block[];
  onNavigate: (route: PageRoute) => void;
}

const LINK_CLASS =
  'font-medium underline decoration-accent decoration-2 underline-offset-4 hover:text-success transition-colors';

function Spans({ spans, onNavigate }: { spans: Span[]; onNavigate: (route: PageRoute) => void }) {
  return (
    <>
      {spans.map((span, i) => {
        if (typeof span === 'string') return span;
        if (span.route) {
          return (
            <RouteLink key={i} route={span.route} onNavigate={onNavigate} className={LINK_CLASS}>
              {span.text}
            </RouteLink>
          );
        }
        return span.strong ? (
          <strong key={i} className="font-semibold">
            {span.text}
          </strong>
        ) : (
          span.text
        );
      })}
    </>
  );
}

/** Renders the structured article body. Nothing here injects raw HTML. */
export function ArticleBody({ blocks, onNavigate }: ArticleBodyProps) {
  return (
    <div className="font-body text-[17px] md:text-[18px] leading-[1.75] text-on-surface [&>*+*]:mt-6">
      {blocks.map((block, i) => {
        switch (block.type) {
          case 'paragraph':
            return (
              <p key={i}>
                <Spans spans={block.text} onNavigate={onNavigate} />
              </p>
            );
          case 'heading': {
            const Tag = block.level === 2 ? 'h2' : 'h3';
            return (
              <div key={i} className={block.level === 2 ? '!mt-14 md:!mt-16' : '!mt-10'}>
                {block.kicker && (
                  <span
                    aria-hidden="true"
                    className="mb-2 flex items-center gap-3 font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-on-accent-container"
                  >
                    <span>{block.kicker}</span>
                    <span className="h-px w-10 bg-accent" />
                  </span>
                )}
                <Tag
                  id={block.id}
                  className={`scroll-mt-24 font-headline font-bold tracking-[-0.02em] text-on-surface text-balance ${
                    block.level === 2 ? 'text-[25px] md:text-[31px] leading-[1.2]' : 'text-[21px] md:text-[24px] leading-[1.25]'
                  }`}
                >
                  {block.text}
                </Tag>
              </div>
            );
          }
          case 'list': {
            const Tag = block.ordered ? 'ol' : 'ul';
            return (
              <Tag
                key={i}
                className={`space-y-2.5 pl-6 marker:text-success ${block.ordered ? 'list-decimal' : 'list-disc'}`}
              >
                {block.items.map((item, j) => (
                  <li key={j} className="pl-1">
                    <Spans spans={item} onNavigate={onNavigate} />
                  </li>
                ))}
              </Tag>
            );
          }
          case 'callout':
            return (
              <aside
                key={i}
                className="rounded-2xl border border-accent bg-accent-container p-5 md:p-6 text-on-accent-container text-[16px] md:text-[17px] leading-[1.65]"
              >
                {block.title && <p className="mb-1.5 font-label text-[15px] font-bold">{block.title}</p>}
                <p>
                  <Spans spans={block.text} onNavigate={onNavigate} />
                </p>
              </aside>
            );
          case 'quote':
            return (
              <blockquote key={i} className="border-l-4 border-accent pl-5 text-[20px] md:text-[22px] leading-[1.5] font-medium">
                {block.text}
              </blockquote>
            );
        }
      })}
    </div>
  );
}
