import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { SERVICES, type PageRoute } from '../data/nouvrixData';
import { ResilientImage } from '../components/ResilientImage';
import { BottomCta } from '../components/BottomCta';

interface ServiceDetailPageProps {
  slug: string;
  onNavigate: (route: PageRoute, preselectServiceSlug?: string) => void;
}

export function ServiceDetailPage({ slug, onNavigate }: ServiceDetailPageProps) {
  const service = SERVICES.find((s) => s.slug === slug) ?? SERVICES[0];
  const otherServices = SERVICES.filter((s) => s.slug !== service.slug).slice(0, 3);

  return (
    <div>
      {/* Hero */}
      <section className="bg-surface pt-14 pb-18 border-b border-outline">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <button
            type="button"
            onClick={() => onNavigate('services')}
            className="inline-flex items-center gap-2 font-label text-[14px] font-medium text-on-surface-variant hover:text-on-surface transition-colors mb-8 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>All Services</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 flex flex-col gap-5">
              <span className="font-mono text-[12px] font-semibold text-success uppercase tracking-[0.12em]">
                {service.kicker}
              </span>
              <h1 className="font-display text-[38px] md:text-[54px] leading-[1.08] tracking-[-1.4px] font-bold text-on-surface text-balance">
                {service.title}
              </h1>
              <p className="font-body text-[18px] leading-[1.6] text-on-surface-variant">
                {service.overviewProse}
              </p>

              <div className="grid grid-cols-2 gap-4 pt-4 pb-3 border-y border-outline">
                <div>
                  <span className="block font-label text-[13px] text-on-surface-variant">
                    Typical Timeline
                  </span>
                  <span className="font-headline text-[19px] font-bold text-on-surface tabular-nums">
                    {service.timeline}
                  </span>
                </div>
                <div>
                  <span className="block font-label text-[13px] text-on-surface-variant">
                    Starting Engagement
                  </span>
                  <span className="font-headline text-[19px] font-bold text-on-surface tabular-nums">
                    {service.startingPrice}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('start-project', service.slug)}
                  className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-primary text-on-primary hover:bg-dark-section font-label text-[14px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Scope This Service</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('pricing')}
                  className="inline-flex items-center px-7 py-3.5 rounded-full border border-outline hover:border-primary font-label text-[14px] font-medium text-on-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Estimate Investment
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-outline bg-surface-container-low">
                <ResilientImage
                  src={service.imageUrl}
                  alt={service.imageAlt}
                  label={service.title}
                  className="w-full aspect-[4/3] object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Deliverables + Adjacent Outcome Proof */}
      <section className="bg-surface py-20">
        <div className="max-w-7xl mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div>
              <span className="font-mono text-[12px] font-semibold text-on-surface-variant uppercase tracking-[0.12em]">
                Core Deliverables
              </span>
              <h2 className="font-headline text-[32px] md:text-[38px] font-bold text-on-surface tracking-[-0.8px] mt-1">
                What ships in every engagement
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {service.deliverables.map((item, idx) => (
                <div
                  key={item.title}
                  className="p-7 rounded-2xl bg-surface-container-low border border-outline flex flex-col gap-2.5"
                >
                  <span className="font-mono text-[12px] text-success font-semibold tabular-nums">
                    0{idx + 1}
                  </span>
                  <h3 className="font-headline text-[19px] font-semibold text-on-surface">
                    {item.title}
                  </h3>
                  <p className="font-body text-[15px] leading-[1.6] text-on-surface-variant">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-4 flex flex-col gap-6">
            <div className="p-8 rounded-2xl bg-dark-section text-on-dark-section border border-dark-border flex flex-col gap-3.5">
              <span className="font-mono text-[12px] text-accent uppercase tracking-[0.12em]">
                Measured Impact
              </span>
              <div className="font-display text-[44px] leading-[1.05] font-bold text-on-dark-section tabular-nums">
                {service.proofMetric.value}
              </div>
              <p className="font-headline text-[18px] font-semibold text-on-dark-section">
                {service.proofMetric.label}
              </p>
              <p className="font-body text-[14px] leading-[22px] text-dark-section-muted">
                {service.proofMetric.context}
              </p>
            </div>

            <div className="p-7 rounded-2xl bg-surface-container-low border border-outline flex flex-col gap-3.5">
              <span className="font-label text-[14px] font-semibold text-on-surface">
                Common use cases
              </span>
              <ul className="flex flex-col gap-2.5">
                {service.useCases.map((useCase) => (
                  <li key={useCase} className="flex items-center gap-2.5 text-[15px] text-on-surface-variant">
                    <Check className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
                    <span>{useCase}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      {/* Phased Delivery */}
      <section className="bg-surface-container-low py-18 border-y border-outline">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <h2 className="font-headline text-[30px] md:text-[36px] font-bold text-on-surface tracking-[-0.7px] mb-8">
            Typical delivery cadence
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {service.processSteps.map((step) => (
              <div key={step.phase} className="p-7 rounded-2xl bg-surface border border-outline flex flex-col gap-2.5">
                <span className="font-mono text-[13px] font-semibold text-success">
                  {step.phase}
                </span>
                <p className="font-body text-[15px] leading-[1.6] text-on-surface-variant">
                  {step.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Related Services */}
      <section className="bg-surface py-18">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="flex items-center justify-between gap-4 mb-8">
            <h2 className="font-headline text-[26px] md:text-[32px] font-bold text-on-surface tracking-[-0.5px]">
              Explore complementary capabilities
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="font-label text-[14px] font-medium text-success hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              View all 6 services →
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {otherServices.map((rel) => (
              <button
                key={rel.slug}
                type="button"
                onClick={() => onNavigate(`service:${rel.slug}`)}
                className="text-left p-7 rounded-2xl bg-surface-container-low border border-outline hover:border-primary transition-colors flex flex-col gap-2.5 cursor-pointer"
              >
                <span className="font-mono text-[12px] text-on-surface-variant uppercase tracking-[0.08em]">
                  {rel.kicker}
                </span>
                <span className="font-headline text-[19px] font-semibold text-on-surface">
                  {rel.title}
                </span>
                <span className="font-body text-[14px] md:text-[15px] text-on-surface-variant line-clamp-2">
                  {rel.description}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <BottomCta
        title={`Ready to plan your ${service.title.toLowerCase()} project?`}
        subtitle="Share your goals and constraints—we will reply with a focused architecture and milestone proposal within two business days."
        onNavigate={onNavigate}
        serviceSlug={service.slug}
      />
    </div>
  );
}
