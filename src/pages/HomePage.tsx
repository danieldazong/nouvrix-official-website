import { useState, type CSSProperties } from 'react';
import {
  AppWindow,
  ArrowRight,
  BadgeCheck,
  BrainCircuit,
  ChevronDown,
  Globe,
  Handshake,
  Lightbulb,
  PenTool,
  Rocket,
  Smartphone,
  Store,
  TrendingUp,
  Unlink,
} from 'lucide-react';
import { type PageRoute } from '../data/nouvrixData';
import { ResilientImage } from '../components/ResilientImage';
import { RouteLink } from '../components/RouteLink';
import { EngineeringBackdrop } from '../components/EngineeringBackdrop';

interface HomePageProps {
  onNavigate: (route: PageRoute, preselectServiceSlug?: string) => void;
}

const WHO_WE_HELP = [
  {
    icon: Store,
    title: 'Business Owners',
    description:
      'Need a professional website or software that helps your business run better? We can build it.',
  },
  {
    icon: Lightbulb,
    title: 'Entrepreneurs',
    description:
      "Have an app or business idea? We'll help turn it into a real product people can use.",
  },
  {
    icon: TrendingUp,
    title: 'Growing Companies',
    description:
      "Outgrowing your current systems? We'll build solutions that support your next stage of growth.",
  },
  {
    icon: Handshake,
    title: 'Agencies & Partners',
    description:
      "Need a reliable team to develop websites or applications for your clients? Let's work together.",
  },
];

const DELIVERY_STEPS = [
  { step: '01. Discover', label: 'Scope & Goals' },
  { step: '02. Plan', label: 'Architecture' },
  { step: '03. Design', label: 'UI/UX System' },
  { step: '04. Build', label: 'Milestones' },
  { step: '05. Launch', label: 'Production', highlight: true },
];

const HOME_PRODUCTS = [
  {
    kicker: 'Nouvrix Product · Mobile',
    title: 'AI Micro-Drama Platform',
    description:
      'Vertical short-form storytelling and episodic streaming application built by Nouvrix.',
    imageUrl: '/images/home/micro-drama.png',
    imageAlt: 'Illustrative concept of the AI Micro-Drama Platform: a vertical video player on a smartphone',
  },
  {
    kicker: 'Nouvrix Product · SaaS',
    title: 'Social Media Manager',
    description:
      'Multi-channel content scheduling, calendar planning, and engagement analytics platform.',
    imageUrl: '/images/home/social-media-manager.png',
    imageAlt: 'Illustrative concept of the Social Media Manager: a content calendar dashboard on a laptop',
  },
  {
    kicker: 'Nouvrix Product · AI',
    title: 'Multitenant RAG Platform',
    description:
      'Multi-tenant document retrieval and grounded AI workspace platform.',
    imageUrl: '/images/home/rag-platform.png',
    imageAlt: 'Illustrative concept of the Multitenant RAG Platform: a document chat workspace on a laptop',
  },
  {
    kicker: 'Nouvrix Product · SaaS',
    title: 'Project Management Platform',
    description:
      'Milestone tracking and delivery workflow platform built for team visibility.',
    imageUrl: '/images/home/project-management.png',
    imageAlt: 'Illustrative concept of the Project Management Platform: a project timeline dashboard on a laptop',
  },
];

const HOME_FAQS = [
  {
    question: 'What happens during the initial project assessment?',
    answer:
      'We review your goals, current tools, and timeline, then share preliminary scope notes or invite you to a consultation. No development commitment is required.',
  },
  {
    question: 'Do we own the code and intellectual property?',
    answer:
      'Yes. Upon milestone completion and payment, 100% of the custom codebase, design systems, and architectural documentation transfer directly to your repositories.',
  },
  {
    question: 'What is a typical project budget?',
    answer:
      'Marketing websites typically start around $6,500, while custom web applications, mobile apps, and SaaS MVPs range between $18,000 and $38,000 depending on scope and integrations.',
  },
];

