import type { Article, Block, Span } from '../types';

const p = (...text: Span[]): Block => ({ type: 'paragraph', text });
const h2 = (id: string, text: string): Block => ({ type: 'heading', level: 2, id, text });
const h3 = (id: string, text: string): Block => ({ type: 'heading', level: 3, id, text });
const ul = (...items: Span[][]): Block => ({ type: 'list', items });
const checks = (...items: Span[][]): Block => ({ type: 'list', variant: 'check', items });
const b = (text: string): Span => ({ text, strong: true });

const RIES = 'https://startuplessonslearned.com/2009/08/minimum-viable-product-guide.html';
const RICE = 'https://www.intercom.com/blog/rice-simple-prioritization-for-product-managers/';
const ASVS = 'https://owasp.org/www-project-application-security-verification-standard/';
const WCAG = 'https://www.w3.org/TR/WCAG22/';

/**
 * DRAFT. Not approved for publication, so there is deliberately no `publishedAt`.
 * Editorial rules: no customer stories, statistics, results or personal anecdotes.
 * The gym waitlist example is hypothetical and labelled as such. The prioritisation framework is the
 * Nouvrix team's own; RICE is credited to its published source.
 */
export const article: Article = {
  slug: 'the-mvp-trap',
  status: 'draft',
  title: 'The MVP Trap: Why Building More Features Can Hurt Your Launch',
  description:
    'Why a bigger first release often delays learning, how validating a problem differs from building features, and a simple framework for scoping a focused launch.',
  excerpt:
    'A longer feature list feels safer, but it often just delays the moment you learn whether anyone needs the product. Here is how to scope a first release that teaches you something without cutting what must never be cut.',
  category: 'product-strategy',
  author: { name: 'The Nouvrix Team' },
  cover: { tone: 'dark', glyph: 'scissors' },
  related: ['before-you-build-an-app', 'what-happens-after-software-launch'],
  body: [
    p(
      'Every feature on a first-release list has a reason. Someone needs it, a competitor has it, or it would be embarrassing to launch without it. Add up enough reasonable decisions and you have a launch that is months late, costs far more than planned and still does not tell you whether the core idea works.',
    ),
    p(
      'That is the MVP trap, and it has a mirror image. Teams that have heard “keep it minimal” enough times sometimes use it to justify a product that is slow, confusing or careless with people’s data. Neither extreme serves you. This article is about the useful middle: a first release that is narrow in what it does and solid in how it does it.',
    ),

    h2('what-mvp-is-for', 'What an MVP is actually for'),
    p(
      'The term comes from the lean startup movement. Eric Ries’s widely cited definition describes the minimum viable product as ',
      { text: 'that version of a new product which allows a team to collect the maximum amount of validated learning about customers with the least effort', href: RIES },
      '. Notice what the definition measures: learning, not feature count and not even cost. An MVP is a tool for answering a question.',
    ),
    p(
      'That makes the first job to name the question. “Will plumbers use an app to schedule call-outs instead of a paper diary?” is a question. “Build a scheduling app” is not. Once the question is clear, the release only needs what is required to answer it with real people.',
    ),

    h2('problem-vs-features', 'Validating the problem is not the same as building features'),
    p(
      'Two different things get blurred together. Validating the problem means finding out whether the people you have in mind really have it, how they cope today, and whether it matters enough for them to change what they do. Validating a solution means finding out whether your particular approach helps. A large feature set tests neither well, because you cannot tell which part people value.',
    ),
    p('It helps to think of a ladder of evidence, where each rung costs more than the one below it:'),
    {
      type: 'list',
      ordered: true,
      items: [
        [b('Talk to the people who have the problem.'), ' Ask how they handle it now, and when it last went wrong. Listen for specifics rather than opinions about your idea.'],
        [b('Watch the current process.'), ' What people do often differs from what they say they do.'],
        [b('Run it by hand.'), ' Deliver the outcome manually, with spreadsheets, email or a person doing the work. If people will not use a manual version, software will not fix that.'],
        [b('Show a prototype.'), ' Clickable mock-ups test whether the idea makes sense before anything is built.'],
        [b('Build a narrow working version.'), ' One user type, one job, used by real people.'],
        [b('Widen it.'), ' Add what the evidence supports.'],
      ],
    },
    p(
      'Not every idea needs every rung, and some cannot be tested by hand. But if you are about to build and have skipped the first three, ask what the build will teach you that a conversation would not. If the honest answer is “nothing”, start lower on the ladder.',
    ),

    h2('how-features-hurt', 'How extra features hurt a launch'),
    ul(
      [b('They delay learning.'), ' Every week spent building is a week without real feedback.'],
      [b('They hide the signal.'), ' If people use a product with twenty features, you cannot tell which of them matters, or whether any does.'],
      [b('They add surface to maintain and secure.'), ' Each feature is more code, more screens and more ways for something to go wrong, forever.'],
      [b('They are harder to change.'), ' The more you have built, the harder it feels to admit it needs a different direction.'],
      [b('They dilute the message.'), ' A product that does one thing clearly is easier to explain and to try.'],
      [b('They multiply decisions.'), ' Each feature needs choices about design, rules and edge cases, and the team’s attention is finite.'],
    ),

    h2('minimal-not-careless', 'Minimal is not the same as careless'),
    p(
      'The opposite mistake is to treat “minimum” as permission to skip anything unglamorous. Some things are not features you can defer, because their absence harms real people or exposes you to real risk. A useful distinction is between a ',
      b('narrow'),
      ' product, which does few things, and a ',
      b('thin'),
      ' one, which does each thing badly. Aim for narrow.',
    ),
    p('What should not be cut from a first release will depend on the product, but usually includes:'),
    ul(
      [b('Basic security.'), ' Safe sign-in, access control so people see only their own information, protection of personal data and a way to recover from loss. The OWASP ', { text: 'Application Security Verification Standard', href: ASVS }, ' is a framework of security requirements for designing, developing and testing web applications and services, organised into levels so that the effort can match the risk.'],
      [b('Accessibility and basic usability.'), ' People with disabilities, and anyone on a small screen or slow connection, should be able to complete the core task. The W3C’s ', { text: 'Web Content Accessibility Guidelines (WCAG) 2.2', href: WCAG }, ' are the standard reference.'],
      [b('Legal and regulatory obligations.'), ' Privacy rules, payment rules and sector requirements do not wait for version two. Ask a qualified adviser what applies to you.'],
      [b('Reliability of the core job.'), ' If the one thing the product does fails often, the learning is spoiled.'],
      [b('A way to measure and to hear from users.'), ' Without it, a launch teaches you nothing.'],
    ),
    p(
      'These are not extras. They are part of the minimum for a product that real people will rely on, scaled to the risk. A prototype shown to five friends needs less than a tool that holds customers’ financial details.',
    ),

    h2('focused-first-release', 'How to define a focused first release'),
    {
      type: 'list',
      ordered: true,
      items: [
        [b('Name the riskiest assumption.'), ' What, if wrong, would make the whole idea fail? The release exists to test that.'],
        [b('Pick one user and one job.'), ' Our guide to ', { text: 'preparing to build an app', route: 'insight:before-you-build-an-app' }, ' covers how to phrase them.'],
        [b('Draw the shortest path.'), ' List the steps a person takes from arriving to getting the outcome. Anything not on that path is a candidate to defer.'],
        [b('Decide how you will judge it in advance.'), ' What result would make you continue, change direction or stop? Write it down before launch, while you are still objective.'],
        [b('Set a time limit.'), ' A fixed date forces choices. When something must be added, something else comes out.'],
      ],
    },

    h2('framework', 'A practical prioritisation framework'),
    p(
      'Many prioritisation methods score every feature on a single scale. That works poorly for a first release, because some items are not trade-offs at all: they are required. So sort first, then score. We suggest four buckets.',
    ),
    {
      type: 'table',
      caption: 'Four buckets for a first release',
      headers: ['Bucket', 'The question to ask', 'The rule'],
      rows: [
        ['Core path', 'Without this, can the person complete the one job?', 'In. Keep each item as simple as it can be.'],
        ['Safeguards', 'Would its absence put people, their data or our obligations at risk?', 'In, sized to the risk. Not negotiable for the sake of speed.'],
        ['Learning', 'Do we need this to answer the riskiest question?', 'In, usually small: measurement and a way to hear from users.'],
        ['Later', 'Is it helpful but not needed to complete the job or to learn?', 'Out for now. Record it with the evidence that would bring it back.'],
      ],
    },
    p(
      'Everything in the first three buckets is in scope, so the size of the release is the size of those buckets. If it is too large, the answer is not to cut safeguards. It is to narrow the core path, perhaps one user type or one scenario fewer.',
    ),
    p(
      'Items in “Later” can be ordered once real evidence arrives. One well-known scoring method is RICE, published by Intercom, which rates each idea on ',
      { text: 'reach, impact, confidence and effort', href: RICE },
      '. Use it after launch, when you have actual data about reach and impact rather than hopes.',
    ),

    h2('hypothetical-example', 'A hypothetical example'),
    p(
      'Imagine a small gym that wants software to manage waitlists for full classes. A first release might sort like this. These details are illustrative only.',
    ),
    ul(
      [b('Core path:'), ' show class availability, let a member join a waitlist, and notify them when a place opens.'],
      [b('Safeguards:'), ' secure sign-in, members can see only their own details, contact information protected, accessible forms, notifications that actually arrive, and backups of the data.'],
      [b('Learning:'), ' count how many waitlist notifications lead to someone taking the place, and a simple way for members to send feedback.'],
      [b('Later:'), ' online payments, loyalty points, multiple locations, a mobile app and custom branding.'],
    ),
    p(
      'This release is small, but nothing in it is careless. It also asks a clear question: do waitlist notifications fill places that would otherwise stay empty? If the answer is yes, the “Later” list has a reason to grow. If it is no, the gym has learned that cheaply.',
    ),

    h2('too-big-signs', 'Signs your first release is too big'),
    checks(
      ['You cannot state the question the release is meant to answer.'],
      ['There is more than one main type of user, each with different needs.'],
      ['The launch date has moved more than once because something was added.'],
      ['Features are justified mainly by “competitors have it”.'],
      ['The admin and back-office tools are larger than the part customers will use.'],
      ['Nobody can describe the core path in a minute.'],
      ['Items in the “Safeguards” bucket are being traded away to meet the date.'],
    ),
    p(
      'That last one is worth stopping on. If the date is under pressure, protect the safeguards and cut from the core path or the later list.',
    ),

    h2('after-launch', 'After launch, let evidence decide'),
    p(
      'Launching a focused release is the start of the work, not the end. Review the results against the decision rule you wrote beforehand, look at what people actually did, and only then promote items from “Later”. Remember too that a product needs looking after once it is live. See our article on ',
      { text: 'what happens after your software launch', route: 'insight:what-happens-after-software-launch' },
      '. And if an existing tool can test your idea with less effort than a build, our guide to ',
      { text: 'custom software versus SaaS', route: 'insight:custom-software-vs-saas' },
      ' can help you weigh that up.',
    ),

    h2('conclusion', 'The short version'),
    p(
      'Treat a first release as an experiment with a question, not a smaller version of the finished product. Validate the problem before you build, keep the core path narrow, protect the safeguards that real users depend on, and let evidence from real use decide what comes next. A small launch that teaches you something is worth more than a large one that arrives late and tells you nothing.',
    ),
  ],
  sources: [
    { title: 'Minimum Viable Product: a guide', publisher: 'Startup Lessons Learned (Eric Ries)', url: RIES },
    { title: 'RICE: Simple prioritization for product managers', publisher: 'Intercom', url: RICE },
    { title: 'OWASP Application Security Verification Standard (ASVS)', publisher: 'OWASP Foundation', url: ASVS },
    { title: 'Web Content Accessibility Guidelines (WCAG) 2.2', publisher: 'W3C', url: WCAG },
  ],
};
