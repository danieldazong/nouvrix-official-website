import type { Article, Block, Span } from '../types';

const p = (...text: Span[]): Block => ({ type: 'paragraph', text });
const h2 = (id: string, text: string): Block => ({ type: 'heading', level: 2, id, text });
const ul = (...items: Span[][]): Block => ({ type: 'list', items });
const checks = (...items: Span[][]): Block => ({ type: 'list', variant: 'check', items });
const b = (text: string): Span => ({ text, strong: true });

/**
 * DRAFT. Not approved for publication, so there is deliberately no `publishedAt`.
 * Editorial rules: no customer stories, statistics, results or personal anecdotes. Examples are hypothetical.
 */
export const article: Article = {
  slug: 'custom-software-vs-saas',
  status: 'draft',
  title: 'Custom Software vs. SaaS: How to Decide What’s Right for Your Business',
  description:
    'A practical way to choose between off-the-shelf SaaS and custom software: what to compare, where each one wins, and the questions that settle the decision.',
  excerpt:
    'Neither option is better in general. The useful question is where your business genuinely differs from everyone else’s, and whether that difference is worth building software around.',
  category: 'custom-software',
  author: { name: 'The Nouvrix Team' },
  cover: { tone: 'light', glyph: 'layers' },
  related: ['before-you-build-an-app', 'which-business-processes-worth-automating'],
  body: [
    p(
      'Few software decisions are argued about as loudly as this one. One camp says never build what you can subscribe to. The other says renting your core operations from a vendor is a slow way to lose control. Both are right some of the time, which is why a general answer is not much use to you.',
    ),
    p(
      'This article gives you a way to decide for your own situation. It starts with a simple split between the software that is ordinary and the software that makes your business different, then walks through what each option does well, where each one costs more than it first appears, and a checklist of questions that usually settles things.',
    ),

    h2('what-each-means', 'What we mean by SaaS and custom'),
    p(
      b('SaaS'),
      ' (software as a service) is a product built for many customers and rented, usually by subscription. You configure it, but the vendor decides what it can do and when it changes. ',
      b('Custom software'),
      ' is built for your business: you decide how it behaves, and you take on the cost of building and looking after it.',
    ),
    p(
      'The choice is rarely all or nothing. Most businesses end up with a mix: subscriptions for the ordinary parts, and custom software, or custom connections between tools, for the parts that are distinctive. Keep that in mind as you read.',
    ),

    h2('commodity-vs-differentiating', 'Start with what the software is for'),
    p(
      'Sort the work your software supports into two piles. The first is ordinary business machinery: email, accounting, payroll, document storage, basic scheduling. Every company needs it, nobody wins customers because of how they do it, and a mature product already exists. For this pile the default should be SaaS.',
    ),
    p(
      'The second pile is whatever makes your business hard to copy: how you quote, how you match supply to demand, how you onboard a certain kind of customer, a workflow your sector does differently. This is where off-the-shelf software tends to rub, because it was designed around the average customer, and you are trying not to be average.',
    ),
    p(
      'A hypothetical example: a regional equipment-hire company wins work by assembling quotes for custom bundles of equipment quickly. Its accounting and email should be off-the-shelf. Its quoting process is the thing worth examining, because it is what the company is actually good at.',
    ),

    h2('saas-strengths', 'What SaaS does well'),
    ul(
      [b('Speed to start.'), ' You can often be using it within days, not months, and learn what you need by using it.'],
      [b('Lower upfront cost.'), ' You pay as you go rather than funding a build before you know whether it works.'],
      [b('Maturity.'), ' A product used by many companies has usually met many of the problems you will meet.'],
      [b('Maintenance is not yours.'), ' The vendor runs the servers, ships fixes and updates the product. You are still responsible for how you configure it, who has access and what you put in it.'],
    ),

    h2('saas-limits', 'Where SaaS starts to hurt'),
    p('The problems tend to show up gradually, as the business grows into the product’s limits rather than on day one. Watch for:'),
    ul(
      [b('Workarounds piling up.'), ' If staff keep a spreadsheet beside the tool, or copy data between systems by hand, the product is telling you it does not fit.'],
      [b('Pricing that follows your growth.'), ' Per-user pricing feels cheap with five people and different with fifty. Ask what the bill looks like at double your current team.'],
      [b('A roadmap that is not yours.'), ' Features you rely on can change, move to a higher plan or disappear, and the vendor’s priorities will not match yours.'],
      [b('Integration limits.'), ' Some products connect to the other tools you use only partly, or only through an expensive plan.'],
      [b('Awkward exits.'), ' The longer you use a product, the more of your data and habits live inside it.'],
    ),

    h2('custom-strengths', 'What custom software does well'),
    ul(
      [b('It fits.'), ' The software follows your process, not the other way round.'],
      [b('You decide what changes.'), ' Improvements follow your priorities, and nothing is removed because a vendor decided to.'],
      [b('Your data model is yours.'), ' You choose what is stored and how it connects, which makes reporting and connecting other systems more straightforward.'],
      [b('A different cost shape.'), ' You pay to build it, then to run and improve it, rather than paying a subscription that scales with users.'],
    ),

    h2('custom-costs', 'Where custom costs more than it first seems'),
    ul(
      [b('Time.'), ' A build takes weeks or months before anyone uses it, and you decide a lot before you know what works.'],
      [b('The risk of building the wrong thing.'), ' A subscription lets you try before you commit. A build asks you to commit before you try, which is why a clear brief matters. ', { text: 'Our seven-question guide', route: 'insight:before-you-build-an-app' }, ' is a good place to start.'],
      [b('Upkeep.'), ' Software needs hosting, security updates, fixes and gradual change. That work does not stop at launch, and someone needs to own it.'],
      [b('Dependence on the builder.'), ' If the code is poorly documented or the accounts are in someone else’s name, you can be as locked in as with a vendor. Insist on owning the code, the accounts and the documentation.'],
    ),

    h2('compare-over-time', 'Compare total cost over time, not the price today'),
    p(
      'Whichever way you lean, work out the cost over three to five years rather than comparing a subscription price with a build quote. Include the items people forget: the staff time lost to workarounds, the cost of integrations, per-user pricing at your expected headcount, and for custom software, ongoing maintenance and the time it takes your own people to make decisions. Treat your numbers as ranges. They are estimates, and you will learn more by checking how sensitive the result is to your assumptions than by arguing about one figure.',
    ),
    {
      type: 'table',
      caption: 'How SaaS and custom software typically compare',
      headers: ['Factor', 'SaaS', 'Custom software'],
      rows: [
        ['Time to first use', 'Usually fast', 'Usually weeks to months'],
        ['Upfront cost', 'Typically lower', 'Typically higher'],
        ['Ongoing cost', 'Subscription, often growing with users or usage', 'Hosting, maintenance and improvements'],
        ['Fit to your process', 'You adapt to the product, within its settings', 'Designed around your process'],
        ['Control of the roadmap', 'The vendor’s', 'Yours'],
        ['Maintenance and security', 'Largely the vendor’s, plus your own configuration', 'Yours, or your builder’s by agreement'],
        ['Integrations', 'As far as the vendor and your plan allow', 'As far as you build them'],
        ['Leaving later', 'Depends on export options and contract terms', 'Depends on owning the code, accounts and documentation'],
      ],
    },

    h2('data-and-exit', 'Ask about data and exit before you commit'),
    p(
      'Whichever option you choose, decide how you could leave. For SaaS, ask whether you can export all of your data, in what format, and what happens to it when you cancel. Do not assume the answer is yes. Some products export only part of what you put in, or in formats that are hard to reuse.',
    ),
    p(
      'Regulation can help in some cases but should not be your plan. For example, Article 20 of the EU’s GDPR gives individuals a right, in certain circumstances, to receive personal data they provided in a ',
      { text: 'structured, commonly used and machine-readable format', href: 'https://gdpr-info.eu/art-20-gdpr/' },
      '. That is a right for the people the data is about, under conditions, and not a guarantee that your business can export everything from a product. If personal data is involved, ask a qualified adviser what applies to you.',
    ),
    p(
      'For custom software, the equivalent is ownership. Agree in writing who holds the code, the hosting and domain accounts, and the documentation, and what a handover would involve.',
    ),

    h2('decision-checklist', 'Questions that usually settle the decision'),
    p('Answer these honestly for the specific process you are considering. If most answers point one way, that is probably your answer.'),
    checks(
      [b('Is this process part of why customers choose us?'), ' If yes, lean custom. If it is ordinary machinery, lean SaaS.'],
      [b('Can we describe how we want it to work on a page or two?'), ' If not, start with SaaS and learn first.'],
      [b('Do staff keep inventing workarounds for the current tool?'), ' Frequent workarounds suggest a poor fit.'],
      [b('Does an existing product cover most of what we need?'), ' If it does, the remainder may be a small integration, not a build.'],
      [b('What would the subscription cost at twice our current team?'), ' If that number is alarming, include it in your comparison.'],
      [b('Can we get all our data out, in a usable form?'), ' If not, treat that as a cost.'],
      [b('Who would own the software after launch?'), ' If the honest answer is nobody, custom software is risky.'],
      [b('Is the requirement stable?'), ' Rapidly changing needs favour a flexible product while you work out what is stable.'],
    ),

    h2('middle-path', 'The middle path is usually the right one'),
    p(
      'Most sensible setups combine both. A common pattern is to buy the ordinary parts, build the part that makes you different, and connect them. Even a custom product should usually buy commodity pieces such as sign-in, payments and email delivery rather than rebuild them.',
    ),
    p(
      'Another is to start with SaaS, use it until its limits are clear, and then build only where it hurts. By then you know which workflows matter and what they need, which makes a later build smaller and better defined. If the gap between your tools is mostly about moving information between them, ',
      { text: 'integration and automation work', route: 'service:automation-integrations' },
      ' can be a smaller step than a full build, and our guide to ',
      { text: 'which processes are worth automating', route: 'insight:which-business-processes-worth-automating' },
      ' covers how to choose. If you do conclude a build is justified, see how we approach ',
      { text: 'custom web applications', route: 'service:web-applications' },
      '.',
    ),

    h2('conclusion', 'A rule of thumb'),
    p(
      'Buy what is ordinary and build what is distinctive, but only once you can say clearly what “distinctive” means for you. Begin with the process rather than the technology, compare costs over several years, and settle ownership and exit terms before you sign or commission anything. That order of decisions protects you whichever way you go.',
    ),
  ],
  sources: [
    {
      title: 'Art. 20 GDPR: Right to data portability',
      publisher: 'General Data Protection Regulation (gdpr-info.eu)',
      url: 'https://gdpr-info.eu/art-20-gdpr/',
    },
  ],
};
