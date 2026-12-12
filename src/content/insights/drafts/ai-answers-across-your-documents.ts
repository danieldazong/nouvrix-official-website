import type { Article, Block, Span } from '../types';

const p = (...text: Span[]): Block => ({ type: 'paragraph', text });
const h2 = (id: string, text: string): Block => ({ type: 'heading', level: 2, id, text });
const ul = (...items: Span[][]): Block => ({ type: 'list', items });
const checks = (...items: Span[][]): Block => ({ type: 'list', variant: 'check', items });
const b = (text: string): Span => ({ text, strong: true });

const LEWIS = 'https://arxiv.org/abs/2005.11401';
const CONTEXTUAL = 'https://www.anthropic.com/news/contextual-retrieval';
const LIU = 'https://arxiv.org/abs/2304.09848';
const RAGAS = 'https://arxiv.org/abs/2309.15217';
const OWASP_INJECTION = 'https://genai.owasp.org/llm2026/llm012026-prompt-injection/';
const OWASP_DISCLOSURE = 'https://genai.owasp.org/llm2026/llm022026-sensitive-information-disclosure/';
const OWASP_MISINFO = 'https://genai.owasp.org/llm2026/llm072026-misinformation/';
const OWASP_VECTOR = 'https://genai.owasp.org/llm2026/llm092026-vector-and-embedding-weaknesses/';

/**
 * DRAFT. Not approved for publication, so there is deliberately no `publishedAt`.
 * Editorial rules: no customer stories, statistics, benchmarks or personal anecdotes. Percentages reported in
 * the cited papers and posts are deliberately not repeated. Security guidance follows the OWASP Top 10 for
 * LLM Applications 2026 edition. No Nouvrix product or capability is described.
 */
