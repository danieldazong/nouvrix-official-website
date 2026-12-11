import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { JSDOM } from 'jsdom';

process.env.INSIGHTS_INCLUDE_DRAFTS = '1';

const dom = new JSDOM('<!doctype html><html lang="en"><head></head><body><div id="root"></div></body></html>', {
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
const { hydrateRoot } = await import('react-dom/client');
const { renderToString } = await import('react-dom/server');
const { BrowserRouter, StaticRouter } = await import('react-router');
const { default: App } = await import('../src/App.tsx');
const win = dom.window;
const doc = win.document;

/** Hydrates server-rendered HTML in jsdom and returns every console.error / console.warn raised. */
async function hydrate(serverUrl: string, browserUrl = serverUrl): Promise<{ problems: string[]; container: Element; done: () => Promise<void> }> {
  const html = renderToString(createElement(StaticRouter, { location: serverUrl }, createElement(App)));
  const container = doc.getElementById('root')!;
  container.innerHTML = html;
  container.setAttribute('data-prerendered', '');
  win.history.replaceState(null, '', browserUrl);
  const problems: string[] = [];
  const realError = console.error, realWarn = console.warn;
  console.error = (...a: unknown[]) => problems.push(a.map(String).join(' ').slice(0, 300));
  console.warn = (...a: unknown[]) => problems.push(a.map(String).join(' ').slice(0, 300));
  let root: ReturnType<typeof hydrateRoot>;
  try {
    await act(async () => {
      root = hydrateRoot(container, createElement(BrowserRouter, null, createElement(App)), {
        onRecoverableError: (e) => problems.push('recoverable: ' + String(e)),
      });
    });
    await act(async () => { await new Promise((r) => setTimeout(r, 20)); });
  } finally {
    console.error = realError;
    console.warn = realWarn;
  }
  return { problems, container, done: async () => { await act(async () => root!.unmount()); } };
}

describe('React hydration of prerendered Insights pages', () => {
  test('article page hydrates with no warnings and without duplicating content', async () => {
    const before = renderToString(createElement(StaticRouter, { location: '/insights/before-you-build-an-app' }, createElement(App)));
    const h1s = (before.match(/<h1/g) ?? []).length;
    assert.equal(h1s, 1);
    const { problems, container, done } = await hydrate('/insights/before-you-build-an-app');
    try {
    assert.deepEqual(problems, []);
    assert.equal(container.querySelectorAll('h1').length, 1);
    assert.equal(container.querySelectorAll('footer').length, 1);
    assert.equal(container.querySelectorAll('[data-insight-article]').length, 1);
    } finally { await done(); }
  });

  test('listing hydrates cleanly', async () => {
    const { problems, container, done } = await hydrate('/insights');
    try {
    assert.deepEqual(problems, []);
    assert.equal(container.querySelectorAll('h1').length, 1);
    assert.equal(container.querySelectorAll('[data-featured-article]').length, 1);
    } finally { await done(); }
  });

  test('a filtered URL opened on the prerendered listing still hydrates cleanly, then applies the filter', async () => {
    // The static file is the unfiltered listing; the browser URL carries ?category=…
    const { problems, container, done } = await hydrate('/insights', '/insights?category=ai-engineering');
    try {
    assert.deepEqual(problems, [], 'no hydration mismatch from the query string');
    assert.equal(container.querySelector('nav[aria-label^="Filter"] a[aria-current="true"]')!.textContent, 'AI Engineering');
    assert.equal(container.querySelectorAll('[data-featured-article]').length, 0);
    } finally { await done(); }
  });

  test('existing prerender-free routes are untouched by the hydrate path', async () => {
    const { problems, done } = await hydrate('/pricing');
    await done();
    assert.deepEqual(problems, []);
  });
});
