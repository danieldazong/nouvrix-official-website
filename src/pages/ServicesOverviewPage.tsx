import { ArrowRight, Check } from 'lucide-react';
import { SERVICES, type PageRoute } from '../data/nouvrixData';
import { ResilientImage } from '../components/ResilientImage';
import { BottomCta } from '../components/BottomCta';

interface ServicesOverviewPageProps {
  onNavigate: (route: PageRoute, preselectServiceSlug?: string) => void;
}

export function ServicesOverviewPage({ onNavigate }: ServicesOverviewPageProps) {
  return (
    <div>
      {/* Hero */}
      <section className="bg-surface pt-20 md:pt-24 pb-16 border-b border-outline">
        <div className="max-w-4xl mx-auto px-6 md:px-8 text-center flex flex-col items-center gap-4">
          <span className="font-label text-[11px] font-semibold text-on-accent-container uppercase tracking-[0.14em]">
            Services
          </span>
          <h1 className="font-display text-[36px] md:text-[64px] leading-[1.12] md:leading-[68px] tracking-[-0.75px] md:tracking-[-1.5px] font-semibold text-on-surface text-balance">
            Software Built Around <span className="text-success">Your Vision.</span>
          </h1>
          <p className="font-body text-[17px] md:text-[18px] leading-[28px] text-on-surface-variant max-w-2xl text-pretty">
            Whether you&apos;re launching something new or improving the way your business operates, we help you build software that works.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('start-project')}
              className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-primary text-on-primary hover:bg-dark-section font-label text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Start a Project</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('pricing')}
              className="inline-flex items-center gap-2 px-8 py-3 rounded-full border border-outline hover:border-primary font-label text-[13px] font-medium text-on-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>View Pricing Guide</span>
            </button>
          </div>
        </div>
      </section>

      {/* Six Service Categories */}
      <section className="bg-surface py-20 md:py-24">
        <div className="max-w-6xl mx-auto px-6 md:px-8 flex flex-col gap-12 md:gap-16">
          {SERVICES.map((service) => {
            const isDark = service.theme === 'dark';
            const isImageLeft = service.imagePosition === 'left';

            return (
              <article
                key={service.slug}
                className={`rounded-3xl p-6 sm:p-8 lg:p-10 border grid grid-cols-1 lg:grid-cols-12 gap-8 items-center ${
                  isDark
                    ? 'bg-dark-section text-on-dark-section border-dark-border'
                    : 'bg-surface-container-low text-on-surface border-outline'
                }`}
              >
                <div
                  className={`lg:col-span-6 flex flex-col gap-4 ${
                    isImageLeft ? 'lg:order-2' : ''
                  }`}
                >
                  <span
                    className={`font-mono text-[11px] font-medium uppercase tracking-[0.08em] ${
                      isDark ? 'text-accent' : 'text-on-surface-variant'
                    }`}
                  >
                    {service.kicker}
                  </span>
                  <h2
                    className={`font-headline text-[28px] md:text-[36px] leading-[1.16] tracking-[-0.75px] font-semibold ${
                      isDark ? 'text-on-dark-section' : 'text-on-surface'
                    }`}
                  >
                    {service.title}
                  </h2>
                  <p
                    className={`font-body text-[15px] leading-[24px] text-pretty ${
                      isDark ? 'text-dark-section-muted' : 'text-on-surface-variant'
                    }`}
                  >
                    {service.description}
                  </p>

                  <div className="flex flex-col gap-2 pt-1">
                    <span
                      className={`font-label text-[12px] font-semibold ${
                        isDark ? 'text-on-dark-section' : 'text-on-surface'
                      }`}
                    >
                      Typical use cases
                    </span>
                    <ul
                      className={`grid grid-cols-1 sm:grid-cols-2 gap-2 font-body text-[13px] leading-[20px] ${
                        isDark ? 'text-dark-section-muted' : 'text-on-surface-variant'
                      }`}
                    >
                      {service.useCases.map((useCase) => (
                        <li key={useCase} className="flex items-center gap-2">
                          <Check
                            className={`w-3.5 h-3.5 shrink-0 ${
                              isDark ? 'text-accent' : 'text-success'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{useCase}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <button
                      type="button"
                      onClick={() => onNavigate(`service:${service.slug}`)}
                      className={`px-6 py-2.5 rounded-full font-label text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isDark
                          ? 'bg-accent text-on-accent hover:bg-accent-container'
                          : 'bg-primary text-on-primary hover:bg-dark-section'
                      }`}
                    >
                      Learn More
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('start-project', service.slug)}
                      className={`inline-flex items-center gap-1.5 font-label text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isDark
                          ? 'text-on-dark-section hover:text-accent'
                          : 'text-on-surface hover:underline'
                      }`}
                    >
                      <span>Start a Project</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className={`lg:col-span-6 ${isImageLeft ? 'lg:order-1' : ''}`}>
                  <div
                    className={`rounded-2xl overflow-hidden border ${
                      isDark ? 'border-dark-border bg-near-black' : 'border-outline bg-surface'
                    }`}
                  >
                    <ResilientImage
                      src={service.imageUrl}
                      alt={service.imageAlt}
                      dark={isDark}
                      label={service.title}
                      className="w-full aspect-[4/3] object-cover"
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <BottomCta onNavigate={onNavigate} />
    </div>
  );
}
