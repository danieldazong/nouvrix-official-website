import type { Article, Block, Span } from '../types';

const p = (...text: Span[]): Block => ({ type: 'paragraph', text });
const h2 = (id: string, text: string): Block => ({ type: 'heading', level: 2, id, text });
const h3 = (id: string, text: string): Block => ({ type: 'heading', level: 3, id, text });
const ul = (...items: Span[][]): Block => ({ type: 'list', items });
const checks = (...items: Span[][]): Block => ({ type: 'list', variant: 'check', items });
const b = (text: string): Span => ({ text, strong: true });

const ANTHROPIC = 'https://www.anthropic.com/research/building-effective-agents';
const OWASP_INJECTION = 'https://genai.owasp.org/llm2026/llm012026-prompt-injection/';
const OWASP_AGENCY = 'https://genai.owasp.org/llm2026/llm032026-excessive-agency/';
const NIST = 'https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-ai-rmf-10';
const NIST_CORE = 'https://airc.nist.gov/airmf-resources/airmf/5-sec-core/';

/**
 * DRAFT. Not approved for publication, so there is deliberately no `publishedAt`.
 * Editorial rules: no customer stories, statistics, benchmarks or personal anecdotes.
 * Externally checkable statements about agents and risks are limited to what the cited documents say.
 * The support-inbox example is hypothetical and labelled as such.
 */
