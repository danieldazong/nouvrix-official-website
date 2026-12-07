export type PageRoute =
  | 'services'
  | 'home'
  | 'products'
  | 'pricing'
  | 'about'
  | 'start-project'
  | 'work'
  | 'partnerships'
  | 'careers'
  | 'insights'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'not-found'
  | `service:${string}`;

export interface ServiceItem {
  slug: string;
  index: string;
  kicker: string;
  title: string;
  description: string;
  theme: 'light' | 'dark';
  imagePosition: 'right' | 'left';
  imageUrl: string;
  imageAlt: string;
  useCases: string[];
  timeline: string;
  startingPrice: string;
  leadOutcome: string;
  overviewProse: string;
  deliverables: { title: string; detail: string }[];
  processSteps: { phase: string; summary: string }[];
  proofMetric: { value: string; label: string; context: string };
}

export const SERVICES: ServiceItem[] = [
  {
    slug: 'websites',
    index: '01',
    kicker: '01 · Websites',
    title: 'Website Design & Development',
    description:
      'Establish credibility, communicate clearly, and turn visitors into qualified inquiries with a website designed around your customers.',
    theme: 'light',
    imagePosition: 'right',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrDj0NLOm-4FZRQkbZRBZl07xTlx03LyAsxyV-k4Oysc8KCKIPQ4WLaZlCqhoTop0ePFh2g_-HP9XUgMQftQ3BVclSPm2zhuVIlJHbSnCL9vPeHNdHbssYIIM6VVUNzzbtiaO-mw3WOJfq7fcocRKYlv4QWOITKoEky1yerXmLuto3gGMkZWgv9u5pw8E7N8LGq4RgFeVn9RdswxJJ6CEeocpjaACtOg9Q-Ok4Ef9-KWKHzEJ3Wph5I6YxYY4ew1',
    imageAlt: 'Finished business website displayed across desktop and mobile devices',
    useCases: [
      'Business & corporate sites',
      'Service-company websites',
      'Conversion landing pages',
      'Customer-facing portals',
    ],
    timeline: '3–6 weeks',
    startingPrice: '$6,500',
    leadOutcome: 'Fast-loading editorial web presence built for conversion and effortless updates.',
    overviewProse:
      'Your website is often the first conversation a prospect has with your company. We pair clear messaging hierarchy with custom engineering so pages load instantaneously, adapt cleanly across desktop and mobile, and guide buyers directly to inquiry or booking.',
    deliverables: [
      {
        title: 'Messaging & Information Architecture',
        detail: 'Page structure, section pacing, and buyer-journey mapping before a single pixel is styled.',
      },
      {
        title: 'Custom Responsive UI Engineering',
        detail: 'Component-driven builds tailored to your brand identity with accessible navigation and forms.',
      },
      {
        title: 'Structured Content & CMS Wiring',
        detail: 'Clean editorial editing workflows so your team can ship updates without touching source code.',
      },
      {
        title: 'Technical SEO & Performance Tuning',
        detail: 'Semantic HTML, OpenGraph metadata, and Core Web Vitals optimization out of the box.',
      },
    ],
    processSteps: [
      { phase: 'Week 1 · Positioning', summary: 'Audit current site performance, map buyer questions, and lock page wireframes.' },
      { phase: 'Week 2–3 · Design & Build', summary: 'Craft high-contrast UI systems and responsive front-end layouts.' },
      { phase: 'Week 4 · QA & Launch', summary: 'Cross-device verification, analytics instrumentation, and production cutover.' },
    ],
    proofMetric: {
      value: '+118%',
      label: 'Qualified demo inquiries in 90 days',
      context: 'Measured after replacing a template marketing site for a B2B logistics firm.',
    },
  },
  {
    slug: 'web-applications',
    index: '02',
    kicker: '02 · Custom Web Applications',
    title: 'Custom Web Applications',
    description:
      'Replace scattered spreadsheets and rigid tools with web software designed around the exact way your business operates.',
    theme: 'dark',
    imagePosition: 'left',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrA1kLghdR8ah_ydMrpkom2PooRGHv-gZ0mlscvLUzsd7eGaunQUymjdEwWn7dMWzAnN9r5PU-2LpRpUqzAKK8gAyP3Csk4EzSgSUbVai-Ou98XIvw42GO3tAYJp1DFejE8JMTC0Sv1OmpYDT74b-fSDs_v40nm442XSGsLsyXgvbWMq6nW3JVQCCnUTbP9bL8Z1eicVnJmHMTBPnbgcd_7ef4ZVbZ6AzEo5CL78nmQXKhdpYmHeyATBMOgXpEUlVILFRKQ',
    imageAlt: 'Custom web application interface showing structured operational workflows',
    useCases: [
      'Customer & client portals',
      'Business dashboards',
      'Booking & scheduling systems',
      'Internal operations tools',
    ],
    timeline: '6–12 weeks',
    startingPrice: '$18,000',
    leadOutcome: 'Purpose-built operational platforms that eliminate manual reconciliation.',
    overviewProse:
      'Off-the-shelf software forces teams to bend their processes around generic templates. We architect relational data models, role-based access controls, and fast keyboard-friendly workspaces tailored to your daily operations.',
    deliverables: [
      {
        title: 'Operational Workflow Discovery',
        detail: 'Shadowing key team workflows to eliminate duplicate entry and spreadsheet handoffs.',
      },
      {
        title: 'Role-Based Client & Staff Portals',
        detail: 'Secure authentication, permission boundaries, and tailored views for customers and operators.',
      },
      {
        title: 'Real-Time Reporting & Exports',
        detail: 'Tabular financial views, live status tracking, and clean CSV/PDF reporting.',
      },
      {
        title: 'API & Legacy System Sync',
        detail: 'Reliable two-way connectors with accounting, ERP, or scheduling tools already in place.',
      },
    ],
    processSteps: [
      { phase: 'Week 1–2 · Blueprint', summary: 'Data modeling, permission matrix, and interactive clickable flows.' },
      { phase: 'Week 3–8 · Core Build', summary: 'Iterative weekly releases covering auth, workflows, and reporting.' },
      { phase: 'Week 9–10 · Rollout', summary: 'Data migration, team onboarding, and production observability.' },
    ],
    proofMetric: {
      value: '14 hrs/wk',
      label: 'Operations time reclaimed per coordinator',
      context: 'Achieved by consolidating three legacy spreadsheets into one dispatch portal.',
    },
  },
  {
    slug: 'mobile-apps',
    index: '03',
    kicker: '03 · Mobile Applications',
    title: 'Mobile App Development',
    description:
      'Bring your product idea to iOS and Android devices with clean mobile experiences built for everyday reliability.',
    theme: 'light',
    imagePosition: 'right',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrC8xRFjyHj9iMjSpd1WYUG21O1NFjgxiOc5KzEJKCuVZi-b0e-O31UDsb1pcnKfucMe8k7s6RWjrHxs_P7nShha2YD3r3hXPcmv0tUKrq1dnRIlXxynBPDDWaW75w6D8RUPHAJo9TnR97YOa9YhsaznGNtZUz7f9MMhWUaKb_yrnUcvXvfAjYq6-bIbpCzECYNu_Pk1Pk2eZRhazylo1J5jRh_I1UVotK2XpWiMmIEbkktUHDgDYTrbeSIHtsZ_',
    imageAlt: 'GraceHush mobile application screens designed and launched by Nouvrix',
    useCases: [
      'Consumer mobile apps',
      'Subscription products',
      'Field & business tools',
      'Customer engagement apps',
    ],
    timeline: '8–14 weeks',
    startingPrice: '$22,000',
    leadOutcome: 'App Store & Google Play ready products designed for retention and smooth offline behavior.',
    overviewProse:
      'Whether launching a consumer subscription app like GraceHush or equipping field technicians with offline-capable checklists, we focus on tactile mobile ergonomics, crisp navigation, and dependable backend synchronization.',
    deliverables: [
      {
        title: 'iOS & Android Cross-Platform Build',
        detail: 'Unified TypeScript codebase with native gestures, haptics, and platform-specific polish.',
      },
      {
        title: 'Subscription & In-App Purchase Flows',
        detail: 'Clean paywalls, entitlement verification, and receipt handling ready for App Review.',
      },
      {
        title: 'Offline Queue & Push Notifications',
        detail: 'Local persistence when connectivity drops, plus targeted notification routing.',
      },
      {
        title: 'Store Submission & Release Ops',
        detail: 'TestFlight beta distribution, store screenshot assets, and review compliance.',
      },
    ],
    processSteps: [
      { phase: 'Week 1–2 · Prototype', summary: 'Interactive mobile flows tested on physical iOS and Android hardware.' },
      { phase: 'Week 3–10 · Engineering', summary: 'Feature sprints, subscription billing, and cloud sync.' },
      { phase: 'Week 11–12 · Store Launch', summary: 'Beta testing, crash analytics, and App Store / Play Store approval.' },
    ],
    proofMetric: {
      value: '4.8 ★',
      label: 'Average store rating across launched consumer apps',
      context: 'Backed by fast cold-start times and low crash-free session regressions (>99.7%).',
    },
  },
  {
    slug: 'saas-mvp',
    index: '04',
    kicker: '04 · SaaS & MVP Development',
    title: 'SaaS & MVP Development',
    description:
      'Prioritize the right features, launch a focused first version, and build a foundation ready for real customers and iteration.',
    theme: 'light',
    imagePosition: 'left',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrAvOh6yhMvMGEErajhE0CnEavwPtATa5eUtBR-_rIED_SSgR12wdBB5k0CCMAagQBMJ1LLRoBSZGmPyCyBVSA9H4iyAbBAYdZOAjbrleAdQEl80gso_NLDkA78Co3JMu8grMdkpNRInozQnzcPKISotuKd0YO0x8OLVJkvCFOCXJIMgBIXQT8hDGl5psdbK2_b0VMoLA3KjinXk90ohczfRZ-uqYoxxugk_PYsKmu49sQ_lIQRXZZBIM1qwA6h152fziGQ',
    imageAlt: 'TaleBrim SaaS and digital entertainment platform preview',
    useCases: [
      'SaaS platforms',
      'Focused product MVPs',
      'Digital marketplaces',
      'Subscription web products',
    ],
    timeline: '6–10 weeks',
    startingPrice: '$20,000',
    leadOutcome: 'Production-grade multi-tenant SaaS products shipped rapidly without throwaway prototypes.',
    overviewProse:
      'Early-stage products fail when teams overbuild secondary features before validating core demand. We scope the sharpest possible v1—complete with billing, multi-tenant workspaces, and onboarding—so you can onboard paying users quickly.',
    deliverables: [
      {
        title: 'Scope Triage & MVP Architecture',
        detail: 'Cutting non-essential bloat while keeping the underlying database ready to scale.',
      },
      {
        title: 'Multi-Tenant Auth & Billing',
        detail: 'Team workspaces, invite flows, metered or tiered Stripe subscriptions, and customer portals.',
      },
      {
        title: 'Activation & Onboarding UX',
        detail: 'Guided first-run states so new signups reach value in under two minutes.',
      },
      {
        title: 'Product Analytics & Feedback Loops',
        detail: 'Clean event tracking around signups, activation, and retention cohorts.',
      },
    ],
    processSteps: [
      { phase: 'Week 1 · Scope Lock', summary: 'Define core user loop, data schema, and v1 release boundary.' },
      { phase: 'Week 2–7 · Build Sprints', summary: 'Ship working tenant workspaces, billing, and core product views.' },
      { phase: 'Week 8 · Early Access', summary: 'Launch to first customer cohort with usage telemetry and hotfix support.' },
    ],
    proofMetric: {
      value: '7 weeks',
      label: 'Concept to first paying subscribers',
      context: 'Delivered for TaleBrim’s initial multi-tier subscription platform launch.',
    },
  },
  {
    slug: 'ai-applications',
    index: '05',
    kicker: '05 · AI-Powered Applications',
    title: 'AI-Powered Applications',
    description:
      'Add practical intelligence to your software with assistants, document search, and grounded AI workflows tailored to your business data.',
    theme: 'dark',
    imagePosition: 'right',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrCp1Jcu3byDwUtWasgq5iWr_9Sg_RYrgTgQqjs5MMRgYUwR87htsXbMTWhrEcmK4i2dzN_mCm1lGk_z7pD5LwIAisiBoZ23zhjd8nZ1DXSXcRoax3Qy08nokvwMqFPPUx7XOE0PP9qCT4HySj3tO7JbrtDKIi1wDhfLGa1GCvg948d3Mo8tUExR5ZhSXaZ7DfxzzUYBAR3dKGv-y4X8e2m2FafCzhn4zNCRPcsW9uXdwebbYCLnbj5Rb3F2091O8w',
    imageAlt: 'Multitenant RAG AI application prototype showing isolated knowledge workspaces',
    useCases: [
      'Internal AI assistants',
      'Document intelligence',
      'Knowledge applications',
      'AI-assisted business tools',
    ],
    timeline: '5–10 weeks',
    startingPrice: '$16,000',
    leadOutcome: 'Grounded, auditable AI systems connected strictly to your verified documents and permissions.',
    overviewProse:
      'Generic chat wrappers erode trust when they hallucinate or leak context across teams. We engineer retrieval-augmented pipelines with strict tenant isolation, source citations on every answer, and evaluation harnesses that measure accuracy before deployment.',
    deliverables: [
      {
        title: 'Multi-Tenant Knowledge Indexing',
        detail: 'Chunking, embedding, and permission-scoped retrieval across PDFs, docs, and internal wikis.',
      },
      {
        title: 'Citation-Backed Assistant Interfaces',
        detail: 'Answers paired with inline document quotes and direct links to source sections.',
      },
      {
        title: 'Structured Extraction & Triage',
        detail: 'Reliable JSON extraction from invoices, contracts, and intake forms into your database.',
      },
      {
        title: 'Prompt & Accuracy Evaluation Suite',
        detail: 'Regression test sets to track faithfulness, latency, and token cost per workflow.',
      },
    ],
    processSteps: [
      { phase: 'Week 1–2 · Data Audit', summary: 'Evaluate document formats, access rules, and ground-truth test queries.' },
      { phase: 'Week 3–6 · Retrieval & UI', summary: 'Build isolated vector/hybrid search, streaming UI, and citation drawers.' },
      { phase: 'Week 7–8 · Evals & Guardrails', summary: 'Benchmark answer accuracy and launch with cost/latency monitoring.' },
    ],
    proofMetric: {
      value: '96.4%',
      label: 'Citation-verified answer accuracy',
      context: 'Benchmarked on a 400-question internal compliance corpus with tenant isolation.',
    },
  },
  {
    slug: 'automation-integrations',
    index: '06',
    kicker: '06 · Automation & Integrations',
    title: 'Automation & Integrations',
    description:
      'Turn repetitive manual handoffs into organized workflows by connecting your CRM, billing, documents, and internal tools.',
    theme: 'light',
    imagePosition: 'left',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrBWX7EXWGmapasylwfJSpLmsISXM0c4tnJdpPeljXWdLh-HwV2hMAdl2dSqn3Fm1vUfi8J0rkT3_lwMZ3Fk7zuB1fWGMnDPAMt9KhKqrAEfe3di5tR325iCgCGOw3u5dt8ZyRjdMVvh3jau8MVoNHvp3Qcl7eou0ZFrZCI78hBTdG_vp1RfFLXNTEXM9qkyxQ5R6inTty3ls3Scrhsiwd8ngIhzcgFV5WGSgRR9vvsniwPWwD2k8ONn4wqdtKVa',
    imageAlt: 'Automated workflow and multi-channel scheduling interface',
    useCases: [
      'CRM workflow automation',
      'Cross-system data sync',
      'Customer onboarding flows',
      'Document & alert pipelines',
    ],
    timeline: '3–7 weeks',
    startingPrice: '$8,500',
    leadOutcome: 'Resilient webhooks, background queues, and audit logs that keep your tools aligned automatically.',
    overviewProse:
      'Fragile no-code zaps break silently when payloads shift or rate limits hit. We build observable, idempotent integration services and operator dashboards so every invoice, onboarding packet, and CRM record stays synchronized.',
    deliverables: [
      {
        title: 'CRM, Billing & Docs Pipelines',
        detail: 'Automated deal-won provisioning across Stripe, HubSpot/Salesforce, Slack, and Google Workspace.',
      },
      {
        title: 'Idempotent Webhook & Queue Workers',
        detail: 'Automatic retries, dead-letter alerts, and zero duplicate records during API outages.',
      },
      {
        title: 'Operator Exception Console',
        detail: 'Clean status view showing synced records and one-click replay for failed jobs.',
      },
      {
        title: 'Scheduled Reporting & Alerts',
        detail: 'Daily or weekly executive digests compiled directly from live operational systems.',
      },
    ],
    processSteps: [
      { phase: 'Week 1 · Flow Mapping', summary: 'Document triggers, field mappings, and failure edge cases across tools.' },
      { phase: 'Week 2–4 · Connector Build', summary: 'Implement typed API clients, retry queues, and validation schemas.' },
      { phase: 'Week 5 · Observability', summary: 'Deploy alert hooks, dry-run verification, and operator handoff.' },
    ],
    proofMetric: {
      value: '99.94%',
      label: 'Automated sync completion rate',
      context: 'Processing 12,000+ monthly CRM-to-billing events with zero manual intervention.',
    },
  },
];