export function HomePage({ onNavigate }: HomePageProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div>
      {/* 1. Hero + Technologies Strip */}
      <section className="bg-surface pt-8 md:pt-20 lg:pt-24 pb-10 md:pb-20">
        <div className="max-w-7xl mx-auto px-6 md:px-10 text-center flex flex-col items-center">
          <h1 className="font-display text-[length:clamp(22px,calc((100vw_-_48px)/9.6),34px)] sm:text-[44px] md:text-[54px] lg:text-[62px] xl:text-[72px] leading-[1.16] sm:leading-[1.06] tracking-[-0.02em] sm:tracking-[-0.035em] font-extrabold text-on-surface text-balance max-w-5xl">
            <span className="block md:whitespace-nowrap hero-reveal" style={{ '--hero-delay': '0ms' } as CSSProperties}>
              We <span className="text-success">Build</span> &amp; Grow
            </span>{' '}
            <span className="block md:whitespace-nowrap hero-reveal" style={{ '--hero-delay': '150ms' } as CSSProperties}>
              Our Own <span className="text-success">Software</span>.
            </span>{' '}
            <span className="block md:whitespace-nowrap hero-reveal" style={{ '--hero-delay': '300ms' } as CSSProperties}>
              We Can Build{' '}<br className="sm:hidden" /><span className="text-success">Yours</span>, Too.
            </span>
          </h1>

          <p className="font-body text-[17px] md:text-[20px] leading-[1.5] font-medium text-on-surface-variant max-w-3xl mt-7 md:mt-12 text-pretty hero-reveal" style={{ '--hero-delay': '500ms' } as CSSProperties}>
            From ambitious ideas to real business challenges, we design and build software that helps businesses launch, operate, and grow.
          </p>

          <div className="mt-8 md:mt-14 flex flex-col items-center hero-reveal" style={{ '--hero-delay': '650ms' } as CSSProperties}>
            <RouteLink
              route="start-project"
              onNavigate={onNavigate}
              className="group inline-flex items-center gap-3.5 px-8 sm:px-14 py-3.5 sm:py-5 rounded-full bg-primary text-on-primary hover:bg-dark-section shadow-md hover:shadow-lg hover:-translate-y-1 font-headline text-[17px] sm:text-[21px] font-extrabold tracking-[-0.01em] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Start Your Project</span>
              <ArrowRight className="w-6 h-6 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
            </RouteLink>
          </div>

          {/* Technologies Strip */}
          <div className="w-full mt-12 md:mt-20 pt-7 md:pt-10 border-t border-outline flex flex-col items-center gap-6">
            <span className="font-mono text-[13px] sm:text-[14px] font-bold tracking-[0.16em] text-on-surface/80 uppercase">
              TECHNOLOGIES WE BUILD WITH
            </span>
            <div className="w-full overflow-hidden marquee-mask">
              <div className="animate-marquee-rtl py-1">
                {[0, 1].map((dupIdx) => (
                  <div
                    key={dupIdx}
                    aria-hidden={dupIdx === 1}
                    className="flex items-center shrink-0 gap-12 md:gap-16 pr-12 md:pr-16 text-on-surface/85"
                  >
                    <span className="inline-flex items-center gap-2.5 font-body text-[17px] md:text-[19px] font-bold whitespace-nowrap">
                      <svg className="w-5.5 h-5.5 fill-current opacity-80 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M11.9 2C7.4 2 7.7 3.9 7.7 3.9l.1 2h4.2v.6H6.1S3 6.2 3 10.6s2.7 4.2 2.7 4.2h1.6v-2.1s-.1-2.7 2.7-2.7h4.6s2.6 0 2.6-2.5V4.4S17.6 2 11.9 2zm-2.5 1.4c.5 0 .8.4.8.8s-.4.8-.8.8-.8-.4-.8-.8.3-.8.8-.8zM12.1 22c4.5 0 4.2-1.9 4.2-1.9l-.1-2h-4.2v-.6h5.9s3.1.3 3.1-4.1-2.7-4.2-2.7-4.2h-1.6v2.1s.1 2.7-2.7 2.7H9.4s-2.6 0-2.6 2.5v3.1S6.4 22 12.1 22zm2.5-1.4c-.5 0-.8-.4-.8-.8s.4-.8.8-.8.8.4.8.8-.3.8-.8.8z" />
                      </svg>
                      <span>Python</span>
                    </span>
                    <span className="inline-flex items-center gap-2.5 font-body text-[17px] md:text-[19px] font-bold whitespace-nowrap">
                      <span className="w-6 h-6 rounded-[5px] bg-on-surface/15 text-on-surface font-mono text-[11px] font-extrabold flex items-center justify-center shrink-0">
                        JS
                      </span>
                      <span>JavaScript</span>
                    </span>
                    <span className="inline-flex items-center gap-2.5 font-body text-[17px] md:text-[19px] font-bold whitespace-nowrap">
                      <span className="w-6 h-6 rounded-[5px] bg-on-surface/15 text-on-surface font-mono text-[11px] font-extrabold flex items-center justify-center shrink-0">
                        TS
                      </span>
                      <span>TypeScript</span>
                    </span>
                    <span className="inline-flex items-center gap-2.5 font-body text-[17px] md:text-[19px] font-bold whitespace-nowrap">
                      <svg className="w-5.5 h-5.5 stroke-current opacity-85 fill-none shrink-0" viewBox="0 0 24 24" strokeWidth="1.7" aria-hidden="true">
                        <circle cx="12" cy="12" r="2" fill="currentColor" />
                        <ellipse cx="12" cy="12" rx="9" ry="3.8" />
                        <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(60 12 12)" />
                        <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(120 12 12)" />
                      </svg>
                      <span>React</span>
                    </span>
                    <span className="inline-flex items-center gap-2.5 font-body text-[17px] md:text-[19px] font-bold whitespace-nowrap">
                      <span className="w-6 h-6 rounded-full bg-on-surface text-surface font-mono text-[12px] font-extrabold flex items-center justify-center shrink-0">
                        N
                      </span>
                      <span>Next.js</span>
                    </span>
                    <span className="inline-flex items-center gap-2.5 font-body text-[17px] md:text-[19px] font-bold whitespace-nowrap">
                      <span className="font-mono text-[14px] font-extrabold tracking-tight opacity-90 shrink-0">A\</span>
                      <span>Claude / Anthropic</span>
                    </span>
                    <span className="inline-flex items-center gap-2.5 font-body text-[17px] md:text-[19px] font-bold whitespace-nowrap">
                      <svg className="w-5.5 h-5.5 stroke-current opacity-85 fill-none shrink-0" viewBox="0 0 24 24" strokeWidth="2" aria-hidden="true">
                        <circle cx="5" cy="12" r="2" />
                        <circle cx="12" cy="7" r="2" />
                        <circle cx="19" cy="12" r="2" />
                        <circle cx="12" cy="17" r="2" />
                        <path d="M7 12h3m4-3 3 2m-3 4 3-2" />
                      </svg>
                      <span>n8n</span>
                    </span>
                    <span className="inline-flex items-center gap-2.5 font-body text-[17px] md:text-[19px] font-bold whitespace-nowrap">
                      <svg className="w-5.5 h-5.5 stroke-current opacity-85 fill-none shrink-0" viewBox="0 0 24 24" strokeWidth="1.8" aria-hidden="true">
                        <ellipse cx="12" cy="6" rx="7" ry="3" />
                        <path d="M5 6v12c0 1.66 3.13 3 7 3s7-1.34 7-3V6" />
                        <path d="M5 12c0 1.66 3.13 3 7 3s7-1.34 7-3" />
                      </svg>
                      <span>PostgreSQL</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. From Idea to Product Launch */}
      <section className="bg-surface py-14 md:py-20">
        <div className="max-w-6xl mx-auto px-6 md:px-8">
          <div className="relative rounded-3xl bg-surface-container-low border border-outline p-6 sm:p-10 md:p-14">
            <h2 className="font-headline text-[32px] md:text-[46px] font-bold text-on-surface text-center tracking-[-1px] mb-10">
              From Idea to <span className="text-success">Product Launch</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
              <div className="rounded-2xl bg-near-black border border-dark-border overflow-hidden flex flex-col">
                <div className="overflow-hidden">
                  <ResilientImage
                    src="/assets/home/your_idea.jpg"
                    alt="Minimalist product founder sketching wireframes and system flows"
                    dark
                    label="Your Idea"
                    className="w-full aspect-[16/9] object-cover"
                  />
                </div>
                <div className="p-7 flex flex-col gap-2">
                  <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-accent uppercase">
                    YOUR IDEA
                  </span>
                  <h3 className="font-headline text-[22px] md:text-[25px] font-semibold text-on-dark-section">
                    You bring the vision.
                  </h3>
                </div>
              </div>

              <div className="rounded-2xl bg-near-black border border-dark-border overflow-hidden flex flex-col">
                <div className="overflow-hidden">
                  <ResilientImage
                    src="/assets/home/your_product.jpg"
                    alt="Finished software application displayed on laptop and smartphone"
                    dark
                    label="Your Product"
                    className="w-full aspect-[16/9] object-cover"
                  />
                </div>
                <div className="p-7 flex flex-col gap-2">
                  <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-accent uppercase">
                    YOUR PRODUCT
                  </span>
                  <h3 className="font-headline text-[22px] md:text-[25px] font-semibold text-on-dark-section">
                    We build &amp; launch it for you.
                  </h3>
                </div>
              </div>
            </div>

            {/* Curved connector arrow */}
            <div className="hidden md:flex justify-center -mt-1 -mb-16 pointer-events-none" aria-hidden="true">
              <svg width="380" height="62" viewBox="0 0 360 58" fill="none">
                <path
                  d="M22 10 C110 54, 250 54, 336 12"
                  stroke="#1F8669"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                <path
                  d="M325 10 L338 11 L333 23"
                  stroke="#1F8669"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Who We Help */}
      <section className="bg-surface py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="text-center max-w-3xl mx-auto flex flex-col items-center gap-3.5 mb-14">
            <span className="font-mono text-[12px] font-semibold tracking-[0.14em] text-on-surface-variant uppercase">
              WHO WE HELP
            </span>
            <h2 className="font-headline text-[36px] md:text-[50px] font-bold text-on-surface tracking-[-1px]">
              Your Vision. <span className="text-success">Our Expertise.</span>
            </h2>
            <p className="font-body text-[17px] md:text-[19px] leading-[1.55] text-on-surface-variant">
              Whether you&apos;re building something new or improving what you already have, we&apos;re here to help you bring it to life.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHO_WE_HELP.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-7 rounded-2xl bg-surface-container-low border border-outline flex flex-col gap-5"
                >
                  <div className="w-12 h-12 rounded-xl bg-surface border border-outline flex items-center justify-center text-on-surface">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <h3 className="font-headline text-[19px] md:text-[21px] font-semibold text-on-surface">
                      {item.title}
                    </h3>
                    <p className="font-body text-[15px] leading-[1.55] text-on-surface-variant">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Mobile App Development Spotlight */}
      <section className="bg-surface py-14 md:py-20">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="rounded-3xl bg-surface-container-low border border-outline p-8 sm:p-12 md:p-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 flex flex-col gap-5">
              <span className="font-mono text-[12px] font-semibold tracking-[0.14em] text-on-surface-variant uppercase">
                MOBILE APP DEVELOPMENT
              </span>
              <h2 className="font-headline text-[34px] md:text-[48px] leading-[1.08] tracking-[-1.1px] font-bold text-on-surface">
                Have an <span className="text-success">App</span> Idea? Let&apos;s Turn It Into a Real Product.
              </h2>
              <p className="font-body text-[17px] md:text-[18px] leading-[1.55] text-on-surface-variant max-w-xl">
                We help plan, design, build, and launch mobile applications, from the first version to the features your users need.
              </p>
              <div className="flex flex-wrap items-center gap-5 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('start-project', 'mobile-apps')}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-primary text-on-primary hover:bg-dark-section font-label text-[14px] md:text-[15px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Start Your App Project</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('service:mobile-apps')}
                  className="inline-flex items-center gap-1.5 font-label text-[15px] font-semibold text-on-surface hover:text-success transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Explore Mobile Services</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col gap-4">
              <div className="p-6 rounded-2xl bg-surface border border-outline flex items-start gap-4">
                <div className="w-11 h-11 rounded-full bg-surface-container-low border border-outline flex items-center justify-center text-on-surface shrink-0">
                  <Smartphone className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-headline text-[18px] font-semibold text-on-surface">
                    iOS &amp; Android Planning
                  </h3>
                  <p className="font-body text-[15px] leading-[1.5] text-on-surface-variant mt-1">
                    Architecture, user flows, and store readiness preparation.
                  </p>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-surface border border-outline flex items-start gap-4">
                <div className="w-11 h-11 rounded-full bg-surface-container-low border border-outline flex items-center justify-center text-on-surface shrink-0">
                  <PenTool className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-headline text-[18px] font-semibold text-on-surface">
                    Design &amp; Core Build
                  </h3>
                  <p className="font-body text-[15px] leading-[1.5] text-on-surface-variant mt-1">
                    Clean interfaces, accounts, and core product workflows.
                  </p>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-near-black text-on-dark-section border border-dark-border flex items-start gap-4">
                <div className="w-11 h-11 rounded-full bg-dark-section border border-dark-border flex items-center justify-center text-accent shrink-0">
                  <Rocket className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-headline text-[18px] font-semibold text-on-dark-section">
                    Launch &amp; Iteration
                  </h3>
                  <p className="font-body text-[15px] leading-[1.5] text-dark-section-muted mt-1">
                    Release support and structured post-launch improvements.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. The Problem We Solve — The Gap */}
      <section className="relative isolate overflow-hidden bg-near-black text-on-dark-section py-20 md:py-24 border-y border-dark-border">
        <EngineeringBackdrop tone="dark" glow="none" />
        <div className="max-w-6xl mx-auto px-6 md:px-8">
          <div className="flex flex-col gap-3 mb-10">
            <span className="font-mono text-[12px] font-semibold tracking-[0.14em] text-dark-section-muted uppercase">
              THE PROBLEM WE SOLVE
            </span>
            <h2 className="font-headline text-[36px] md:text-[50px] font-bold text-on-dark-section tracking-[-1px]">
              The Gap
            </h2>
            <p className="font-body text-[17px] md:text-[19px] leading-[1.55] text-dark-section-muted max-w-3xl">
              There is a gap between how your business actually operates and what generic off-the-shelf tools allow.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            <div className="p-9 rounded-3xl border border-dashed border-dark-section-muted/40 flex flex-col gap-6">
              <div className="w-12 h-12 rounded-xl bg-dark-section border border-dark-border flex items-center justify-center text-dark-section-muted">
                <Unlink className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-2.5">
                <h3 className="font-headline text-[24px] md:text-[27px] font-bold text-on-dark-section">
                  Off-the-shelf patchwork
                </h3>
                <p className="font-body text-[16px] leading-[1.6] text-dark-section-muted">
                  Forcing your team&apos;s real workflow into rigid SaaS subscriptions that don&apos;t talk to each other and charge per seat.
                </p>
              </div>
            </div>

            <div className="p-9 rounded-3xl bg-dark-section text-on-dark-section border border-accent/40 flex flex-col gap-6">
              <div className="w-12 h-12 rounded-xl bg-near-black border border-accent/40 flex items-center justify-center text-accent">
                <BadgeCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-2.5">
                <h3 className="font-headline text-[24px] md:text-[27px] font-bold text-on-dark-section">
                  Purpose-built software
                </h3>
                <p className="font-body text-[16px] leading-[1.6] text-dark-section-muted">
                  Clean interfaces, clear scope, milestone visibility, and full ownership of your codebase and product roadmap.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Our Services — What We Build */}
      <section className="bg-surface py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="text-center max-w-3xl mx-auto flex flex-col items-center gap-3.5 mb-14">
            <span className="font-mono text-[12px] font-semibold tracking-[0.14em] text-on-surface-variant uppercase">
              OUR SERVICES
            </span>
            <h2 className="font-headline text-[36px] md:text-[50px] font-bold text-on-surface tracking-[-1px]">
              What We <span className="text-success">Build</span>
            </h2>
            <p className="font-body text-[17px] md:text-[19px] leading-[1.55] text-on-surface-variant">
              Four core software capabilities designed around real business outcomes, from first website to custom platforms and AI workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {/* Websites */}
            <div className="p-8 md:p-9 rounded-3xl bg-surface-container-low border border-outline flex flex-col justify-between gap-7">
              <div className="flex flex-col gap-4">
                <div className="w-12 h-12 rounded-full bg-surface border border-outline flex items-center justify-center text-on-surface">
                  <Globe className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-headline text-[23px] md:text-[26px] font-bold text-on-surface">
                  Websites
                </h3>
                <p className="font-body text-[16px] leading-[1.6] text-on-surface-variant">
                  Professional websites that help businesses attract customers.
                </p>
              </div>
              <div className="pt-5 border-t border-outline">
                <button
                  type="button"
                  onClick={() => onNavigate('service:websites')}
                  className="inline-flex items-center gap-2 font-label text-[15px] font-semibold text-on-surface hover:text-success transition-colors cursor-pointer"
                >
                  <span>Learn more</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Custom Applications (Dark) */}
            <div className="p-8 md:p-9 rounded-3xl bg-near-black text-on-dark-section border border-dark-border flex flex-col justify-between gap-7">
              <div className="flex flex-col gap-4">
                <div className="w-12 h-12 rounded-full bg-dark-section border border-dark-border flex items-center justify-center text-accent">
                  <AppWindow className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-headline text-[23px] md:text-[26px] font-bold text-on-dark-section">
                  Custom Applications
                </h3>
                <p className="font-body text-[16px] leading-[1.6] text-dark-section-muted">
                  Web and mobile apps built around your business or product idea.
                </p>
              </div>
              <div className="pt-5 border-t border-dark-border">
                <button
                  type="button"
                  onClick={() => onNavigate('service:web-applications')}
                  className="inline-flex items-center gap-2 font-label text-[15px] font-semibold text-accent hover:underline transition-colors cursor-pointer"
                >
                  <span>Learn more</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* SaaS & Digital Products */}
            <div className="p-8 md:p-9 rounded-3xl bg-surface-container-low border border-outline flex flex-col justify-between gap-7">
              <div className="flex flex-col gap-4">
                <div className="w-12 h-12 rounded-full bg-surface border border-outline flex items-center justify-center text-on-surface">
                  <Rocket className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-headline text-[23px] md:text-[26px] font-bold text-on-surface">
                  SaaS &amp; Digital Products
                </h3>
                <p className="font-body text-[16px] leading-[1.6] text-on-surface-variant">
                  Bring your software idea to life, from MVP to launch.
                </p>
              </div>
              <div className="pt-5 border-t border-outline">
                <button
                  type="button"
                  onClick={() => onNavigate('service:saas-mvp')}
                  className="inline-flex items-center gap-2 font-label text-[15px] font-semibold text-on-surface hover:text-success transition-colors cursor-pointer"
                >
                  <span>Learn more</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* AI & Automation */}
            <div className="p-8 md:p-9 rounded-3xl bg-surface-container-low border border-outline flex flex-col justify-between gap-7">
              <div className="flex flex-col gap-4">
                <div className="w-12 h-12 rounded-full bg-surface border border-outline flex items-center justify-center text-on-surface">
                  <BrainCircuit className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-headline text-[23px] md:text-[26px] font-bold text-on-surface">
                  AI &amp; Automation
                </h3>
                <p className="font-body text-[16px] leading-[1.6] text-on-surface-variant">
                  Intelligent applications and connected workflows that simplify work.
                </p>
              </div>
              <div className="pt-5 border-t border-outline">
                <button
                  type="button"
                  onClick={() => onNavigate('service:ai-applications')}
                  className="inline-flex items-center gap-2 font-label text-[15px] font-semibold text-on-surface hover:text-success transition-colors cursor-pointer"
                >
                  <span>Learn more</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full border border-outline hover:border-primary font-label text-[15px] font-semibold text-on-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Explore All Services</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* 7. Why Build With Us */}
      <section className="relative isolate overflow-hidden bg-surface py-20 md:py-24">
        <EngineeringBackdrop tone="light" glow="right" />
        <div className="max-w-6xl mx-auto px-6 md:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="font-headline text-[36px] md:text-[50px] font-bold text-on-surface tracking-[-1px]">
              Why <span className="text-success">Build</span> With Us
            </h2>
            <p className="font-body text-[17px] md:text-[19px] leading-[1.55] text-on-surface-variant mt-3">
              Practical product architecture, clear scope, and dependable execution tailored to your goals.
            </p>
          </div>

          <div className="rounded-3xl bg-surface-container-low border border-outline p-8 sm:p-12 md:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 flex flex-col gap-5">
              <h3 className="font-headline text-[26px] md:text-[32px] leading-[1.18] tracking-[-0.6px] font-bold text-on-surface">
                Product judgment, clear scope, and milestone visibility, without the complexity of building an in-house team.
              </h3>
              <p className="font-body text-[16px] leading-[1.6] text-on-surface-variant">
                Every engagement starts with a clear assessment of tradeoffs, agreed deliverables, and working software checkpoints from discovery to launch. Ownership, integrations, and ongoing support are defined clearly in your project contract.
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="eng-corners rounded-2xl bg-near-black text-on-dark-section border border-dark-border p-7 md:p-8">
                <div className="flex items-center justify-between pb-4 border-b border-dark-border">
                  <span className="font-mono text-[12px] font-semibold tracking-[0.12em] text-dark-section-muted uppercase">
                    DELIVERY METHOD
                  </span>
                  <span className="font-mono text-[12px] text-accent">5 Stages</span>
                </div>
                <div className="divide-y divide-dark-border">
                  {DELIVERY_STEPS.map((row) => (
                    <div
                      key={row.step}
                      className="py-3.5 flex items-center justify-between gap-4 font-mono text-[14px] md:text-[15px] tabular-nums"
                    >
                      <span className="text-on-dark-section font-medium">{row.step}</span>
                      <span className={row.highlight ? 'text-accent font-medium' : 'text-dark-section-muted'}>
                        {row.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Proof Through Real Products */}
      <section className="relative isolate overflow-hidden bg-near-black text-on-dark-section py-24 border-y border-dark-border">
        <EngineeringBackdrop tone="dark" glow="top" />
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="text-center max-w-3xl mx-auto flex flex-col items-center gap-3.5 mb-14">
            <h2 className="font-headline text-[36px] md:text-[50px] font-bold text-accent tracking-[-1px]">
              Proof Through Real Products
            </h2>
            <p className="font-headline text-[21px] md:text-[24px] font-semibold text-on-dark-section">
              The craft works. We build our own products too.
            </p>
            <p className="font-body text-[16px] md:text-[17px] leading-[1.55] text-dark-section-muted">
              Nouvrix designs, builds, and operates independent software applications, bringing real product-operating experience to every client build.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOME_PRODUCTS.map((item) => (
              <article
                key={item.title}
                onClick={() => onNavigate('products')}
                className="rounded-2xl bg-dark-section border border-dark-border hover:border-accent/60 transition-colors overflow-hidden flex flex-col cursor-pointer"
              >
                <div className="overflow-hidden border-b border-dark-border bg-near-black">
                  <ResilientImage
                    src={item.imageUrl}
                    alt={item.imageAlt}
                    dark
                    label={item.title}
                    className="w-full aspect-[4/3] object-cover"
                  />
                </div>
                <div className="p-6 flex flex-col gap-2.5 flex-1">
                  <span className="font-mono text-[12px] text-accent">{item.kicker}</span>
                  <h3 className="font-headline text-[19px] font-semibold text-on-dark-section">
                    {item.title}
                  </h3>
                  <p className="font-body text-[15px] leading-[1.55] text-dark-section-muted">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full border border-dark-border text-on-dark-section hover:border-accent hover:text-accent font-label text-[15px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Explore Our Products</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* 9. Common Questions — Clarity Before Commitment */}
      <section className="bg-surface py-24">
        <div className="max-w-4xl mx-auto px-6 md:px-8">
          <div className="text-center flex flex-col items-center gap-3 mb-12">
            <span className="font-mono text-[12px] font-semibold tracking-[0.14em] text-on-surface-variant uppercase">
              COMMON QUESTIONS
            </span>
            <h2 className="font-headline text-[36px] md:text-[50px] font-bold text-on-surface tracking-[-1px]">
              <span className="text-success">Clarity</span> Before Commitment.
            </h2>
          </div>

          <div className="flex flex-col gap-4">
            {HOME_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.question}
                  className="rounded-2xl bg-surface-container-low border border-outline overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full text-left px-7 py-5 flex items-center justify-between gap-4 font-headline text-[18px] md:text-[20px] font-semibold text-on-surface cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-on-surface-variant transition-transform duration-150 shrink-0 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-7 pb-6 font-body text-[16px] leading-[1.6] text-on-surface-variant">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. Editorial Quote Split */}
      <section className="bg-surface-container-low py-24 border-t border-outline">
        <div className="max-w-7xl mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col gap-5">
            <span className="font-mono text-[12px] font-semibold tracking-[0.14em] text-success uppercase">
              A THOUGHT WORTH ACTING ON
            </span>
            <blockquote className="font-display text-[34px] sm:text-[42px] md:text-[50px] leading-[1.12] tracking-[-1.1px] font-bold text-on-surface">
              &ldquo;The next chapter of your business might begin with something you{' '}
              <span className="text-success">haven&apos;t built yet.</span>&rdquo;
            </blockquote>
            <cite className="not-italic font-mono text-[12px] tracking-[0.14em] text-on-surface-variant uppercase pt-1">
              Nouvrix
            </cite>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-outline shadow-md bg-surface">
              <ResilientImage
                src="/assets/home/quote_tablet.jpg"
                alt="Architectural wireframe tablet visualization in bright studio light"
                label="Nouvrix Product Architecture"
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 11. Final Dark CTA Banner */}
      <section className="bg-surface py-24">
        <div className="max-w-5xl mx-auto px-6 md:px-8">
          <div className="rounded-3xl bg-near-black text-on-dark-section border border-dark-border p-10 sm:p-14 md:p-16 text-center flex flex-col items-center gap-5">
            <h2 className="font-display text-[32px] md:text-[46px] leading-[1.1] tracking-[-0.9px] font-bold uppercase text-on-dark-section max-w-2xl text-balance">
              READY TO BUILD WHAT YOUR BUSINESS ACTUALLY NEEDS?
            </h2>
            <p className="font-body text-[17px] md:text-[18px] leading-[1.55] text-dark-section-muted max-w-xl">
              Start with a calm project assessment or review our provisional pricing guide.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-3">
              <button
                type="button"
                onClick={() => onNavigate('start-project')}
                className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-accent text-on-accent hover:bg-accent-container font-label text-[15px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Start Your Project</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('pricing')}
                className="inline-flex items-center justify-center px-8 py-3.5 rounded-full border border-dark-border text-on-dark-section hover:border-accent font-label text-[15px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                View Pricing
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