export const article: Article = {
  slug: 'ai-answers-across-your-documents',
  status: 'draft',
  title: 'How Businesses Can Use AI to Find Answers Across Their Documents',
  description:
    'RAG explained in plain language: how AI answers questions from your documents, and what separates a demo from a secure system, from citations to permissions.',
  excerpt:
    'Letting people ask questions of company documents in plain language is one of the most useful things AI can do for a business, and one of the easiest to get subtly wrong. Here is how it works and what a trustworthy version needs.',
  category: 'ai-engineering',
  author: { name: 'The Nouvrix Team' },
  cover: { tone: 'dark', glyph: 'search' },
  related: ['what-makes-an-ai-agent-reliable', 'which-business-processes-worth-automating'],
  body: [
    p(
      'Every organisation has knowledge scattered across handbooks, contracts, wikis, support tickets, shared drives and email. People find answers by remembering where something lives or by asking the colleague who has been there longest. Asking a question in plain language and getting an answer with a link to the source is an appealing alternative.',
    ),
    p(
      'It is also easy to demonstrate and hard to do well. A prototype built in an afternoon can look impressive, but a system you would trust with confidential documents needs far more care. This article explains how these systems work, in plain terms, and what separates the two.',
    ),

    h2('what-is-rag', 'What retrieval-augmented generation is'),
    p(
      'A language model knows a great deal in general, but it has not read your documents and it cannot know what changed last week. The usual fix is not to retrain the model. Instead, the system looks up the relevant passages from your documents first and hands them to the model along with the question, asking it to answer using what it was given.',
    ),
    p(
      'This approach is called retrieval-augmented generation, or RAG. The term comes from a 2020 research paper by Lewis and colleagues, ',
      { text: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks', href: LEWIS },
      ', which combined a model’s built-in knowledge with an explicit, searchable memory. The paper noted that giving models provenance for their answers, and updating their knowledge, were open problems.',
    ),
    p('In practice, a system has five stages, and each one can fail in its own way:'),
    {
      type: 'list',
      ordered: true,
      items: [
        [b('Ingest'), ' your documents and prepare them.'],
        [b('Index'), ' them so they can be searched by meaning as well as by keyword.'],
        [b('Retrieve'), ' the passages most relevant to each question.'],
        [b('Generate'), ' an answer from those passages.'],
        [b('Cite and check'), ' so people can verify the answer against the source.'],
      ],
    },

    h2('ingestion', 'Stage one: getting documents ready'),
    p(
      'Quality starts here. If the system reads a document badly, everything after it suffers, however clever the model. Key questions:',
    ),
    ul(
      [b('Can the text be extracted cleanly?'), ' PDFs, scans, tables and slides are harder than plain text, and tables often lose their structure.'],
      [b('How is each document split?'), ' Documents are cut into passages, often called chunks, because a model can use only a limited amount of text at once. Bad cuts can separate a rule from its exceptions.'],
      [b('What information travels with each passage?'), ' The source, date, version, owner and who may see it. This metadata powers citations and access control later.'],
      [b('How does it stay current?'), ' Documents are edited and deleted. A system that never updates will quote last year’s policy.'],
      [b('Which version is authoritative?'), ' If three versions of a policy exist, the system needs to know.'],
    ),
    p(
      'Ingestion is also a security boundary. The OWASP guidance on ',
      { text: 'vector and embedding weaknesses', href: OWASP_VECTOR },
      ' recommends normalising content before it is embedded, for example by removing hidden characters and white-on-white text, and tracking provenance for every embedding, including its source, ingestion time and trust level, so that a compromised batch can be found and removed.',
    ),

    h2('retrieval', 'Stage two: finding the right passages'),
    p(
      'Retrieval usually works by converting passages into numerical representations called embeddings, which capture meaning, so that a question about “time off” can find a passage about “annual leave”. Keyword search still matters too, because it is better at exact terms such as product codes, names and clause numbers. Many systems combine both.',
    ),
    p(
      'This stage largely decides whether an answer can be good. If the right passage is not retrieved, the model may fill the gap with something plausible. Anthropic’s write-up on ',
      { text: 'contextual retrieval', href: CONTEXTUAL },
      ' describes one cause: traditional approaches remove context when encoding information, which often makes the system fail to retrieve the relevant passage. A chunk that says “the limit is raised to this amount” means little without knowing which policy, product or year it came from. Their remedy adds context to each chunk.',
    ),

    h2('citations', 'Stage three: generating an answer with citations'),
    p(
      'A good system asks the model to answer only from the passages provided, to say when they do not contain the answer, and to point to the passages it used. In the interface, a citation should take the reader to the actual place in the source, ideally showing the exact passage, its document title and its date or version.',
    ),

    h2('citations-not-correctness', 'Why a citation does not guarantee a correct answer'),
    p(
      'A link to a source feels like proof. It is not. A citation tells you where the system says its answer came from. It does not tell you that the source says that, that the source is right, or that it is current. There are several ways it can go wrong:',
    ),
    ul(
      [b('The passage may not support the claim.'), ' Researchers who audited generative search engines that cite sources in-line, in a paper titled ', { text: 'Evaluating Verifiability in Generative Search Engines', href: LIU }, ', found that the responses were fluent and appeared informative but frequently contained unsupported statements and inaccurate citations.'],
      [b('The source may be out of date or superseded.'), ' The citation is accurate, and the policy changed last month.'],
      [b('The right passage may be missing.'), ' Retrieval returned the general rule without the exception that applies.'],
      [b('The model may misread or leave out a condition.'), ' “Refunds are available” and “refunds are available within thirty days for unopened items” are very different answers.'],
      [b('Documents may contradict each other, or be wrong.'), ' The system picks one without telling you, and AI cannot make a flawed source reliable.'],
    ),
    p(
      'OWASP’s 2026 guidance on ',
      { text: 'misinformation', href: OWASP_MISINFO },
      ' in LLM applications recommends grounding claims in authoritative and current sources, using verification signals such as groundedness and consistency checks rather than relying on the model’s confidence, and applying approval workflows and system checks for high-impact actions. For a documents system, that translates into practical design choices:',
    ),
    ul(
      ['Show the exact passage and its date or version, so a person can check it in seconds.'],
      ['Let the system say “I could not find this”, and flag conflicts and old sources instead of hiding them.'],
      ['For decisions that matter, such as legal, financial or safety-related answers, treat the AI’s answer as a lead to confirm, not a decision.'],
    ),

    h2('access-control', 'Who is allowed to see what'),
    p(
      'This is the most consequential difference between a demo and a real system. A company-wide AI search can surface salaries, performance reviews or other clients’ information. The model has no sense of who may see what, so your system must enforce it.',
    ),
    p(
      'OWASP’s guidance is specific about where. Its entry on ',
      { text: 'sensitive information disclosure', href: OWASP_DISCLOSURE },
      ' says to authorise before retrieval, enforcing document-level and chunk-level authorisation inside the index query rather than at the application layer after retrieval. The entry on ',
      { text: 'vector and embedding weaknesses', href: OWASP_VECTOR },
      ' adds that scoping should be validated on the server, that a scope supplied by the client is a suggestion rather than a control, and that access control should work at the chunk level because a mostly public document can contain a confidential paragraph.',
    ),
    p('In practice, that means:'),
    ul(
      ['Carry each document’s permissions into the index, and keep them current when people or permissions change.'],
      ['Filter by the asking user’s rights as part of the search, not after the answer has been written.'],
    ),

    h2('injection', 'Documents can carry instructions'),
    p(
      'A documents system reads text that many people wrote, including emails, uploads and web pages. Some of that text could be written to manipulate the model. OWASP’s 2026 entry on ',
      { text: 'prompt injection', href: OWASP_INJECTION },
      ' explains that models make no architectural distinction between instructions and data, that injected content can arrive through retrieved documents, and that an injection written into a retrieval store can taint every later session that reads from it. It states that no reliable prevention mechanism exists today, and advises designing on the assumption that an injection will eventually succeed, so that it cannot cause harm.',
    ),
    p(
      'For a question-and-answer system, one of the strongest protections is simple: keep it read-only. An assistant that can only read documents and write answers can do much less damage than one that can also send email or change records. For actions, see our article on ',
      { text: 'what makes an AI agent reliable', route: 'insight:what-makes-an-ai-agent-reliable' },
      '.',
    ),

    h2('evaluation', 'How to evaluate it'),
    p(
      'Build an evaluation set from real questions that your staff actually ask, together with the passages and answers a correct response should contain. Include questions that should be answered with “not found”, questions whose answers recently changed, and questions that test whether someone without access can see restricted material.',
    ),
    p(
      'Evaluate retrieval and generation separately. The paper introducing ',
      { text: 'Ragas', href: RAGAS },
      ' describes a framework for reference-free evaluation of RAG pipelines and notes that there are several dimensions to consider: whether retrieval identifies relevant and focused passages, whether the model uses those passages faithfully, and the quality of the generated answer itself. That separation is useful whichever tool you use, because it tells you where to look when an answer is wrong.',
    ),
    p(
      'Automated scores are imperfect, so have people review a sample regularly. Rerun the evaluation whenever documents, chunking, search settings, prompts or the model change, and keep monitoring after launch.',
    ),

    h2('prototype-vs-production', 'Prototype versus production-ready'),
    {
      type: 'table',
      caption: 'How a prototype differs from a production-ready system',
      headers: ['Aspect', 'Prototype', 'Production-ready'],
      rows: [
        ['Documents', 'A handful of sample files loaded once', 'All intended sources, kept in sync, with updates, deletions and versions handled'],
        ['Permissions', 'Everyone can retrieve everything', 'Enforced per user inside retrieval, kept current and logged'],
        ['Citations', 'A link or file name', 'The exact passage, with title, date or version, easy to check'],
        ['Quality', 'Judged by trying a few questions', 'An evaluation set, regression checks and monitoring'],
        ['Security', 'Not considered', 'Injection-aware design, read-only by default, reviewed data handling'],
        ['When it does not know', 'Produces a plausible answer', 'Says so and offers a route to a person or another source'],
      ],
    },

    h2('hypothetical-example', 'A hypothetical example'),
    p(
      'Imagine a staff assistant that answers “How many days of notice do I need for leave?” with a citation to the leave policy. The linked policy is the 2022 version, and a 2024 update, stored elsewhere, changed the answer. The citation is real and the answer is wrong. This is an illustration, not a real case. A system that stores each document’s version and date, prefers the current one and shows the date beside the quote would have exposed the problem at a glance.',
    ),

    h2('is-it-right', 'Is this the right tool?'),
    p(
      'Sometimes it is not. If your documents are a mess, the first job is tidying them: one authoritative version of each, clear owners and retired old files. If answers must be exact, such as a price or a stock level, a direct database lookup is safer than language generation.',
    ),
    p(
      'If you do go ahead, start narrow. Choose one body of content, such as a single team’s handbook, and a handful of question types, then widen as your evaluation set grows. Our article on ',
      { text: 'which processes are worth automating', route: 'insight:which-business-processes-worth-automating' },
      ' offers a way to choose where to begin, and you can read about the kind of work we do under ',
      { text: 'AI applications', route: 'service:ai-applications' },
      '.',
    ),

    h2('checklist', 'A readiness checklist'),
    checks(
      ['Do we know which documents are authoritative, current and owned?'],
      ['Can we extract their text cleanly, including tables and scans?'],
      ['Does each passage carry its source, date, version and permissions?'],
      ['Are permissions enforced during retrieval, and kept in step with changes?'],
      ['Do citations point to the exact passage, with its date or version?'],
      ['Can the system say “not found”, and flag conflicting or outdated sources?'],
      ['Is the assistant read-only, and is untrusted content handled on the assumption it may contain instructions?'],
      ['Do we have an evaluation set covering real questions, unanswerable ones and permission traps?'],
      ['Do we measure retrieval and answer quality separately, and rerun after every change?'],
      ['Is there a named owner, a feedback route and a plan to keep the content current?'],
    ),

    h2('conclusion', 'What to take away'),
    p(
      'Searching documents by asking questions is genuinely useful, and the technology to do it is widely available. What separates a useful system from a risky one is the work around the model: clean ingestion, careful retrieval, honest citations, permissions enforced where the search happens, protection against hostile text and steady measurement. Treat a citation as a way to check an answer, not as proof that it is right, and a documents assistant can earn the trust of the people who rely on it.',
    ),
  ],
  sources: [
    { title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks', publisher: 'Lewis et al., arXiv (NeurIPS 2020)', url: LEWIS },
    { title: 'Introducing Contextual Retrieval', publisher: 'Anthropic', url: CONTEXTUAL },
    { title: 'Evaluating Verifiability in Generative Search Engines', publisher: 'Liu, Zhang and Liang, arXiv', url: LIU },
    { title: 'Ragas: Automated Evaluation of Retrieval Augmented Generation', publisher: 'Es et al., arXiv', url: RAGAS },
    { title: 'LLM01:2026 Prompt Injection (OWASP Top 10 for LLM Applications 2026)', publisher: 'OWASP GenAI Security Project', url: OWASP_INJECTION },
    { title: 'LLM02:2026 Sensitive Information Disclosure (OWASP Top 10 for LLM Applications 2026)', publisher: 'OWASP GenAI Security Project', url: OWASP_DISCLOSURE },
    { title: 'LLM07:2026 Misinformation (OWASP Top 10 for LLM Applications 2026)', publisher: 'OWASP GenAI Security Project', url: OWASP_MISINFO },
    { title: 'LLM09:2026 Vector and Embedding Weaknesses (OWASP Top 10 for LLM Applications 2026)', publisher: 'OWASP GenAI Security Project', url: OWASP_VECTOR },
  ],
};