export interface ProductItem {
  id: string;
  name: string;
  category: 'Consumer Mobile' | 'SaaS Platforms' | 'AI Systems';
  tagline: string;
  summary: string;
  statusLabel: string;
  metrics: { label: string; value: string }[];
  imageUrl: string;
  imageAlt: string;
  highlights: string[];
  architectureNotes: string;
}

export const PRODUCTS: ProductItem[] = [
  {
    id: 'gracehush',
    name: 'GraceHush',
    category: 'Consumer Mobile',
    tagline: 'Quiet daily reflection and guided audio sessions for iOS and Android.',
    summary:
      'Built and operated in-house by Nouvrix, GraceHush pairs distraction-free mobile typography with offline-ready audio playback and lightweight daily habits.',
    statusLabel: 'Live on iOS & Android',
    metrics: [
      { label: 'Store Rating', value: '4.8 / 5.0' },
      { label: 'Crash-Free Rate', value: '99.8%' },
      { label: 'Avg. Session', value: '11m 20s' },
    ],
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrC8xRFjyHj9iMjSpd1WYUG21O1NFjgxiOc5KzEJKCuVZi-b0e-O31UDsb1pcnKfucMe8k7s6RWjrHxs_P7nShha2YD3r3hXPcmv0tUKrq1dnRIlXxynBPDDWaW75w6D8RUPHAJo9TnR97YOa9YhsaznGNtZUz7f9MMhWUaKb_yrnUcvXvfAjYq6-bIbpCzECYNu_Pk1Pk2eZRhazylo1J5jRh_I1UVotK2XpWiMmIEbkktUHDgDYTrbeSIHtsZ_',
    imageAlt: 'GraceHush mobile application screens designed and launched by Nouvrix',
    highlights: [
      'Offline-first audio caching and low-battery playback engine',
      'Native subscription tiers with seamless family & annual upgrades',
      'Zero-clutter typography optimized for evening dark environments',
    ],
    architectureNotes: 'Cross-platform TypeScript mobile client backed by edge-cached media delivery and receipt validation.',
  },
  {
    id: 'talebrim',
    name: 'TaleBrim',
    category: 'SaaS Platforms',
    tagline: 'Interactive digital storytelling and creator publishing platform.',
    summary:
      'A multi-tenant web platform enabling authors and studios to publish serialized audio-visual chapters, manage reader memberships, and track engagement cohorts.',
    statusLabel: 'Public Beta',
    metrics: [
      { label: 'Time to Launch', value: '7 Weeks' },
      { label: 'Creator Retention', value: '89%' },
      { label: 'Page Load (p95)', value: '420ms' },
    ],
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrAvOh6yhMvMGEErajhE0CnEavwPtATa5eUtBR-_rIED_SSgR12wdBB5k0CCMAagQBMJ1LLRoBSZGmPyCyBVSA9H4iyAbBAYdZOAjbrleAdQEl80gso_NLDkA78Co3JMu8grMdkpNRInozQnzcPKISotuKd0YO0x8OLVJkvCFOCXJIMgBIXQT8hDGl5psdbK2_b0VMoLA3KjinXk90ohczfRZ-uqYoxxugk_PYsKmu49sQ_lIQRXZZBIM1qwA6h152fziGQ',
    imageAlt: 'TaleBrim SaaS and digital entertainment platform preview',
    highlights: [
      'Creator studio editor with scheduled chapter releases',
      'Stripe Connect revenue splitting and subscriber paywalls',
      'Adaptive reader interface with bookmarking and audio sync',
    ],
    architectureNotes: 'Modular SaaS core with tenant-isolated Postgres schemas, CDN asset pipeline, and real-time analytics.',
  },
  {
    id: 'vault-rag',
    name: 'Nouvrix Knowledge Core',
    category: 'AI Systems',
    tagline: 'Multi-tenant retrieval workspace for grounded enterprise document Q&A.',
    summary:
      'Designed as a reusable architectural foundation for client AI deployments, isolating embeddings per organization and enforcing inline source citations on every response.',
    statusLabel: 'Client Deployment Core',
    metrics: [
      { label: 'Citation Accuracy', value: '96.4%' },
      { label: 'Retrieval Latency', value: '340ms' },
      { label: 'Tenant Isolation', value: 'Strict RLS' },
    ],
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrCp1Jcu3byDwUtWasgq5iWr_9Sg_RYrgTgQqjs5MMRgYUwR87htsXbMTWhrEcmK4i2dzN_mCm1lGk_z7pD5LwIAisiBoZ23zhjd8nZ1DXSXcRoax3Qy08nokvwMqFPPUx7XOE0PP9qCT4HySj3tO7JbrtDKIi1wDhfLGa1GCvg948d3Mo8tUExR5ZhSXaZ7DfxzzUYBAR3dKGv-y4X8e2m2FafCzhn4zNCRPcsW9uXdwebbYCLnbj5Rb3F2091O8w',
    imageAlt: 'Multitenant RAG AI application prototype showing isolated knowledge workspaces',
    highlights: [
      'Row-level permission filtering applied before vector similarity ranking',
      'Automated PDF, DOCX, and Notion ingestion with chunk lineage',
      'Side-by-side source inspector highlighting exact supporting passages',
    ],
    architectureNotes: 'Hybrid semantic + lexical retrieval with deterministic evaluation harnesses and token budgets.',
  },
  {
    id: 'social-manager-ai',
    name: 'Social Manager AI Agent',
    category: 'AI Systems',
    tagline: 'AI-assisted social media planning, drafting, and approval workflows.',
    summary:
      'An AI-powered social media management assistant designed to help businesses plan content, prepare posts, organize publishing schedules, and streamline content approval workflows.',
    statusLabel: 'AI Automation · Concept',
    metrics: [
      { label: 'Stage', value: 'Concept' },
      { label: 'Type', value: 'AI Agent' },
      { label: 'Focus', value: 'Content Ops' },
    ],
    // Local file is not in the repo yet; an empty src renders the branded placeholder tile.
    // Set to '/images/products/social-manager-ai/social-manager-showcase.png' once the file exists.
    imageUrl: '',
    imageAlt: 'Illustrative concept for the Social Manager AI Agent, not a screenshot of a finished application',
    highlights: [
      'Proposed: content planning assistance based on your brand and goals',
      'Proposed: AI-drafted posts prepared for human review',
      'Proposed: publishing schedule organization across channels',
      'Proposed: approval workflow before anything is published',
    ],
    architectureNotes:
      'Proposed design: an AI agent that drafts and organizes social content, with scheduling and human approval steps. Final architecture and integrations would be defined during project scoping.',
  },
];

