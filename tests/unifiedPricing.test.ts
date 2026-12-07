import assert from 'node:assert/strict';
import { afterEach, describe, test } from 'node:test';
import { JSDOM } from 'jsdom';
import { processStartProjectSubmission, validateAndBuildBrief } from '../server/projectEmailService.ts';

const dom = new JSDOM('<!doctype html><html><head></head><body><div id="root"></div></body></html>', {
  url: 'https://nouvrix.test/',
  pretendToBeVisual: true,
});
for (const key of [
  'window', 'document', 'navigator', 'history', 'location', 'HTMLElement', 'Node', 'Event',
  'MouseEvent', 'PopStateEvent', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame',
]) {
  Object.defineProperty(globalThis, key, {
    value: (dom.window as unknown as Record<string, unknown>)[key],
    configurable: true,
    writable: true,
  });
}
(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
(dom.window as unknown as { scrollTo: () => void }).scrollTo = () => {};

const { act, createElement } = await import('react');
const { createRoot } = await import('react-dom/client');
const { BrowserRouter } = await import('react-router');
const { default: App } = await import('../src/App.tsx');
const win = dom.window;
const doc = win.document;

type Root = ReturnType<typeof createRoot>;
let root: Root | null = null;
async function mount(url = '/'): Promise<void> {
  win.history.replaceState(null, '', url);
  root = createRoot(doc.getElementById('root')!);
  await act(async () => {
    root!.render(createElement(BrowserRouter, null, createElement(App)));
  });
}
afterEach(async () => {
  if (root) {
    const r = root;
    root = null;
    await act(async () => r.unmount());
  }
});

const { NOUVRIX_PRICING_CONFIG } = await import('../src/pricing/pricingConfig.ts');
const { calculateProjectEstimate } = await import('../src/pricing/pricingEngine.ts');
const { getServiceScopeEstimates } = await import('../src/pricing/serviceEstimates.ts');
const { START_PROJECT_BUDGET_OPTIONS, LEGACY_START_PROJECT_BUDGETS } = await import('../src/pricing/startProjectOptions.ts');
const { SERVICES } = await import('../src/data/nouvrixData.ts');

const NEW_BUDGETS = [
  'Under $1,000',
  '$1,000 – $1,999',
  '$2,000 – $4,999',
  '$5,000 – $9,999',
  '$10,000 – $19,999',
  '$20,000 – $39,999',
  '$40,000+',
  'Ongoing Retainer',
  'Not sure yet',
];
const realFetch = globalThis.fetch;

async function click(el: Element): Promise<void> {
  await act(async () => {
    el.dispatchEvent(new win.MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }));
  });
}
async function type(sel: string, value: string): Promise<void> {
  const el = doc.querySelector<HTMLInputElement | HTMLTextAreaElement>(sel)!;
  const proto = el.tagName === 'TEXTAREA' ? win.HTMLTextAreaElement.prototype : win.HTMLInputElement.prototype;
  await act(async () => {
    Object.getOwnPropertyDescriptor(proto, 'value')!.set!.call(el, value);
    el.dispatchEvent(new win.Event('input', { bubbles: true }));
  });
}
async function choose(sel: string, value: string): Promise<void> {
  const el = doc.querySelector<HTMLSelectElement>(sel)!;
  await act(async () => {
    Object.getOwnPropertyDescriptor(win.HTMLSelectElement.prototype, 'value')!.set!.call(el, value);
    el.dispatchEvent(new win.Event('change', { bubbles: true }));
  });
}
const overview = () =>
  [...doc.querySelectorAll('main span')].find((s) => /Currently Selected Focus/.test(s.textContent ?? ''))!.parentElement!;
const serviceButton = (title: string) =>
  [...doc.querySelectorAll('form button')].find((b) => (b.textContent ?? '').includes(title))! as HTMLButtonElement;