export const article: Article = {
  slug: 'what-makes-an-ai-agent-reliable',
  status: 'draft',
  title: 'What Makes an AI Agent Reliable Enough for Business?',
  description:
    'What separates a business-ready AI agent from a demo: narrow scope, limited permissions, grounded answers, human approval, logging and real testing.',
  excerpt:
    'A demo only has to work once. A business agent has to behave sensibly every day, stay inside its limits and fail safely. Here is what that takes, and how to tell whether you need an agent at all.',
  category: 'ai-engineering',
  author: { name: 'The Nouvrix Team' },
  cover: { tone: 'light', glyph: 'bot' },
  related: ['which-business-processes-worth-automating', 'custom-software-vs-saas'],
  body: [
    p(
      'It is easy to build an AI agent that impresses in a demo. It is much harder to build one you would let loose on real customers, real records and real money. The gap between the two is mostly ordinary engineering around the model: limits, checks, records and testing.',
    ),
    p(
      'This article explains what “reliable enough” means for a business, how to decide whether you need an agent in the first place, and the properties worth insisting on before anything goes live. It is written for people who will commission or approve such a system, not only for the engineers who will build it.',
    ),

    h2('what-is-an-agent', 'First, what do we mean by an agent?'),
    p(
      'The word is used loosely. A useful distinction comes from Anthropic’s engineering guide, ',
      { text: 'Building effective agents', href: ANTHROPIC },
      ', which separates two kinds of system. In a ',
      b('workflow'),
      ', the model and its tools are orchestrated through predefined code paths. In an ',
      b('agent'),
      ', the model dynamically directs its own process and decides which tools to use and in what order.',
    ),
    p(
      'That difference matters for reliability. A workflow does what the code says, with the model handling individual steps. An agent chooses its own path, which makes it more flexible and harder to predict.',
    ),

    h2('do-you-need-one', 'Do you need an agent at all?'),
    p(
      'The same guide recommends finding the simplest solution possible and adding complexity only when needed, and says that this may mean not building an agentic system at all. It also notes that agentic systems often trade latency and cost for better task performance, so the trade-off needs to be worth it.',
    ),
    p('In practice, work down this list and stop at the first option that does the job:'),
    {
      type: 'list',
      ordered: true,
      items: [
        [b('Ordinary software or a simple automation.'), ' If the steps are known and the rules are clear, you do not need a model. See our guide to ', { text: 'which processes are worth automating', route: 'insight:which-business-processes-worth-automating' }, '.'],
        [b('A single model call.'), ' Summarising, classifying or drafting text often needs one well-designed request with the right context.'],
        [b('A fixed workflow with model steps.'), ' If the sequence is known but individual steps need language understanding, put the model inside a workflow you control.'],
        [b('An agent.'), ' Reserve this for open-ended problems where you cannot predict the steps in advance, and where you can tolerate a less predictable path.'],
      ],
    },

    h2('why-agents-fail', 'Why agents fail in practice'),
    p(
      'Language models do not behave like conventional software: the same input does not always produce the same output, and a confident answer is not necessarily a correct one. An agent also takes many steps, so small errors can build on one another. Anthropic’s guide notes that the autonomous nature of agents means higher costs and the potential for compounding errors, and recommends extensive testing in sandboxed environments along with appropriate guardrails.',
    ),
    p('Common failure patterns include:'),
    ul(
      ['Choosing the wrong tool, or using the right tool with the wrong inputs.'],
      ['Making up an answer when the real information is missing or out of date.'],
      ['Misreading an ambiguous request and carrying on confidently.'],
      ['Getting stuck in a loop, or running far longer than anyone intended.'],
      ['Being steered by hostile or accidental instructions hidden in content it reads.'],
    ),
    p('None of these is a reason to avoid the technology. They are reasons to build the surrounding system carefully.'),

    h2('seven-properties', 'Seven properties of a reliable business agent'),

    h3('scope', '1. A narrow, written job'),
    p(
      'Define what the agent is for, and just as importantly what it is not for. “Handle customer support” is not a scope. “Draft replies to order-status questions using the order system, and pass everything else to a person” is. A narrow scope makes the agent easier to test, easier to monitor and harder to misuse.',
    ),

    h3('least-privilege', '2. The smallest set of tools and permissions'),
    p(
      'Give the agent only the tools it needs, and only the access those tools need. A tool that can read an order should not also be able to refund one. OWASP’s list of risks for language-model applications names ',
      { text: 'Excessive Agency', href: OWASP_AGENCY },
      ' as a category, and describes its causes as excessive functionality, excessive permissions and excessive autonomy. It also recommends that authorisation be enforced in the downstream systems an agent calls, rather than relying on the model to decide whether an action is allowed.',
    ),

    h3('grounding', '3. Answers grounded in your data, with a trail'),
    p(
      'An agent that answers from memory will sometimes be wrong. Wherever possible, have it retrieve the relevant records or documents and base its answer on them, and show where the information came from so a person can check. Anthropic’s guide stresses that agents should gain “ground truth” from the environment at each step, such as the results of a tool call, to assess their progress. If the information cannot be found, the right behaviour is to say so, and to hand over to a person.',
    ),

    h3('validated-outputs', '4. Outputs that code checks'),
    p(
      'When an agent produces something that other software will act on, such as a date, an amount or a category, have ordinary code validate it before anything happens. Is the amount a number in a sensible range? Is the category one of the allowed values? The model proposes, and the code checks. OWASP’s 2026 prompt-injection guidance makes a similar point, advising a strict output format that is validated in trusted application code rather than by the model.',
    ),

    h3('human-approval', '5. A person approves consequential actions'),
    p(
      'Decide which actions an agent may take on its own and which need approval. Reading and drafting are usually low risk. Sending messages to customers, changing records, spending money and deleting things are not. Anthropic’s guide notes that agents can pause for human feedback at checkpoints or when they hit blockers, and OWASP’s Excessive Agency entry recommends requiring user approval for high-impact actions. A one-click review step is often enough.',
    ),

    h3('limits', '6. Limits and stopping conditions'),
    p(
      'Put hard limits around the agent: a maximum number of steps, a time limit, a cap on spending and a rule for what to do when it is stuck. The same guide mentions stopping conditions, such as a maximum number of iterations, as a common way to maintain control. A runaway agent should fail quietly and cheaply, not loudly and expensively.',
    ),

    h3('observability', '7. Records you can read and replay'),
    p(
      'Log what the agent was asked, what it retrieved, which tools it called with what inputs, and what it produced. When something goes wrong, and eventually something will, you need to see exactly what happened, fix it and check the fix. Without records, you are guessing.',
    ),

    h2('untrusted-text', 'Treat the text it reads as untrusted'),
    p(
      'An agent that reads emails, web pages or uploaded documents can be influenced by what is written in them. Instructions hidden in a document might try to redirect it. OWASP lists this risk as ',
      { text: 'prompt injection', href: OWASP_INJECTION },
      ', and states that no reliable prevention mechanism exists today. Its advice is therefore architectural: assume some attacks will get through, limit what the agent can do, keep credentials in code rather than in the model’s reach, and require approval for sensitive actions.',
    ),
    p(
      'The practical lesson is that you cannot rely on a carefully worded instruction to keep an agent safe. Limits that the model cannot override, such as permissions and approvals enforced in code, are worth more than a stern prompt.',
    ),

    h2('hypothetical-example', 'A hypothetical example'),
    p(
      'Imagine a small online shop that wants help with its support inbox. A reliable design might work like this. The agent reads incoming messages and classifies them. For order-status questions, it looks up the order through a read-only tool and drafts a reply. It never sends anything: a staff member reviews each draft and clicks to send. For refund requests, damaged goods and anything it is unsure of, it writes a short summary and passes the case to a person. It cannot issue refunds, because no tool it holds allows that. Every message, lookup and draft is logged.',
    ),
    p(
      'Nothing in this design requires the model to be perfect. It requires the system around it to be sound: a narrow job, limited tools, a person in the loop for anything consequential, and a record of everything.',
    ),

    h2('testing', 'How to test before you trust it'),
    ul(
      [b('Build a test set.'), ' Collect realistic examples of the requests the agent will see, including awkward, ambiguous and hostile ones, and write down what a good outcome looks like for each.'],
      [b('Run it every time something changes.'), ' A new model version, a changed instruction or a different tool can all change behaviour. Rerun the same tests each time.'],
      [b('Sort the failures.'), ' Group the mistakes by type. Wrong tool, missing information and misread requests need different fixes.'],
      [b('Start with a person in the loop.'), ' Let the agent suggest while people decide, and relax approvals only where the record justifies it.'],
      [b('Roll out gradually and keep watching.'), ' Begin with a small group or a low-risk slice of the work, and review the logs regularly.'],
    ),
    p(
      'It also helps to think in terms of an established risk framework. The US National Institute of Standards and Technology publishes the ',
      { text: 'AI Risk Management Framework', href: NIST },
      ', which it describes as voluntary. Its ',
      { text: 'core', href: NIST_CORE },
      ' is organised around four functions: govern, map, measure and manage. You do not need to adopt it formally, but its emphasis on understanding context, testing in a repeatable way and managing the risks that remain is a useful way to structure a review.',
    ),

    h2('checklist', 'A readiness checklist'),
    p('Before an agent goes anywhere near customers or live records, you should be able to answer yes to most of these.'),
    checks(
      ['Is the job written down, including what is out of scope?'],
      ['Did we confirm that an agent is needed, rather than a simpler workflow?'],
      ['Does it have only the tools and permissions it needs, with authorisation enforced outside the model?'],
      ['Are its answers based on retrieved information that people can check?'],
      ['Does code validate anything that other software will act on?'],
      ['Do people approve actions that are costly or hard to undo?'],
      ['Are there limits on steps, time and spending, and a safe behaviour when it is stuck?'],
      ['Is every run logged in a way that can be replayed?'],
      ['Have we tested with realistic and hostile examples, and do we retest after every change?'],
      ['Does a named person own it, and is there a manual fallback?'],
    ),

    h2('conclusion', 'What reliable really means'),
    p(
      'A reliable business agent is not one with a perfect model. It is one built so that its mistakes are small, visible and recoverable. Start with the simplest design that does the job, give it a narrow remit and limited tools, keep people in charge of anything consequential, and test it as you would any system you depend on.',
    ),
    p(
      'If you are weighing up an AI project, our ',
      { text: 'guide to preparing for an app', route: 'insight:before-you-build-an-app' },
      ' is a good place to start, and you can read about the kind of work we do under ',
      { text: 'AI applications', route: 'service:ai-applications' },
      '.',
    ),
  ],
  sources: [
    { title: 'Building effective agents', publisher: 'Anthropic', url: ANTHROPIC },
    { title: 'LLM01:2026 Prompt Injection (OWASP Top 10 for LLM Applications, 2026)', publisher: 'OWASP GenAI Security Project', url: OWASP_INJECTION },
    { title: 'LLM03:2026 Excessive Agency (OWASP Top 10 for LLM Applications, 2026)', publisher: 'OWASP GenAI Security Project', url: OWASP_AGENCY },
    { title: 'Artificial Intelligence Risk Management Framework (AI RMF 1.0)', publisher: 'National Institute of Standards and Technology (NIST)', url: NIST },
    { title: 'AI RMF Core', publisher: 'NIST AI Resource Center', url: NIST_CORE },
  ],
};
