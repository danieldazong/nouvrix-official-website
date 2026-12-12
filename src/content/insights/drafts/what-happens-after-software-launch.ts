import type { Article, Block, Span } from '../types';

const p = (...text: Span[]): Block => ({ type: 'paragraph', text });
const h2 = (id: string, text: string): Block => ({ type: 'heading', level: 2, id, text });
const h3 = (id: string, text: string): Block => ({ type: 'heading', level: 3, id, text });
const ul = (...items: Span[][]): Block => ({ type: 'list', items });
const checks = (...items: Span[][]): Block => ({ type: 'list', variant: 'check', items });
const b = (text: string): Span => ({ text, strong: true });

const SRE_MONITORING = 'https://sre.google/sre-book/monitoring-distributed-systems/';
const SRE_POSTMORTEM = 'https://sre.google/sre-book/postmortem-culture/';
const NIST_IR = 'https://csrc.nist.gov/pubs/sp/800/61/r3/final';
const NCSC_OFFLINE = 'https://www.ncsc.gov.uk/blog-post/offline-backups-in-an-online-world';
const OWASP_A03 = 'https://owasp.org/Top10/2025/A03_2025-Software_Supply_Chain_Failures/';
const OWASP_A09 = 'https://owasp.org/Top10/2025/A09_2025-Security_Logging_and_Alerting_Failures/';
const CISA_KEV = 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog';
const GDPR_33 = 'https://gdpr-info.eu/art-33-gdpr/';

/**
 * DRAFT. Not approved for publication, so there is deliberately no `publishedAt`.
 * Editorial rules: no customer stories, statistics, benchmarks or personal anecdotes.
 * No "percentage of build cost" rules of thumb are given: there is no authoritative source for one.
 */