describe('one source of truth: Start a Project overview vs Pricing calculator', () => {
  test('every service maps to exactly one calculator project type', () => {
    for (const s of SERVICES) {
      assert.equal(NOUVRIX_PRICING_CONFIG.projectTypes.filter((p) => p.serviceSlug === s.slug).length, 1, s.slug);
      assert.ok(getServiceScopeEstimates(s.slug));
    }
    assert.equal(getServiceScopeEstimates('not-a-service'), null);
  });

  test('Business Website Focused v1 is $1,200 – $2,500 in the engine, the helper and on both pages', async () => {
    const engine = calculateProjectEstimate({
      projectTypeIds: ['websites'], scopeLevelId: 'focused-v1', capabilityIds: [],
      timelineId: 'standard', supportId: 'launch-handoff',
    });
    assert.equal(engine.displayEstimate, '$1,200 – $2,500');
    assert.equal(getServiceScopeEstimates('websites')![0].priceDisplay, engine.displayEstimate);

    await mount('/start-project?service=websites');
    assert.ok(overview().textContent!.includes('$1,200 – $2,500'));
    assert.ok(!overview().textContent!.includes('$6,500'));
    await act(async () => root!.unmount());
    root = null;

    await mount('/pricing');
    const websiteBtn = [...doc.querySelectorAll('main button')].find((b) => /Business Website/.test(b.textContent ?? ''))!;
    await click(websiteBtn);
    assert.ok(doc.querySelector('main')!.textContent!.includes('$1,200 – $2,500'), 'Pricing page shows the same estimate');
  });

  test('all services and scope levels equal the engine, with no stale starting prices', async () => {
    await mount('/start-project');
    for (const s of SERVICES) {
      await click(serviceButton(s.title));
      const text = overview().textContent!;
      const project = NOUVRIX_PRICING_CONFIG.projectTypes.find((p) => p.serviceSlug === s.slug)!;
      const f = project.tiers['focused-v1'].price;
      const st = project.tiers['standard-build'].price;
      const fmt = (n: number) => '$' + n.toLocaleString('en-US');
      assert.ok(text.includes(fmt(f.min) + ' – ' + fmt(f.max)), s.slug + ' focused');
      assert.ok(text.includes(fmt(st.min) + ' – ' + fmt(st.max)), s.slug + ' standard');
      assert.ok(text.includes('Custom estimate'), s.slug + ' full platform');
      assert.ok(!text.includes('From ' + s.startingPrice), s.slug + ' stale price');
    }
  });

  test('different services produce different estimates (no single price for every project)', () => {
    const shown = new Set(SERVICES.map((s) => getServiceScopeEstimates(s.slug)![0].priceDisplay));
    assert.equal(shown.size, SERVICES.length);
  });

  test('the estimate is labelled preliminary and never presented as a quote or a binding timeline', async () => {
    await mount('/start-project');
    const text = overview().textContent!;
    assert.match(text, /Preliminary estimate · not a quote/);
    assert.match(text, /Final pricing and timelines are confirmed after we review your requirements/);
  });

  test('the anticipated budget is shown separately and never changes the estimate', async () => {
    await mount('/start-project?service=websites');
    const before = overview().textContent!.replace(/Your anticipated budget.*$/, '');
    await choose('#bp-budget', 'Under $1,000');
    const after = overview().textContent!;
    assert.equal(doc.querySelector('[data-testid=overview-budget]')!.textContent, 'Under $1,000');
    assert.match(after, /Your anticipated budget/);
    assert.equal(after.replace(/Your anticipated budget.*$/, ''), before);
    assert.ok(after.includes('$1,200 – $2,500'));
  });
});

