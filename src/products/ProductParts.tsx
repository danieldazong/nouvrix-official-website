import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

export interface Faq {
  question: string;
  answer: ReactNode;
}

/** Native disclosure widgets, so the answers work with a keyboard and without scripting. */
export function FaqList({ items }: { items: readonly Faq[] }) {
  return (
    <div className="border-t border-(--p-line)">
      {items.map((item) => (
        <details key={item.question} className="group border-b border-(--p-line)">
          <summary className="flex items-center justify-between gap-6 py-5 cursor-pointer list-none [&::-webkit-details-marker]:hidden text-[17px] md:text-[18px] font-semibold text-(--p-brand)">
            {item.question}
            <ChevronDown
              className="w-5 h-5 shrink-0 text-(--p-accent-text) transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <div className="product-prose pb-6 pr-8 max-w-[65ch]">{item.answer}</div>
        </details>
      ))}
    </div>
  );
}

export interface DocSection {
  id: string;
  title: string;
  body: ReactNode;
}

/** Long-form page (policy, help) with a linked table of contents. */
export function ProductDocument({
  title,
  meta,
  intro,
  sections,
}: {
  title: string;
  meta?: string;
  intro: ReactNode;
  sections: readonly DocSection[];
}) {
  const contents = (
    <ol className="flex flex-col">
      {sections.map((s) => (
        <li key={s.id}>
          <a
            href={`#${s.id}`}
            className="block py-2 text-[15px] leading-[1.4] text-(--p-muted) hover:text-(--p-brand) underline-offset-4 hover:underline"
          >
            {s.title}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <div className="max-w-6xl mx-auto px-5 md:px-8 pt-10 md:pt-16 pb-20 md:pb-28">
      <div className="max-w-[68ch]">
        <h1 className="product-heading text-[38px] md:text-[54px] leading-[1.12] text-(--p-brand)">{title}</h1>
        {meta ? <p className="mt-4 text-[15px] text-(--p-muted)">{meta}</p> : null}
        <div className="product-prose mt-6 text-[18px]">{intro}</div>
      </div>

      <div className="mt-10 md:mt-14 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16">
        <nav aria-label="On this page">
          <details className="lg:hidden rounded-[20px] bg-(--p-surface) border border-(--p-line) px-5">
            <summary className="py-4 font-semibold text-(--p-brand) cursor-pointer">On this page</summary>
            <div className="pb-4">{contents}</div>
          </details>
          <div className="hidden lg:block sticky top-8 max-h-[calc(100vh-4rem)] overflow-y-auto">{contents}</div>
        </nav>

        <div className="mt-10 lg:mt-0 flex flex-col gap-12 max-w-[68ch]">
          {sections.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="scroll-mt-8">
              <h2
                id={`${s.id}-title`}
                className="product-heading text-[26px] md:text-[30px] leading-[1.25] text-(--p-brand) mb-4"
              >
                {s.title}
              </h2>
              <div className="product-prose">{s.body}</div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
