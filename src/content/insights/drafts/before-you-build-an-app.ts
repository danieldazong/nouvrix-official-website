import type { Article, Block, Span } from '../types';

const p = (...text: Span[]): Block => ({ type: 'paragraph', text });
const h2 = (kicker: string | undefined, id: string, text: string): Block => ({ type: 'heading', level: 2, id, text, kicker });
const ul = (...items: Span[][]): Block => ({ type: 'list', items });

/**
 * DRAFT. Not approved for publication, so there is deliberately no `publishedAt`.
 * Editorial rules for this article: no customer stories, statistics, results or personal anecdotes.
 * Examples are clearly hypothetical.
 */
export const article: Article = {
  slug: 'before-you-build-an-app',
  status: 'draft',
  title: 'Before You Build an App, Answer These Seven Questions',
  description:
    'Seven plain-language questions that make an app idea clearer, easier to scope and easier to price, from who it is for to who will look after it.',
  excerpt:
    'Many app projects get harder than they need to be because a few basic questions go unanswered. Work through these seven before you brief anyone, and the build gets clearer, smaller and easier to price.',
  category: 'product-strategy',
  author: { name: 'The Nouvrix Team' },
  cover: { tone: 'dark', glyph: 'compass' },
  featured: true,
  body: [
    p(
      'An app idea usually arrives fully formed in your head and only half formed on paper. That gap is where a lot of avoidable cost hides: features nobody asked for, a launch with no way to tell whether it worked, and a system that nobody is responsible for once it ships.',
    ),
    p(
      'The seven questions below are the ones worth answering before an app is scoped, whether you build it with a studio, a freelancer or your own team. You do not need perfect answers. Honest, rough answers are enough to start, and an honest “I don’t know yet” is useful too, because it tells you what to find out first.',
    ),
    {
      type: 'callout',
      title: 'How to use this article',
      text: [
        'Write a short paragraph for each question. Put together, they make a one-page brief you can hand to anyone who will build, price or review your project.',
      ],
    },

    h2('01', 'who-is-it-for', 'Who is it for, and what is the one job it has to do?'),
    p(
      'Start with a specific person, not a market. “Small businesses” or “everyone who likes fitness” is not a user. A role, in a particular situation, is: a dispatcher planning tomorrow’s jobs, a clinic receptionist handling bookings, a founder who needs to see where every order stands.',
    ),
    p(
      'Then name the single job the app must help that person finish. A useful test is to complete this sentence: ',
      { text: '“When [person] needs to [task], they will use this to [outcome].”', strong: true },
      ' For example, hypothetically: “When a dispatcher needs to assign tomorrow’s jobs, they will use this to see who is free and assign work in one place.”',
    ),
    p(
      'If you cannot describe the job without using “and” three times, you may be describing more than one product. That is not a problem, but it is worth knowing before you plan the first release.',
    ),

    h2('02', 'what-happens-today', 'What do people do today instead?'),
    p(
      'Every problem is already being handled somehow, even if badly: a spreadsheet, a shared inbox, a group chat, paper forms, a competitor’s product, or simply putting it off. That current workaround is your best source of information, because it shows what your app has to beat.',
    ),
    p('Ask the people who do the work to walk you through the last time they did it, step by step, and note:'),
    ul(
      ['Where it slows down, breaks or needs someone to chase it.'],
      ['Who is affected when it goes wrong, and how often that happens.'],
      ['What information has to be moved from one place to another by hand.'],
      ['Which part works fine and should probably be left alone.'],
    ),
    p(
      'Sometimes the honest answer is that the current way is good enough, and a small improvement beats a new app. It is better to learn that now than after the build.',
    ),

    h2('03', 'how-will-you-know', 'How will you know it is working?'),
    p(
      'Decide what success looks like before anything is built, and choose something you can actually observe. Examples of the kind of measure, not targets: how long a task takes, how many requests are completed without manual follow-up, how many people come back a second time, or how many bookings are completed from start to finish.',
    ),
    p(
      'Be wary of measures that feel good but do not change a decision, such as total sign-ups with no sense of who is using the product. One or two clear measures are better than a dashboard of ten.',
    ),
    p(
      'This also affects the build itself. If you want to measure something, the software usually has to record it from day one, and that is much easier to plan for than to add later.',
    ),

    h2('04', 'smallest-version', 'What is the smallest version that tests the idea?'),
    p(
      'The first release should prove the core job works for real people. It should not be everything you might ever want. List every feature you can imagine, then sort each one into one of three groups:',
    ),
    ul(
      [{ text: 'Needed:', strong: true }, ' without it, the core job cannot be done.'],
      [{ text: 'Helpful:', strong: true }, ' it makes things nicer, but people can manage without it at first.'],
      [{ text: 'Interesting:', strong: true }, ' it came up in a brainstorm and nobody has asked for it.'],
    ),
    p(
      'Launch with the first group. Many “helpful” items, especially back-office conveniences, can be handled manually while you learn what people really use.',
    ),
    p(
      'Small does not mean careless, though. The foundations, such as how data is structured, how people sign in and how information is protected, are usually more costly to change later than a button or a screen is. Keep the first release narrow, but build the base properly.',
    ),

    h2('05', 'data-and-access', 'What information does it handle, and who should see it?'),
    p(
      'Almost every app collects and stores information about people, orders, payments or work. Before design starts, write down what the app will hold, where that information comes from and who is allowed to see or change it.',
    ),
    ul(
      ['What is collected, and is any of it sensitive, such as personal details, payments or health information?'],
      ['Who needs access: customers, staff, administrators, outside partners? Can each see only what they should?'],
      ['Does existing data, such as a spreadsheet or customer list, need to be brought in?'],
      ['How long should information be kept, and what should happen when someone asks for theirs to be deleted?'],
    ),
    p(
      'Some industries and regions have legal rules about personal data. This article cannot tell you which apply to you, so check with a qualified adviser, and tell your builder early, because it can change how the system is designed.',
    ),

    h2('06', 'connections', 'What does it need to connect to?'),
    p(
      'Few apps stand alone. They take payments, send email or text messages, sync with a calendar, post to accounting software, or let people sign in with an existing account. Each connection is useful, and each one adds work.',
    ),
    ul(
      ['Does the outside service offer an official way for software to connect to it (often called an API), and does it cost anything?'],
      ['Whose account will it run under, and who is responsible for keeping it active and paid for?'],
      ['What should the app do when that service is down or slow? Failing quietly is rarely the right answer.'],
    ),
    p(
      'List the connections you know you need and mark which are essential for the first release. The others can often wait.',
    ),

    h2('07', 'after-launch', 'Who will run it after launch?'),
    p(
      'Software is not finished on launch day. It needs hosting, security updates, bug fixes, backups, someone to answer user questions, and changes as your business changes. If nobody owns those jobs, they tend not to happen until something breaks.',
    ),
    p('Decide, ahead of time, who is responsible for:'),
    ul(
      ['Product decisions: what gets built or changed next.'],
      ['The accounts the software runs on, such as hosting and domain, which should be in your organisation’s control.'],
      ['The code and its documentation, and whether you receive them in full.'],
      ['Day-to-day support and fixing problems.'],
    ),
    p(
      'Whoever builds the app, ask what handover looks like and get the answer in writing. And plan some ongoing time and budget for care, not just for the build.',
    ),

    h2(undefined, 'common-ways-answers-go-wrong', 'Common ways these answers go wrong'),
    p('When you read your own answers back, watch for a few patterns. They are easy to fall into and easy to fix once you notice them.'),
    ul(
      [{ text: 'Describing a solution instead of a problem.', strong: true }, ' “We need an app with a dashboard” says what to build, not why. Go back to question one and name the person and the job.'],
      [{ text: 'Copying features from other products.', strong: true }, ' A feature that suits a large company’s workflow may be irrelevant to yours. Ask whether your users have actually asked for it.'],
      [{ text: 'Treating the first version as the last.', strong: true }, ' If every answer in question four is “needed”, the list is probably too long. Try removing one item at a time and see what truly breaks.'],
      [{ text: 'Leaving the dull questions for later.', strong: true }, ' Data, access and ownership after launch feel less exciting than screens and features, but they are the ones that cause trouble when ignored.'],
      [{ text: 'Keeping the answers in one head.', strong: true }, ' Share the brief with the people who will use the app. Their corrections are cheap now and expensive after the build.'],
    ),

    h2(undefined, 'turn-answers-into-a-brief', 'Turn your answers into a brief'),
    p(
      'Collect your answers on one page: the one-sentence job, what people do today, how you will measure success, the first-release feature list with a “later” list beside it, notes on data and access, the connections you need, and who owns the product after launch.',
    ),
    p(
      'Budget and deadline are not among the seven questions because they are constraints on the answers rather than answers themselves. Share them early all the same: they decide how small the smallest useful version has to be.',
    ),
    {
      type: 'callout',
      title: 'Want a second pair of eyes?',
      text: [
        'If you would like help shaping your answers, you can ',
        { text: 'start a project', route: 'start-project' },
        ' and describe what you have so far. Rough notes are fine. If you want a sense of cost first, see our ',
        { text: 'pricing', route: 'pricing' },
        ', or read about how we approach ',
        { text: 'custom web applications', route: 'service:web-applications' },
        '.',
      ],
    },
  ],
};