describe('budget dropdown', () => {
  test('offers exactly the nine approved options in order, defaulting to Not sure yet', async () => {
    assert.deepEqual([...START_PROJECT_BUDGET_OPTIONS], NEW_BUDGETS);
    await mount('/start-project');
    assert.deepEqual([...doc.querySelectorAll('#bp-budget option')].map((o) => o.getAttribute('value')), NEW_BUDGETS);
    assert.equal(doc.querySelector<HTMLSelectElement>('#bp-budget')!.value, 'Not sure yet');
  });

  for (const budget of NEW_BUDGETS) {
    test('submits with budget "' + budget + '" (no rejection of small budgets)', async () => {
      const calls: Array<Record<string, unknown>> = [];
      globalThis.fetch = (async (_u: string, init: RequestInit) => {
        calls.push(JSON.parse(String(init.body)));
        return new Response(JSON.stringify({ ok: true, referenceId: 'NVX-000001' }), { status: 200 });
      }) as typeof fetch;
      await mount('/start-project?service=websites');
      await choose('#bp-budget', budget);
      await type('#bp-name', 'Alex Rivera');
      await type('#bp-email', 'alex@example.com');
      await type('#bp-summary', 'We need a simple website for our new local business.');
      await act(async () => {
        doc.querySelector('form')!.dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
        await new Promise((r) => setTimeout(r, 30));
      });
      globalThis.fetch = realFetch;
      assert.equal(calls.length, 1);
      assert.equal(calls[0].budget, budget);
      assert.deepEqual(Object.keys(calls[0]).sort(), [
        'budget', 'company', 'email', 'name', 'selectedService', 'summary', 'timeline', 'website',
      ]);
      assert.match(doc.querySelector('main')!.textContent!, /Blueprint Received/);
      assert.match(doc.querySelector('main')!.textContent!, /Anticipated Budget/);
    });
  }
});

describe('server handling of new and legacy budgets', () => {
  const base = {
    selectedService: 'websites',
    timeline: '1–2 months',
    name: 'Jordan Lee',
    email: 'jordan@example.com',
    summary: 'We need a simple marketing website for our new business.',
  };

  for (const budget of [...NEW_BUDGETS, ...LEGACY_START_PROJECT_BUDGETS]) {
    test('accepts "' + budget + '" and reports it unchanged in the brief', () => {
      const r = validateAndBuildBrief({ ...base, budget });
      assert.equal(r.ok, true);
      if (r.ok) assert.equal(r.brief.rows.find((x) => x.label === 'Anticipated Investment')!.value, budget);
    });
  }

  for (const bad of ['', 'Under $500', 'Under $2,000', '$1,000-$1,999', 'free', 42, null]) {
    test('rejects invalid budget ' + JSON.stringify(bad), () => {
      const r = validateAndBuildBrief({ ...base, budget: bad as unknown as string });
      assert.equal(r.ok, false);
      if (!r.ok) assert.equal(r.status, 400);
    });
  }

  test('notification emails carry the exact selected budget', async () => {
    const sent: Array<{ to: string[]; text: string; html: string }> = [];
    const saved = { k: process.env.RESEND_API_KEY, n: process.env.NOTIFICATION_EMAIL };
    process.env.RESEND_API_KEY = 're_test_key_do_not_leak';
    process.env.NOTIFICATION_EMAIL = 'studio@nouvrix.test';
    globalThis.fetch = (async (_u: unknown, init?: RequestInit) => {
      sent.push(JSON.parse(String(init?.body)));
      return new Response('{}', { status: 200 });
    }) as typeof fetch;
    const result = await processStartProjectSubmission({ ...base, budget: '$1,000 – $1,999' }, '198.51.100.77');
    globalThis.fetch = realFetch;
    if (saved.k === undefined) delete process.env.RESEND_API_KEY; else process.env.RESEND_API_KEY = saved.k;
    if (saved.n === undefined) delete process.env.NOTIFICATION_EMAIL; else process.env.NOTIFICATION_EMAIL = saved.n;
    assert.equal(result.status, 200);
    assert.equal(sent.length, 2);
    for (const m of sent) {
      assert.ok(m.text.includes('Anticipated Investment: $1,000 – $1,999'), m.to.join());
      assert.ok(m.html.includes('$1,000 – $1,999'));
    }
  });
});