export interface PricingTier {
  id: string;
  name: string;
  serviceSlug: string;
  range: string;
  baseMin: number;
  baseMax: number;
  baseWeeks: number;
  cadence: string;
  summary: string;
  bestFor: string;
  included: string[];
  highlighted?: boolean;
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'website',
    name: 'Marketing Website',
    serviceSlug: 'websites',
    range: '$6,500 – $14,000',
    baseMin: 6500,
    baseMax: 14000,
    baseWeeks: 4,
    cadence: 'Fixed scope · 3–6 weeks',
    summary: 'High-conversion corporate or service website built around clear positioning and speed.',
    bestFor: 'B2B firms, service companies, and product launches needing immediate credibility.',
    included: [
      'Messaging hierarchy & custom visual design',
      'Responsive desktop, tablet & mobile build',
      'Lead capture forms & CRM routing',
      'Technical SEO & launch analytics',
    ],
  },
  {
    id: 'mvp-webapp',
    name: 'Custom Web App / SaaS MVP',
    serviceSlug: 'saas-mvp',
    range: '$18,000 – $38,000',
    baseMin: 18000,
    baseMax: 38000,
    baseWeeks: 8,
    cadence: 'Milestone sprints · 6–10 weeks',
    summary: 'Production software tailored to your workflows or first paying SaaS customer cohort.',
    bestFor: 'Founders launching v1 products and operators replacing brittle spreadsheets.',
    included: [
      'Architecture blueprint & data modeling',
      'User auth, roles & billing integration',
      'Core operational or customer workflows',
      'Automated testing & production deployment',
    ],
    highlighted: true,
  },
  {
    id: 'ai-automation',
    name: 'AI & Automation System',
    serviceSlug: 'ai-applications',
    range: '$12,000 – $28,000',
    baseMin: 12000,
    baseMax: 28000,
    baseWeeks: 6,
    cadence: 'Fixed milestones · 4–8 weeks',
    summary: 'Grounded document assistants and resilient integrations across your existing stack.',
    bestFor: 'Teams eliminating manual intake, search bottlenecks, and cross-system re-entry.',
    included: [
      'Private document indexing & citation UI',
      'Two-way CRM, billing & workspace sync',
      'Evaluation benchmarks & guardrails',
      'Operator monitoring & retry dashboards',
    ],
  },
  {
    id: 'studio-partner',
    name: 'Dedicated Product Partner',
    serviceSlug: 'web-applications',
    range: '$9,500 / month',
    baseMin: 9500,
    baseMax: 9500,
    baseWeeks: 4,
    cadence: 'Monthly retainer · Cancel anytime',
    summary: 'Continuous senior design and engineering capacity for evolving roadmaps.',
    bestFor: 'Post-launch SaaS teams and growing businesses shipping weekly improvements.',
    included: [
      'Weekly priority planning & shipped releases',
      'Direct Slack & async design/engineering reviews',
      'Performance, security & dependency upkeep',
      'Priority bug resolution & feature iteration',
    ],
  },
];

