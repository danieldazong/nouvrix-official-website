import assert from 'node:assert/strict';
import { afterEach, describe, test } from 'node:test';
import { JSDOM } from 'jsdom';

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
const { SERVICES } = await import('../src/data/nouvrixData.ts');
const { getServiceScopeEstimates } = await import('../src/pricing/serviceEstimates.ts');
const win = dom.window;
const doc = win.document;

type Root = ReturnType<typeof createRoot>;
let root: Root | null = null;
const realFetch = globalThis.fetch;

async function mount(url = '/start-project'): Promise<void> {
  win.history.replaceState(null, '', url);
  root = createRoot(doc.getElementById('root')!);
  await act(async () => {
    root!.render(createElement(BrowserRouter, null, createElement(App)));
  });
}
afterEach(async () => {
  globalThis.fetch = realFetch;
  if (root) {
    const r = root;
    root = null;
    await act(async () => r.unmount());
  }
});

const focusTitle = () => {
  const label = [...doc.querySelectorAll('main span')].find((s) => /Currently Selected Focus/.test(s.textContent ?? ''));
  return label?.nextElementSibling?.textContent ?? null;
};
const focusCard = () =>
  [...doc.querySelectorAll('main span')].find((s) => /Currently Selected Focus/.test(s.textContent ?? ''))!.parentElement!;
const serviceButton = (title: string) =>
  [...doc.querySelectorAll('form button')].find((b) => (b.textContent ?? '').includes(title))! as HTMLButtonElement;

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