export const article: Article = {
  slug: 'what-happens-after-software-launch',
  status: 'draft',
  title: 'What Happens After Your Software Launch?',
  description:
    'Launching software is the start of running it. What to plan for after go-live: monitoring, updates, backups, support, incident response and ongoing costs.',
  excerpt:
    'Launch day is when software becomes available. Operating it, keeping it working, safe and useful, is a different job that never really ends. Here is what it involves and how to plan for it.',
  category: 'security-reliability',
  author: { name: 'The Nouvrix Team' },
  cover: { tone: 'light', glyph: 'wrench' },
  related: ['the-mvp-trap', 'before-you-build-an-app'],
  body: [
    p(
      'A launch has a date, a team that is paying attention and a feeling of finishing. Running software has none of those. It is a steady, mostly unglamorous responsibility: keeping the system available, fixing what breaks, updating what ages, answering the people who use it and noticing problems before they do.',
    ),
    p(
      'Businesses that treat launch as the finish line tend to discover the difference at an inconvenient moment, for example when something stops working on a Friday evening and nobody knows whose job it is. This article describes what the work after launch involves, so you can plan for it, budget for it and assign it to someone in advance.',
    ),

    h2('launching-vs-operating', 'Launching and operating are different jobs'),
    ul(
      [b('Launching'), ' is a project: it has a start, an end and a feature list. Success means it went live.'],
      [b('Operating'), ' is a service: it has no end date. Success means it keeps working, stays secure, and keeps meeting the needs of the people who rely on it.'],
    ),
    p(
      'The skills overlap but are not identical. Building is about creating something new. Operating is about keeping something existing healthy, which means watching it, updating it and responding when it misbehaves. Both need time and money, and the second is the one most often left out of plans.',
    ),

    h2('monitoring', 'Monitoring: knowing before your customers tell you'),
    p(
      'If the first sign of a problem is a customer’s angry email, monitoring is missing. At a minimum, you want to know whether the service is reachable, whether it is producing errors, whether it is getting slower and whether the things that matter to the business, such as sign-ups, orders and payments, are still happening.',
    ),
    p(
      'Google’s Site Reliability Engineering book offers a helpful shorthand in its chapter on ',
      { text: 'monitoring distributed systems', href: SRE_MONITORING },
      ': the four golden signals of latency, traffic, errors and saturation. In plain terms, that is how quickly it responds, how much it is being used, how often it fails and how close it is to running out of capacity.',
    ),
    p('Good monitoring also depends on what happens when something is wrong:'),
    ul(
      [b('Alerts should be actionable.'), ' If people get dozens of alerts they cannot act on, they learn to ignore them. Alert on what needs a human, and record the rest.'],
      [b('Alerts should reach a named person.'), ' A message to a shared inbox that nobody watches is not monitoring.'],
      [b('Logs should be kept and reviewable.'), ' The OWASP Top 10:2025 lists ', { text: 'Security Logging and Alerting Failures', href: OWASP_A09 }, ' as a risk category, and notes that the name was changed to emphasise the alerting needed to prompt action on what the logs show.'],
    ),

    h2('maintenance', 'Maintenance and updates'),
    p(
      'Software ages even if you never change it. The frameworks, libraries and services it depends on release fixes, change how they work and eventually stop being supported. Leaving them alone does not make them safe. It makes the eventual update larger and riskier.',
    ),
    p(
      'OWASP’s 2025 list names ',
      { text: 'Software Supply Chain Failures', href: OWASP_A03 },
      ' as a category. OWASP explains that the risk first appeared as “using components with known vulnerabilities” and has since grown to include supply chain failures more broadly, not only known vulnerabilities. A sensible routine is to keep dependencies current in small, regular steps, test each update before release, and keep a way to roll back.',
    ),
    p('Maintenance is also more than security. It includes fixing bugs, adjusting to changes in connected services, handling growing amounts of data, and small improvements as people use the product in ways you did not predict.'),

    h2('security-updates', 'Security updates are routine, not emergencies'),
    p(
      'You cannot fix everything at once, so you need a way to decide what comes first. One useful input is CISA’s ',
      { text: 'Known Exploited Vulnerabilities catalog', href: CISA_KEV },
      ', a list of vulnerabilities that have been exploited in the wild. CISA advises organisations to use it as an input to their vulnerability-management prioritisation. A flaw known to be under active attack deserves faster attention than one that is only theoretical.',
    ),
    p('Beyond patching, keep a short list of recurring security chores:'),
    ul(
      ['Remove access when someone leaves, and review who has administrator rights.'],
      ['Rotate keys and passwords that may have been shared or exposed.'],
      ['Check that sign-in protections, such as two-step verification, are switched on for staff accounts and for the services the software depends on.'],
      ['Review what the system stores, and delete what is no longer needed.'],
    ),

    h2('backups', 'Backups you have actually restored'),
    p(
      'A backup is not a comfort until you have proved you can restore from it. The question to answer in advance is how much recent work you could afford to lose, and how long you could be unavailable. Those two answers decide how often to back up and how quickly you need to be able to recover.',
    ),
    ul(
      [b('Back up everything you cannot recreate.'), ' That usually means the database and any files users upload. Keep configuration and secrets safe too, and keep them apart from the data.'],
      [b('Keep a copy away from the live system.'), ' The UK National Cyber Security Centre explains in its guidance on ', { text: 'offline backups', href: NCSC_OFFLINE }, ' that with at least one backup offline at any time, an incident cannot affect all of your backups simultaneously.'],
      [b('Restrict who can delete backups.'), ' An attacker, or a mistake, that can remove the live system and its backups together leaves you with nothing.'],
      [b('Practise restoring.'), ' Try it on a schedule, into a separate environment, and note how long it takes. Problems found during a drill are inexpensive. Problems found in a real emergency are not.'],
      [b('Decide how long to keep them.'), ' Some problems are noticed days or weeks late, so a single overwritten copy may not be enough.'],
    ),

    h2('support', 'Support: someone has to answer'),
    p(
      'Users will have questions, find bugs and ask for changes. Decide how they reach you, who reads those messages, how fast you aim to reply, and how a report becomes a fix. Be honest about response times rather than promising what you cannot staff.',
    ),
    p(
      'Support is also a source of insight. Patterns in questions show where the product is confusing, and patterns in requests show what to improve next. Make sure they reach whoever decides what is built.',
    ),

    h2('incident-response', 'Incident response: decide before the bad day'),
    p(
      'An incident is any event that harms the service or its data: an outage, a corrupted database, a compromised account, a leaked file. You cannot prevent them all, but you can decide in advance how you will respond, which matters because people think poorly under pressure.',
    ),
    ul(
      [b('Who leads?'), ' Name one person who coordinates, and a deputy.'],
      [b('Who decides what to tell customers, and who tells them?'), ' Keep an honest, factual template ready.'],
      [b('How do you triage?'), ' A simple scale such as minor, serious and critical helps people respond in proportion.'],
      [b('How do you preserve evidence?'), ' Avoid deleting logs or rebuilding systems before you understand what happened.'],
      [b('How do you learn afterwards?'), ' Google’s SRE book describes a ', { text: 'blameless postmortem culture', href: SRE_POSTMORTEM }, ', where reviews focus on how the system and process allowed the failure rather than on who to blame.'],
    ),
    p(
      'The US National Institute of Standards and Technology’s ',
      { text: 'SP 800-61 Rev. 3', href: NIST_IR },
      ' gives recommendations for incorporating incident response into wider cybersecurity risk management. You do not need to adopt it in full, but it is a credible checklist of what to consider.',
    ),
    p(
      'If an incident involves personal data, legal duties may apply. For example, under Article 33 of the EU’s GDPR, where a personal data breach is likely to result in a risk to people’s rights and freedoms, the controller must notify the supervisory authority ',
      { text: 'without undue delay and, where feasible, within 72 hours', href: GDPR_33 },
      ' of becoming aware of it. Whether and how that applies to you is a question for a qualified adviser, and you want to know who that adviser is before an incident, not during one.',
    ),

    h2('ongoing-costs', 'Ongoing costs'),
    p(
      'The build price is not the whole price. Running software has recurring costs, and being clear about them early prevents unpleasant surprises. They typically fall into these groups:',
    ),
    ul(
      [b('Hosting and infrastructure.'), ' Servers, databases, storage and network traffic, which may grow with usage.'],
      [b('Third-party services.'), ' Email and text delivery, payments, maps, analytics and AI services. Many are priced by usage, so costs grow as the product succeeds.'],
      [b('Monitoring and security tooling.'), ' Some of it is free, and some is a subscription.'],
      [b('People’s time.'), ' Maintenance, updates, support, incident response and security work all take hours, whether yours or a supplier’s.'],
      [b('Improvements.'), ' The work of changing the product as your needs change.'],
      [b('Compliance and reviews.'), ' Audits, assessments or legal advice, if your sector requires them.'],
      [b('Renewals.'), ' Domains, certificates and licences.'],
    ),
    p(
      'We deliberately do not give a rule of thumb for these costs as a share of the build price. It depends too much on what you build. Ask your builder or supplier for a range for each group, and revisit the estimate after the first few months, when you have real usage data.',
    ),

    h2('hypothetical-example', 'A hypothetical example'),
    p(
      'Imagine a small company that launches a booking tool built by an outside team. Three months later the payment provider changes a setting, bookings quietly fail for a weekend, and nobody notices until Monday. Nothing was wrong with the build. What was missing was a named person receiving alerts, a plan for who contacts customers, and an agreed supplier to fix it. This is an illustration, not a real case, and each gap corresponds to an item in the checklist below.',
    ),

    h2('checklist', 'A post-launch responsibilities checklist'),
    p('Use this to check that every job has an owner. Each item should have a named person, or a named supplier, and a regular time.'),
    h3('set-up-before-launch', 'Set up before launch'),
    checks(
      ['Monitoring for availability, errors and speed, with alerts sent to a named person.'],
      ['Logging in place, with a decision on how long logs are kept.'],
      ['Backups running, stored away from the live system, with at least one restore tested.'],
      ['A written incident plan: who leads, who communicates and how to reach them out of hours.'],
      ['A support route for users, and a person who reads it.'],
      ['Ownership of accounts, domains, code and documentation agreed and recorded.'],
    ),
    h3('regular-routine', 'On a regular routine'),
    checks(
      ['Review alerts and errors, and remove noise so real alerts stand out.'],
      ['Apply dependency and security updates, prioritising known-exploited issues.'],
      ['Review who has access, and remove what is no longer needed.'],
      ['Check that backups completed, and practise a restore on a schedule.'],
      ['Review support requests for patterns and pass them to whoever plans the product.'],
      ['Check costs against the estimate, especially usage-based services.'],
    ),
    h3('after-incidents', 'After any incident'),
    checks(
      ['Write a short, blameless review: what happened, how it was found and what will change.'],
      ['Fix the cause, not just the symptom, and record who will do it and by when.'],
      ['Update the plan, the alerts or the checklist if they did not help.'],
    ),

    h2('who-does-it', 'Who does the work?'),
    p(
      'You have three broad options: an in-house team, the people who built the software under a maintenance agreement, or a specialist operations provider. Whichever you choose, agree in writing what is covered, how quickly problems are handled, who holds the accounts and what a handover would involve. Choosing a subscription product moves much of this work to the vendor, which is one reason it is worth reading our guide to ',
      { text: 'custom software versus SaaS', route: 'insight:custom-software-vs-saas' },
      '. Our article on ',
      { text: 'preparing to build an app', route: 'insight:before-you-build-an-app' },
      ' includes the same question: who will run it after launch?',
    ),

    h2('conclusion', 'Plan for the long run'),
    p(
      'Software that is launched and then ignored slowly becomes a liability. Software that is monitored, updated, backed up, supported and ready for the occasional bad day stays an asset. The difference is mostly planning: knowing the jobs, giving each one an owner and putting the cost in the budget before you launch.',
    ),
  ],
  sources: [
    { title: 'Monitoring Distributed Systems (Site Reliability Engineering)', publisher: 'Google', url: SRE_MONITORING },
    { title: 'Postmortem Culture: Learning from Failure (Site Reliability Engineering)', publisher: 'Google', url: SRE_POSTMORTEM },
    { title: 'NIST SP 800-61 Rev. 3: Incident Response Recommendations and Considerations for Cybersecurity Risk Management', publisher: 'NIST', url: NIST_IR },
    { title: 'Offline backups in an online world', publisher: 'UK National Cyber Security Centre', url: NCSC_OFFLINE },
    { title: 'A03:2025 Software Supply Chain Failures (OWASP Top 10:2025)', publisher: 'OWASP Foundation', url: OWASP_A03 },
    { title: 'A09:2025 Security Logging and Alerting Failures (OWASP Top 10:2025)', publisher: 'OWASP Foundation', url: OWASP_A09 },
    { title: 'Known Exploited Vulnerabilities Catalog', publisher: 'CISA', url: CISA_KEV },
    { title: 'Art. 33 GDPR: Notification of a personal data breach to the supervisory authority', publisher: 'General Data Protection Regulation (gdpr-info.eu)', url: GDPR_33 },
  ],
};
