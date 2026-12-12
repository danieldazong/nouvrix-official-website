import type { Article, Block, Span } from '../types';

const p = (...text: Span[]): Block => ({ type: 'paragraph', text });
const h2 = (id: string, text: string): Block => ({ type: 'heading', level: 2, id, text });
const h3 = (id: string, text: string): Block => ({ type: 'heading', level: 3, id, text });
const ul = (...items: Span[][]): Block => ({ type: 'list', items });
const checks = (...items: Span[][]): Block => ({ type: 'list', variant: 'check', items });
const b = (text: string): Span => ({ text, strong: true });

/**
 * DRAFT. Not approved for publication, so there is deliberately no `publishedAt`.
 * Editorial rules: no customer stories, statistics, results or personal anecdotes.
 * All examples and the arithmetic below are hypothetical and labelled as such.
 */
export const article: Article = {
  slug: 'which-business-processes-worth-automating',
  status: 'draft',
  title: 'Which Business Processes Are Actually Worth Automating?',
  description:
    'A simple way to score business processes for automation, from how often they run to how costly mistakes are, plus the signs a task should stay manual.',
  excerpt:
    'Automating the wrong process just makes it fail faster. Here is a five-test way to choose what to automate first, what to leave alone, and how to build in a safe way to fail.',
  category: 'automation',
  author: { name: 'The Nouvrix Team' },
  cover: { tone: 'dark', glyph: 'workflow' },
  related: ['custom-software-vs-saas', 'before-you-build-an-app'],
  body: [
    p(
      'Almost every business has work that feels like it should be done by software: copying details from one system into another, sending the same reminder again and again, assembling the same weekly report. The temptation is to automate all of it. That is usually a mistake, because every automation is a small piece of software that has to be built, watched and kept up to date.',
    ),
    p(
      'By automation we mean software carrying out steps that people used to do by hand: moving data between tools, sending notifications, generating documents, routing requests, checking records against each other. Some automation uses AI, but most of the useful kind does not need it. It follows clear rules.',
    ),
    p(
      'The question is not “what can be automated?” because the answer is nearly everything. It is “what is worth automating, and how do we do it safely?”. This article gives you a way to answer both.',
    ),

    h2('why-not-everything', 'Why “automate everything” goes wrong'),
    ul(
      [b('Automation has a running cost.'), ' Something has to monitor it, update it when the tools it connects to change, and fix it when it breaks.'],
      [b('Exceptions are where the time goes.'), ' The common case is easy. The odd cases that people handle without thinking are what make automations fragile.'],
      [b('A bad process stays bad.'), ' If a process is confusing or does not need to exist, automating it hides the problem and makes it harder to fix.'],
      [b('Nobody remembers how it works.'), ' An automation that runs quietly for a year will surprise someone when it stops.'],
    ),

    h2('five-tests', 'Five tests for a good candidate'),
    p('Take a process you are tempted to automate and ask these five questions about it.'),
    h3('test-1', '1. Does it happen often enough?'),
    p(
      'Value comes from repetition. A task that takes five minutes and happens daily is a stronger candidate than one that takes an hour and happens twice a year. Multiply the time per run by the number of runs, and by the number of people who do it.',
    ),
    h3('test-2', '2. Are the rules clear and stable?'),
    p(
      'Can you write the logic as plain “if this, then that” statements that someone new could follow? If the rule is “it depends” or “ask whoever knows the customer”, it is not ready. And if the rules change every few weeks, you will keep paying to update the automation.',
    ),
    h3('test-3', '3. Are the inputs digital and reasonably consistent?'),
    p(
      'Structured data, such as form fields, spreadsheet columns and records in a system, is easy to work with. Free-form emails, handwritten notes, photos of paperwork and inconsistent formats are much harder, and often need a person to check the result.',
    ),
    h3('test-4', '4. Are mistakes cheap to catch and fix?'),
    p(
      'Some errors are harmless: a late reminder, a misfiled document you can move. Others are not: a wrong payment, a deleted record, a message sent to the wrong customer. The harder an error is to reverse, the more checking the process needs, and the less suitable it is for full automation.',
    ),
    h3('test-5', '5. Is the process itself already sensible?'),
    p(
      'Before you automate a process, try to simplify it. Remove steps nobody needs, and fix the unclear ones. Automating after that is smaller, cheaper and easier to maintain.',
    ),

    h2('scoring', 'A simple way to score them'),
    p(
      'Score each test from 0 (poor) to 2 (strong). A process that scores well on all five is a good first candidate. One that scores 0 on the rules or on the cost of mistakes should stay manual, or keep a person in the loop, however much time it takes. Treat the scores as a way of structuring a conversation, not as a formula that makes the decision for you.',
    ),
    p('Here is a hypothetical example of how three processes might compare. The processes and ratings are illustrative, not measurements.'),
    {
      type: 'table',
      caption: 'Hypothetical scoring of three processes',
      headers: ['Process', 'Frequency', 'Rules clear and stable', 'Inputs consistent', 'Mistakes cheap to fix', 'Verdict'],
      rows: [
        ['Copy new enquiry-form entries into the CRM', 'High', 'Yes', 'Yes, form fields', 'Yes', 'Strong candidate'],
        ['Approve refunds above a set amount', 'Medium', 'Mostly, with exceptions', 'Mixed', 'No, money is involved', 'Automate the preparation; a person approves'],
        ['Write a tailored proposal for each prospect', 'Medium', 'No, it needs judgement', 'No, varied', 'Partly', 'Keep manual; automate the template and data gathering'],
      ],
    },

    h2('good-first-candidates', 'Where good first candidates tend to be'),
    ul(
      [b('Re-entering data between systems.'), ' Copying details from a form into a spreadsheet and then into an accounting tool is repetitive and rule-based.'],
      [b('Notifications and reminders.'), ' Appointment reminders, overdue notices, “your order has shipped” messages.'],
      [b('Documents built from templates.'), ' Quotes, invoices, contracts and reports that are assembled from data you already hold.'],
      [b('Routing and triage by clear criteria.'), ' Sending a request to the right team based on its type, region or priority.'],
      [b('Scheduled reports and checks.'), ' Weekly summaries, or comparing two lists to find mismatches.'],
      [b('Onboarding steps.'), ' Creating accounts, sending welcome material and assigning tasks when a new customer or employee starts.'],
    ),

    h2('keep-manual', 'What to leave manual, or keep a person in'),
    ul(
      [b('Judgement calls.'), ' Anything where the right answer depends on context a rule cannot capture.'],
      [b('Rare events.'), ' If something happens a few times a year, the build and upkeep may cost more than the work saves.'],
      [b('High-stakes, hard-to-reverse actions.'), ' Payments, deletions, legal commitments and messages that reach many people at once.'],
      [b('Relationship moments.'), ' A complaint or a cancellation often deserves a person.'],
      [b('Processes still changing.'), ' Wait until the process has settled.'],
    ),
    p(
      'Full automation is not the only option. A good pattern for risky tasks is to automate the preparation and keep the decision with a person: the software gathers the information, drafts the action and shows it to someone, who approves or changes it with one click.',
    ),

    h2('design-for-failure', 'Design for the day it fails'),
    p(
      'Every automation will eventually fail, because a connected tool changes, a service is briefly unavailable, or unexpected data arrives. What matters is whether you notice and whether the failure is safe. Before you build, decide:',
    ),
    checks(
      [b('Who is told when it fails?'), ' A named person, through a channel they actually read, not a log nobody opens.'],
      [b('Is every run recorded?'), ' You should be able to see what ran, with what input, and what happened.'],
      [b('Can it be safely retried?'), ' If a step runs twice, will it send two emails or charge a customer twice? Well-designed systems make repeated requests safe. Stripe’s documentation on ', { text: 'idempotent requests', href: 'https://docs.stripe.com/api/idempotent_requests' }, ' describes one common way of doing this, using a unique key so that a retry does not repeat the operation.'],
      [b('What is the manual fallback?'), ' Staff should know how to do the work by hand if the automation is off.'],
      [b('Is there a way to pause it?'), ' A simple off switch has saved many a bad afternoon.'],
      [b('Who owns it?'), ' Someone should be responsible for changes, monitoring and retiring it.'],
    ),

    h2('does-it-pay-back', 'Will it pay back?'),
    p(
      'A rough estimate is enough. Work out the time the task takes today (time per run × runs per week × the number of people involved), then subtract the cost of building it and of looking after it. Include the cost of mistakes and delays in the current process, because they are often larger than the labour.',
    ),
    p(
      'Purely as an illustration of the arithmetic: a task that takes ten minutes and is done twenty times a week uses about three and a third hours of someone’s week. Whether that justifies a build depends on what the build and its upkeep cost, and what else that person could be doing. Use your own figures, and be honest about the upkeep, which is rarely zero.',
    ),

    h2('start-small', 'Start small and run it alongside the manual process'),
    p(
      'Choose one process that scores well on the five tests. Define in advance what success looks like, as described in the “how will you know it is working?” question of our ',
      { text: 'guide to preparing for an app', route: 'insight:before-you-build-an-app' },
      '. Then run the automation alongside the manual process for a while and compare the results before you trust it on its own.',
    ),
    p(
      'You may also find that an existing tool already does what you need. Our article on ',
      { text: 'custom software versus SaaS', route: 'insight:custom-software-vs-saas' },
      ' covers how to think about that, and if you need tools connected or a workflow built, you can read about ',
      { text: 'integration and automation work', route: 'service:automation-integrations' },
      '.',
    ),

    h2('conclusion', 'The short version'),
    p(
      'Automate processes that are frequent, rule-based, digital and forgiving of mistakes. Simplify before you automate. Keep a person in charge of anything risky or ambiguous, and build every automation as if it will fail one day, with a way to notice, a way to recover and an owner. Done this way, automation is a quiet success rather than a surprise.',
    ),
  ],
  sources: [
    {
      title: 'Idempotent requests (API reference)',
      publisher: 'Stripe documentation',
      url: 'https://docs.stripe.com/api/idempotent_requests',
    },
  ],
};
