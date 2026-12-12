import assert from 'node:assert/strict';
import { afterEach, describe, test } from 'node:test';
import { JSDOM } from 'jsdom';

// Drafts are switched on for this file only (each test file runs in its own process).
process.env.INSIGHTS_INCLUDE_DRAFTS = '0';

const dom = new JSDOM('<!doctype html><html lang="en"><head><meta property="og:type" content="website"></head><body><div id="root"></div></body></html>', {
  url: 'https://nouvrix.test/',
  pretendToBeVisual: true,
});
for (const key of [
  'window', 'document', 'navigator', 'history', 'location', 'HTMLElement', 'HTMLAnchorElement',
  'Node', 'Event', 'MouseEvent', 'PopStateEvent', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame',
]) {
  Object.defineProperty(globalThis, key, { value: (dom.window as unknown as Record<string, unknown>)[key], configurable: true, writable: true });
}
(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
(dom.window as unknown as { scrollTo: () => void }).scrollTo = () => {};

const { act, createElement } = await import('react');
const { createRoot } = await import('react-dom/client');
const { BrowserRouter } = await import('react-router');
const { default: App } = await import('../src/App.tsx');
const win = dom.window;
const doc = win.document;
let root: ReturnType<typeof createRoot> | null = null;

async function mount(url: string): Promise<void> {
  await unmount();
  win.history.replaceState(null, '', url);
  root = createRoot(doc.getElementById('root')!);
  await act(async () => {
    root!.render(createElement(BrowserRouter, null, createElement(App)));
  });
}
async function unmount(): Promise<void> {
  if (root) { const r = root; root = null; await act(async () => r.unmount()); }
  doc.head.querySelectorAll('link[rel="canonical"], meta[name="robots"], script[type="application/ld+json"]').forEach((el) => el.remove());
}
async function click(el: Element): Promise<void> {
  await act(async () => { el.dispatchEvent(new win.MouseEvent('click', { bubbles: true, cancelable: true, button: 0 })); });
}
const here = () => win.location.pathname + win.location.search;
afterEach(unmount);

describe('Production-like build with no published articles: existing experience is untouched', () => {
  test('/insights still serves the existing notes page, not the new empty listing', async () => {
    await mount('/insights');
    assert.match(doc.querySelector('h1')!.textContent ?? '', /Notes on scoping, software craft, and practical AI/);
    assert.equal(doc.querySelectorAll('[data-featured-article], [data-article-card], nav[aria-label^="Filter"]').length, 0);
    assert.ok(doc.querySelectorAll('article').length >= 3, 'legacy notes still listed');
    assert.equal(doc.title, 'Insights | Nouvrix');
    assert.equal(doc.head.querySelector('meta[name=robots]'), null, 'the existing page stays indexable, as before');
  });

  test('draft article URLs do not exist: not found, no content, noindex', async () => {
    for (const slug of ['before-you-build-an-app', 'custom-software-vs-saas', 'which-business-processes-worth-automating', 'what-makes-an-ai-agent-reliable', 'the-mvp-trap', 'what-happens-after-software-launch', 'ai-answers-across-your-documents']) {
      await mount(`/insights/${slug}`);
      assert.equal(doc.querySelector('[data-insight-article]'), null, slug);
      assert.doesNotMatch(doc.body.textContent ?? '', /Seven Questions|Draft preview|SaaS|Excessive Agency|MVP Trap|After Your Software Launch|Across Their Documents/, slug);
      assert.equal(doc.head.querySelector('meta[name=robots]')?.getAttribute('content'), 'noindex', slug);
    }
  });

  test('no draft text is present anywhere on /insights', async () => {
    await mount('/insights');
    assert.doesNotMatch(doc.body.textContent ?? '', /Before You Build an App|Custom Software vs|Worth Automating|Reliable Enough|MVP Trap|After Your Software Launch|Across Their Documents|Unpublished draft|Ideas worth building on/);
  });
});
