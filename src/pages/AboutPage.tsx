import { ArrowRight, Check } from 'lucide-react';
import { type PageRoute } from '../data/nouvrixData';
import { ResilientImage } from '../components/ResilientImage';
import { BottomCta } from '../components/BottomCta';

interface AboutPageProps {
  onNavigate: (route: PageRoute, preselectServiceSlug?: string) => void;
}

const PRINCIPLES = [
  {
    index: '01',
    title: 'Product thinking over ticket volume',
    body: 'We push back on bloated feature lists and design every workflow around real user adoption and operational clarity.',
  },
  {
    index: '02',
    title: 'Senior builders on every sprint',
    body: 'Your product is architected and shipped directly by experienced designers and full-stack engineers—never handed off to junior tiers.',
  },
  {
    index: '03',
    title: 'Practical, verifiable AI',
    body: 'We integrate AI only where it removes measurable friction—backed by document citations, strict permissions, and evaluation benchmarks.',
  },
  {
    index: '04',
    title: 'Built to outlive launch day',
    body: 'Clean TypeScript codebases, documented schemas, and zero vendor lock-in so your internal team can take over seamlessly anytime.',
  },
];

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div>
      {/* Hero */}
      <section className="bg-surface pt-20 md:pt-28 pb-16 border-b border-outline">
        <div className="max-w-5xl mx-auto px-6 md:px-8 text-center flex flex-col items-center gap-5">
          <span className="font-mono text-[12px] font-semibold text-on-accent-container uppercase tracking-[0.14em]">
            About Nouvrix
          </span>
          <h1 className="font-display text-[40px] sm:text-[54px] md:text-[66px] lg:text-[72px] leading-[1.06] tracking-[-1.7px] font-bold text-on-surface text-balance">
            A dual-engine software studio built around clarity and craft.
          </h1>
          <p className="font-body text-[18px] md:text-[20px] leading-[1.55] text-on-surface-variant max-w-2xl">
            Nouvrix builds custom software and practical AI applications for ambitious organizations—while designing, launching, and operating our own independent software products.
          </p>
        </div>
      </section>

      {/* Studio Story */}
      <section className="bg-surface py-20">
        <div className="max-w-7xl mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 flex flex-col gap-5">
            <span className="font-mono text-[12px] font-semibold text-success uppercase tracking-[0.12em]">
              Why Dual-Engine Matters
            </span>
            <h2 className="font-headline text-[34px] md:text-[44px] leading-[1.12] font-bold text-on-surface tracking-[-0.9px]">
              We live with the software we ship.
            </h2>
            <p className="font-body text-[16px] md:text-[17px] leading-[1.6] text-on-surface-variant">
              Most agencies hand over a repository at launch and move on. Because Nouvrix also operates consumer mobile apps like GraceHush and SaaS platforms like TaleBrim, we experience firsthand what happens after release day—billing edge cases, App Store reviews, customer onboarding friction, and infrastructure uptime.
            </p>
            <p className="font-body text-[16px] md:text-[17px] leading-[1.6] text-on-surface-variant">
              Every client engagement benefits from battle-tested patterns across authentication, multi-tenant data isolation, payment flows, and grounded AI retrieval.
            </p>
            <div className="flex flex-wrap items-center gap-5 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('products')}
                className="inline-flex items-center gap-2.5 px-7 py-3 rounded-full bg-primary text-on-primary hover:bg-dark-section font-label text-[14px] font-semibold transition-colors cursor-pointer"
              >
                <span>See Our Products</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('work')}
                className="font-label text-[15px] font-medium text-on-surface hover:underline cursor-pointer"
              >
                Explore Client Work →
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl overflow-hidden border border-outline bg-surface-container-low p-3">
              <div className="rounded-2xl overflow-hidden border border-outline bg-surface">
                <ResilientImage
                  src="/images/about/studio-craft.png"
                  alt="Illustrative Nouvrix Studio Craft workspace concept shown on a laptop and phone"
                  label="Nouvrix Studio Craft"
                  className="w-full aspect-[4/3] object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Operating Principles */}
      <section className="bg-dark-section text-on-dark-section py-20 border-y border-dark-border">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="max-w-2xl mb-12">
            <span className="font-mono text-[12px] font-semibold text-accent uppercase tracking-[0.12em]">
              Studio Standards
            </span>
            <h2 className="font-headline text-[34px] md:text-[44px] leading-[1.12] font-bold tracking-[-0.9px] mt-1">
              How we work with every partner
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PRINCIPLES.map((p) => (
              <div
                key={p.index}
                className="p-8 md:p-9 rounded-2xl bg-near-black border border-dark-border flex flex-col gap-3.5"
              >
                <span className="font-mono text-[13px] text-accent font-semibold tabular-nums">
                  {p.index}
                </span>
                <h3 className="font-headline text-[22px] font-semibold text-on-dark-section">
                  {p.title}
                </h3>
                <p className="font-body text-[15px] md:text-[16px] leading-[1.6] text-dark-section-muted">
                  {p.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Technical Stack & Delivery */}
      <section className="bg-surface py-20">
        <div className="max-w-7xl mx-auto px-6 md:px-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-8 rounded-2xl bg-surface-container-low border border-outline flex flex-col gap-3.5">
            <span className="font-mono text-[12px] font-semibold text-success uppercase tracking-[0.08em]">Web &amp; SaaS Core</span>
            <h3 className="font-headline text-[21px] font-semibold text-on-surface">
              Modern TypeScript Stack
            </h3>
            <ul className="flex flex-col gap-2.5 text-[15px] text-on-surface-variant">
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-success shrink-0" />React, Next.js &amp; Vite SPAs</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-success shrink-0" />Node.js, PostgreSQL &amp; Firebase</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-success shrink-0" />Stripe billing &amp; role-based auth</li>
            </ul>
          </div>

          <div className="p-8 rounded-2xl bg-surface-container-low border border-outline flex flex-col gap-3.5">
            <span className="font-mono text-[12px] font-semibold text-success uppercase tracking-[0.08em]">Mobile &amp; Cross-Platform</span>
            <h3 className="font-headline text-[21px] font-semibold text-on-surface">
              iOS &amp; Android Delivery
            </h3>
            <ul className="flex flex-col gap-2.5 text-[15px] text-on-surface-variant">
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-success shrink-0" />React Native &amp; Expo workflows</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-success shrink-0" />Offline storage &amp; push routing</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-success shrink-0" />App Store &amp; Play Store release ops</li>
            </ul>
          </div>

          <div className="p-8 rounded-2xl bg-surface-container-low border border-outline flex flex-col gap-3.5">
            <span className="font-mono text-[12px] font-semibold text-success uppercase tracking-[0.08em]">AI &amp; Automation</span>
            <h3 className="font-headline text-[21px] font-semibold text-on-surface">
              Grounded Intelligence
            </h3>
            <ul className="flex flex-col gap-2.5 text-[15px] text-on-surface-variant">
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-success shrink-0" />Hybrid vector &amp; keyword RAG</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-success shrink-0" />Structured document extraction</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-success shrink-0" />Reliable webhook &amp; CRM pipelines</li>
            </ul>
          </div>
        </div>
      </section>

      <BottomCta onNavigate={onNavigate} />
    </div>
  );
}