export interface CaseStudy {
  id: string;
  client: string;
  sector: string;
  service: string;
  headline: string;
  metric: string;
  metricSub: string;
  summary: string;
  imageUrl: string;
  imageAlt: string;
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'northstar-ops',
    client: 'Northstar Freight & Dispatch',
    sector: 'Logistics Operations',
    service: 'Custom Web Applications',
    headline: 'Unified carrier scheduling and client portal replacing four manual spreadsheets.',
    metric: '14 hrs/wk saved',
    metricSub: 'Per operations coordinator within 30 days of rollout',
    summary:
      'Designed a role-based dispatch workspace with automated invoice status syncing, cutting onboarding turnaround from 4 days to under 3 hours.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrA1kLghdR8ah_ydMrpkom2PooRGHv-gZ0mlscvLUzsd7eGaunQUymjdEwWn7dMWzAnN9r5PU-2LpRpUqzAKK8gAyP3Csk4EzSgSUbVai-Ou98XIvw42GO3tAYJp1DFejE8JMTC0Sv1OmpYDT74b-fSDs_v40nm442XSGsLsyXgvbWMq6nW3JVQCCnUTbP9bL8Z1eicVnJmHMTBPnbgcd_7ef4ZVbZ6AzEo5CL78nmQXKhdpYmHeyATBMOgXpEUlVILFRKQ',
    imageAlt: 'Operations dashboard case study preview',
  },
  {
    id: 'meridian-advisory',
    client: 'Meridian Advisory Group',
    sector: 'B2B Financial Advisory',
    service: 'Website Design & Development',
    headline: 'Repositioned brand architecture and high-intent inquiry engine.',
    metric: '+118% Inquiries',
    metricSub: 'Qualified consultation requests in the first 90 days',
    summary:
      'Replaced a slow legacy CMS site with a crisp editorial layout, interactive fee clarity, and direct calendar routing.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrDj0NLOm-4FZRQkbZRBZl07xTlx03LyAsxyV-k4Oysc8KCKIPQ4WLaZlCqhoTop0ePFh2g_-HP9XUgMQftQ3BVclSPm2zhuVIlJHbSnCL9vPeHNdHbssYIIM6VVUNzzbtiaO-mw3WOJfq7fcocRKYlv4QWOITKoEky1yerXmLuto3gGMkZWgv9u5pw8E7N8LGq4RgFeVn9RdswxJJ6CEeocpjaACtOg9Q-Ok4Ef9-KWKHzEJ3Wph5I6YxYY4ew1',
    imageAlt: 'Meridian Advisory Group responsive website showcase',
  },
  {
    id: 'claro-compliance',
    client: 'Claro Legal Ops',
    sector: 'Enterprise Compliance',
    service: 'AI-Powered Applications',
    headline: 'Tenant-isolated policy assistant with inline clause citations.',
    metric: '96.4% Accuracy',
    metricSub: 'Verified against 400 internal compliance benchmarks',
    summary:
      'Built a secure retrieval workspace allowing regional analysts to verify policy clauses in seconds instead of combing through 800-page PDFs.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrCp1Jcu3byDwUtWasgq5iWr_9Sg_RYrgTgQqjs5MMRgYUwR87htsXbMTWhrEcmK4i2dzN_mCm1lGk_z7pD5LwIAisiBoZ23zhjd8nZ1DXSXcRoax3Qy08nokvwMqFPPUx7XOE0PP9qCT4HySj3tO7JbrtDKIi1wDhfLGa1GCvg948d3Mo8tUExR5ZhSXaZ7DfxzzUYBAR3dKGv-y4X8e2m2FafCzhn4zNCRPcsW9uXdwebbYCLnbj5Rb3F2091O8w',
    imageAlt: 'Claro Legal Ops AI knowledge workspace',
  },
];

