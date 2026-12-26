import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { after, describe, test } from 'node:test';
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
const { pathToRoute } = await import('../src/routes.ts');
const { pagesWithOwnHead, renderPageHead } = await import('../src/staticHead.ts');

const win = dom.window;
const doc = win.document;
const LANDING = '/us-in-words';
const PRIVACY = '/us-in-words/privacy';
const SUPPORT = '/us-in-words/support';
const PAGES = [LANDING, PRIVACY, SUPPORT];

let root: ReturnType<typeof createRoot> | null = null;
async function unmount() {
  const r = root;
  root = null;
  if (r) await act(async () => r.unmount());
}
async function mount(url: string) {
  await unmount();
  win.history.replaceState(null, '', url);
  root = createRoot(doc.getElementById('root')!);
  await act(async () => {
    root!.render(createElement(BrowserRouter, null, createElement(App)));
  });
}
async function click(el: Element) {
  await act(async () => {
    el.dispatchEvent(new win.MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }));
  });
}
const text = () => doc.body.textContent!;
after(unmount);

describe('Us in Words pages', () => {
  for (const path of PAGES) {
    test(`${path}: own chrome, one h1, working links and images`, async () => {
      await mount(path);
      assert.equal(doc.querySelectorAll('h1').length, 1);
      assert.equal(doc.querySelector('nav[aria-label="Primary navigation"]'), null, 'no Nouvrix navbar');
      const footer = [...doc.querySelectorAll('footer a')].map((a) => a.getAttribute('href'));
      assert.deepEqual(footer, [PRIVACY, SUPPORT, '/']);
      assert.match(doc.querySelector('footer')!.textContent!, /Nouvrix LLC/);

      for (const a of doc.querySelectorAll('a')) {
        const href = a.getAttribute('href')!;
        if (href.startsWith('#')) assert.ok(doc.getElementById(href.slice(1)), `missing target ${href}`);
        else if (href.startsWith('/')) assert.notEqual(pathToRoute(href), 'not-found', href);
        else assert.match(href, /^(https:\/\/|mailto:hello@nouvrix\.com\?subject=)/);
      }
      for (const img of doc.querySelectorAll('img')) {
        assert.ok(existsSync(new URL('../public' + img.getAttribute('src'), import.meta.url)), img.src);
      }
    });

    test(`${path}: no price, store link, placeholder or unreleased feature`, async () => {
      await mount(path);
      assert.doesNotMatch(text(), /\$\s?\d/);
      assert.doesNotMatch(text(), /TODO|TBD|lorem|placeholder|\[[A-Z]/i);
      assert.doesNotMatch(text(), /multiplayer|invite your partner|cloud sync|google play|android/i);
      assert.doesNotMatch(doc.body.innerHTML, /apps\.apple\.com|play\.google\.com|<form|<input/);
    });
  }

  test('landing page states the release status and card counts', async () => {
    await mount(LANDING);
    assert.equal(doc.querySelector('h1')!.textContent, 'Fall in love with the conversation.');
    for (const s of ['Coming soon to the App Store', '1,000', '832 conversation cards', '168 action cards', '80 built-in cards']) {
      assert.ok(text().includes(s), s);
    }
    assert.equal(doc.querySelectorAll('section[aria-labelledby="stages"] h3').length, 5);
    assert.equal(doc.querySelectorAll('section[aria-labelledby="categories"] h3').length, 8);
  });

  test('privacy policy discloses RevenueCat data and never claims to collect nothing', async () => {
    await mount(PRIVACY);
    for (const s of ['RevenueCat', 'identifier for vendor', 'IP address', 'even if you only use the free version', 'Nouvrix LLC']) {
      assert.ok(text().includes(s), s);
    }
    assert.doesNotMatch(text(), /collects? no (data|information)|(don’t|do not|doesn’t) collect any (data|information)/i);
  });

  test('moving between product pages and back to Nouvrix updates the page and metadata', async () => {
    await mount(LANDING);
    const og = () => doc.head.querySelector('meta[property="og:image"]')?.getAttribute('content');
    assert.equal(og(), 'https://www.nouvrix.com/images/products/us-in-words/social-card.png');
    await click(doc.querySelector(`header a[href="${PRIVACY}"]`)!);
    assert.equal(win.location.pathname, PRIVACY);
    assert.equal(doc.querySelector('h1')!.textContent, 'Privacy Policy');
    await click(doc.querySelector('footer a[href="/"]')!);
    assert.equal(win.location.pathname, '/');
    assert.ok(doc.querySelector('nav[aria-label="Primary navigation"]'));
    assert.equal(og(), undefined);
  });

  const card = () =>
    [...doc.querySelectorAll('main article')].find((a) => a.querySelector('h2')?.textContent === 'Us in Words');
  const button = (label: string, within: ParentNode = doc) =>
    [...within.querySelectorAll('button, a')].find((b) => b.textContent?.trim() === label)!;

  test('Our Products lists it under All Products and Consumer Mobile only', async () => {
    await mount('/products');
    for (const [filter, shown] of [['Consumer Mobile', true], ['SaaS Platforms', false], ['AI Systems', false], ['All Products', true]] as const) {
      await click(button(filter));
      assert.equal(!!card(), shown, filter);
      assert.equal(doc.querySelector('main')!.textContent!.includes('Us in Words'), shown, `${filter}: no leftover banner`);
    }
  });

  test('the showcase card opens the product page, and Build Something Similar keeps its destination', async () => {
    await mount('/products');
    await click(button('Explore Us in Words', card()!));
    assert.equal(win.location.pathname, LANDING);
    await mount('/products');
    await click(button('Build Something Similar', card()!));
    assert.equal(win.location.pathname, '/start-project');
  });
});

describe('static metadata for link previews', () => {
  const shell = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

  test('covers exactly the three product pages, and the image exists', () => {
    assert.deepEqual(pagesWithOwnHead().map((p) => p.path), PAGES);
    assert.ok(existsSync(new URL('../public/images/products/us-in-words/social-card.png', import.meta.url)));
  });

  test('replaces the site defaults and keeps the app script', () => {
    for (const { route, path } of pagesWithOwnHead()) {
      const page = new JSDOM(renderPageHead(shell, route)).window.document;
      for (const sel of ['title', 'meta[name="description"]', 'link[rel="canonical"]', 'meta[property="og:title"]', 'meta[property="og:description"]', 'meta[property="og:image"]']) {
        assert.equal(page.querySelectorAll(sel).length, 1, `${path} ${sel}`);
      }
      assert.match(page.title, /Us in Words/);
      assert.equal(page.querySelector('link[rel="canonical"]')!.getAttribute('href'), `https://www.nouvrix.com${path}`);
      assert.ok(page.querySelector('script[src="/src/main.tsx"]'));
      assert.ok(page.querySelector('meta[name="twitter:card"]'));
    }
  });
});