describe('Start a Project layout (form left, overview right)', () => {
  test('desktop grid places the form in the left 7 columns and the overview in the right 5', async () => {
    await mount();
    const form = doc.querySelector('main form')!;
    const aside = focusCard().parentElement!;
    const formCls = form.className;
    const asideCls = aside.className;
    assert.match(formCls, /lg:col-span-7/);
    assert.match(formCls, /lg:col-start-1/);
    assert.match(asideCls, /lg:col-span-5/);
    assert.match(asideCls, /lg:col-start-8/);
    assert.match(formCls, /lg:row-start-1/);
    assert.match(asideCls, /lg:row-start-1/);
  });

  test('right column is sticky below the header, only on tall desktop viewports', async () => {
    await mount();
    const cls = focusCard().parentElement!.className;
    assert.match(cls, /lg:[[]@media[(]min-height:960px[)].:sticky/);
    assert.match(cls, /xl:[[]@media[(]min-height:840px[)].:sticky/);
    assert.match(cls, /lg:top-28/);
    assert.doesNotMatch(cls, /(^|\s)sticky(\s|$)/, 'sticky must not apply below lg');
  });

  test('below lg the wrapper is display:contents and children are ordered intro, overview, form', async () => {
    await mount();
    const wrapper = focusCard().parentElement!;
    assert.match(wrapper.className, /(^|\s)contents(\s|$)/);
    const intro = doc.querySelector('main h1')!.parentElement!;
    const form = doc.querySelector('main form')!;
    const order = (el: Element) => Number(/(?:^|\s)order-(\d)(?:\s|$)/.exec(el.className)?.[1]);
    assert.ok(order(intro) < order(focusCard()) && order(focusCard()) < order(form));
    for (const el of [intro, focusCard(), form]) assert.match(el.className, /lg:order-none/);
  });

  test('intro text, heading and overview live in the same right-hand wrapper; the form does not', async () => {
    await mount();
    const wrapper = focusCard().parentElement!;
    assert.ok(wrapper.contains(doc.querySelector('main h1')));
    assert.ok(wrapper.contains(focusCard()));
    assert.ok(!wrapper.contains(doc.querySelector('main form')));
    assert.equal(doc.querySelector('main h1')!.textContent, 'Project Scoping Blueprint');
    assert.ok([...doc.querySelectorAll('main span')].some((s) => s.textContent === 'Start a Project'));
  });

  test('keyboard order: heading/overview have no focusable elements, so Tab goes straight to the form', async () => {
    await mount();
    const wrapper = focusCard().parentElement!;
    assert.equal(wrapper.querySelectorAll('a, button, input, select, textarea, [tabindex]').length, 0);
  });
});

describe('Start a Project behaviour is unchanged', () => {
  test('field ids, names, options and honeypot are preserved', async () => {
    await mount();
    for (const id of ['bp-name', 'bp-email', 'bp-company', 'bp-summary', 'bp-budget', 'bp-timeline', 'bp-website']) {
      assert.ok(doc.getElementById(id), `missing #${id}`);
    }
    assert.equal(doc.getElementById('bp-website')!.getAttribute('name'), 'website');
    assert.deepEqual(
      [...doc.querySelectorAll('#bp-budget option')].map((o) => o.getAttribute('value')),
      ['Under $1,000', '$1,000 – $1,999', '$2,000 – $4,999', '$5,000 – $9,999', '$10,000 – $19,999', '$20,000 – $39,999', '$40,000+', 'Ongoing Retainer', 'Not sure yet']
    );
    assert.equal(doc.querySelectorAll('form button[type="button"]').length, SERVICES.length);
  });

  test('the overview card follows the selected capability for every service', async () => {
    await mount();
    assert.equal(focusTitle(), SERVICES[0].title);
    for (const s of SERVICES) {
      await click(serviceButton(s.title));
      assert.equal(focusTitle(), s.title);
      const card = focusCard();
      for (const scope of getServiceScopeEstimates(s.slug)!) {
        assert.ok(card.textContent!.includes(scope.priceDisplay), s.slug + ' ' + scope.scopeTitle);
      }
      assert.ok(!card.textContent!.includes('From ' + s.startingPrice), 'outdated starting price removed');
    }
  });

  test('?service= preselection still drives the overview', async () => {
    await mount('/start-project?service=saas-mvp');
    assert.equal(focusTitle(), SERVICES.find((s) => s.slug === 'saas-mvp')!.title);
  });

  test('validation messages are unchanged', async () => {
    await mount();
    const submit = async () =>
      act(async () => {
        doc.querySelector('form')!.dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
      });
    await submit();
    assert.match(doc.querySelector('[role="alert"]')!.textContent!, /Please enter your name/);
    await type('#bp-name', 'Alex Rivera');
    await submit();
    assert.match(doc.querySelector('[role="alert"]')!.textContent!, /valid work email/);
    await type('#bp-email', 'alex@example.com');
    await submit();
    assert.match(doc.querySelector('[role="alert"]')!.textContent!, /at least 15 characters/);
  });

  test('submission posts the same payload to /api/start-project and shows success only when ok', async () => {
    const calls: Array<{ url: string; body: Record<string, unknown> }> = [];
    globalThis.fetch = (async (url: string, init: RequestInit) => {
      calls.push({ url, body: JSON.parse(String(init.body)) });
      return new Response(JSON.stringify({ ok: true, referenceId: 'NVX-123456' }), { status: 200 });
    }) as typeof fetch;
    await mount('/start-project?service=mobile-apps');
    await type('#bp-name', 'Alex Rivera');
    await type('#bp-email', 'alex@example.com');
    await type('#bp-company', 'Northstar');
    await type('#bp-summary', 'We want to build a companion app for our customers.');
    await act(async () => {
      doc.querySelector('form')!.dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
      await new Promise((r) => setTimeout(r, 30));
    });
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, '/api/start-project');
    assert.deepEqual(Object.keys(calls[0].body).sort(), [
      'budget', 'company', 'email', 'name', 'selectedService', 'summary', 'timeline', 'website',
    ]);
    assert.equal(calls[0].body.selectedService, 'mobile-apps');
    assert.equal(calls[0].body.budget, 'Not sure yet');
    assert.match(doc.querySelector('main')!.textContent!, /Blueprint Received · NVX-123456/);
  });

  test('a failed submission shows the server error and no success screen', async () => {
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ ok: false, error: 'Email delivery is not configured yet.' }), { status: 503 })) as typeof fetch;
    await mount();
    await type('#bp-name', 'Alex Rivera');
    await type('#bp-email', 'alex@example.com');
    await type('#bp-summary', 'We want to build a companion app for our customers.');
    await act(async () => {
      doc.querySelector('form')!.dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
      await new Promise((r) => setTimeout(r, 30));
    });
    assert.match(doc.querySelector('[role="alert"]')!.textContent!, /not configured/);
    assert.doesNotMatch(doc.querySelector('main')!.textContent!, /Blueprint Received/);
  });
});