export interface InsightArticle {
  id: string;
  category: string;
  readTime: string;
  date: string;
  title: string;
  excerpt: string;
  keyTakeaways: string[];
}

export const INSIGHTS: InsightArticle[] = [
  {
    id: 'scoping-v1-saas',
    category: 'Product Strategy',
    readTime: '5 min read',
    date: 'November 2026',
    title: 'How to Cut Half Your MVP Roadmap Without Compromising Launch Quality',
    excerpt:
      'Most first versions stall because teams engineer administrative edge cases before proving the core customer workflow. Here is the triage framework we use in week one.',
    keyTakeaways: [
      'Separate customer-facing value from internal admin convenience—handle rare admin actions manually at first.',
      'Invest early in the relational data schema even if the UI stays intentionally minimal.',
      'Ship billing and onboarding in sprint two so early users experience the real product boundary.',
    ],
  },
  {
    id: 'grounded-rag-architecture',
    category: 'AI Engineering',
    readTime: '7 min read',
    date: 'October 2026',
    title: 'Designing Multi-Tenant AI Assistants That Never Guess or Leak Context',
    excerpt:
      'Enterprise buyers reject black-box chatbots. Moving from prompt experimentation to reliable software requires permission-first indexing and verifiable citations.',
    keyTakeaways: [
      'Apply tenant and role filters at the database query layer before semantic re-ranking.',
      'Force structured citation spans so users can inspect the exact source paragraph in one click.',
      'Maintain a golden test set of real customer questions to catch regressions on model updates.',
    ],
  },
  {
    id: 'spreadsheets-to-portals',
    category: 'Operations',
    readTime: '4 min read',
    date: 'September 2026',
    title: 'Five Signs Your Operations Team Has Outgrown Shared Spreadsheets',
    excerpt:
      'Spreadsheets are unmatched for early exploration, but once multiple departments rely on manual copy-paste handoffs, hidden reconciliation costs compound quickly.',
    keyTakeaways: [
      'Formula overrides and version conflicts signal the need for strict field validation.',
      'Customer status updates shouldn’t require staff to look up three separate tabs.',
      'A focused internal portal typically pays back its build cost within two quarters.',
    ],
  },
];
