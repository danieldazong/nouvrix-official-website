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
      <section className="bg-surface pt-20 md:pt-28 pb-16 border-b border-outline">
        <div className="max-w-5xl mx-auto px-6 md:px-8 text-center flex flex-col items-center gap-5">
          <span className="font-mono text-[12px] font-semibold text-on-accent-container uppercase tracking-[0.14em]">
            Services
          </span>
          <h1 className="font-display text-[42px] sm:text-[56px] md:text-[68px] lg:text-[74px] leading-[1.06] tracking-[-1.8px] font-bold text-on-surface text-balance">
            Software Built Around <span className="text-success">Your Vision.</span>
          </h1>
          <p className="font-body text-[18px] md:text-[20px] leading-[1.55] text-on-surface-variant max-w-2xl text-pretty">
            Whether you&apos;re launching something new or improving the way your business operates, we help you build software that works.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('start-project')}
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-primary text-on-primary hover:bg-dark-section font-label text-[15px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Start a Project</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('pricing')}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full border border-outline hover:border-primary font-label text-[15px] font-medium text-on-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>View Pricing Guide</span>
            </button>
          </div>
        </div>
      </section>

      {/* Six Service Categories */}
      <section className="bg-surface py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-6 md:px-10 flex flex-col gap-12 md:gap-16">
          {SERVICES.map((service, index) => {
            const isDark = service.theme === 'dark';
            const isImageLeft = service.imagePosition === 'left';

            return (
              <article
                key={service.slug}
                className={`rounded-3xl p-7 sm:p-10 lg:p-12 border grid grid-cols-1 lg:grid-cols-12 gap-10 items-center ${
                  isDark
                    ? 'bg-dark-section text-on-dark-section border-dark-border'
                    : 'bg-surface-container-low text-on-surface border-outline'
                }`}
              >
                <div
                  className={`lg:col-span-6 flex flex-col gap-5 ${
                    isImageLeft ? 'lg:order-2' : ''
                  }`}
                >
                  <span
                    className={`font-mono text-[12px] font-semibold uppercase tracking-[0.12em] ${
                      isDark ? 'text-accent' : 'text-on-surface-variant'
                    }`}
                  >
                    {service.kicker}
                  </span>
                  <h2
                    className={`font-headline text-[30px] md:text-[40px] leading-[1.12] tracking-[-0.9px] font-bold ${
                      isDark ? 'text-on-dark-section' : 'text-on-surface'
                    }`}
                  >
                    {service.title}
                  </h2>
                  <p
                    className={`font-body text-[16px] md:text-[17px] leading-[1.6] text-pretty ${
                      isDark ? 'text-dark-section-muted' : 'text-on-surface-variant'
                    }`}
                  >
                    {service.description}
                  </p>

                  <div className="flex flex-col gap-2.5 pt-1">
                    <span
                      className={`font-label text-[13px] font-semibold ${
                        isDark ? 'text-on-dark-section' : 'text-on-surface'
                      }`}
                    >
                      Typical use cases
                    </span>
                    <ul
                      className={`grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-body text-[14px] md:text-[15px] leading-[22px] ${
                        isDark ? 'text-dark-section-muted' : 'text-on-surface-variant'
                      }`}
                    >
                      {service.useCases.map((useCase) => (
                        <li key={useCase} className="flex items-center gap-2">
                          <Check
                            className={`w-4 h-4 shrink-0 ${
                              isDark ? 'text-accent' : 'text-success'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{useCase}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center gap-5 pt-2">
                    <button
                      type="button"
                      onClick={() => onNavigate(`service:${service.slug}`)}
                      className={`px-7 py-3 rounded-full font-label text-[14px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
                      className={`inline-flex items-center gap-1.5 font-label text-[15px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isDark
                          ? 'text-on-dark-section hover:text-accent'
                          : 'text-on-surface hover:underline'
                      }`}
                    >
                      <span>Start a Project</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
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
                      loading={index === 0 ? 'eager' : 'lazy'}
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
