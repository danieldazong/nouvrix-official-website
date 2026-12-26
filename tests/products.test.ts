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

import { existsSync } from 'node:fs';
const { PRODUCTS } = await import('../src/data/nouvrixData.ts');

const articles = () => Array.from(doc.querySelectorAll('main article'));
const SHOWCASE = {
  gracehush: '/images/products/gracehush/gracehush-showcase.png',
  'us-in-words': '/images/products/us-in-words/us-in-words-showcase.png',
  talebrim: '/images/products/talebrim/talebrim-showcase.png',
  'vault-rag': '/images/products/knowledge-core/knowledge-core-showcase.png',
  'social-manager-ai': '/images/products/social-manager-ai/social-manager-showcase.png',
} as const;

describe('product portfolio', () => {
  test('exactly five featured products; PulseFlow is gone', () => {
    assert.deepEqual(
      PRODUCTS.map((p) => p.name).sort(),
      ['GraceHush', 'Nouvrix Knowledge Core', 'Social Manager AI Agent', 'TaleBrim', 'Us in Words']
    );
    assert.equal(PRODUCTS.some((p) => /pulse ?flow/i.test(JSON.stringify(p))), false);
  });

  test('Social Manager AI Agent uses the approved description and makes no invented claims', () => {
    const p = PRODUCTS.find((x) => x.id === 'social-manager-ai')!;
    assert.equal(
      p.summary,
      'An AI-powered social media management assistant designed to help businesses plan content, prepare posts, organize publishing schedules, and streamline content approval workflows.'
    );
    for (const h of p.highlights) assert.match(h, /^Proposed:/);
    assert.match(p.architectureNotes, /^Proposed/);
    assert.match(p.imageAlt, /Illustrative concept/);
  });

  test('local image paths are only referenced when the file exists', () => {
    for (const p of PRODUCTS) {
      if (p.imageUrl.startsWith('/')) {
        assert.ok(existsSync(new URL('../public' + p.imageUrl, import.meta.url)), p.id + ' points at a missing file');
        assert.equal(p.imageUrl, SHOWCASE[p.id as keyof typeof SHOWCASE]);
      }
    }
  });

  test('/products renders five cards with the local 4:3 images', async () => {
    await mount('/products');
    const cards = articles();
    assert.equal(cards.length, 5);
    assert.deepEqual(
      cards.map((c) => c.querySelector('h2')!.textContent),
      ['GraceHush', 'Us in Words', 'TaleBrim', 'Nouvrix Knowledge Core', 'Social Manager AI Agent']
    );
    assert.equal(doc.body.textContent?.includes('PulseFlow'), false);
    for (const c of cards) {
      const media = c.querySelector('img, [role=img]')!;
      assert.ok(media.className.includes('4/3'), 'keeps the 4:3 presentation');
    }
    const srcs = cards.map((c) => c.querySelector('img')!.getAttribute('src'));
    assert.deepEqual(srcs, [SHOWCASE.gracehush, SHOWCASE['us-in-words'], SHOWCASE.talebrim, SHOWCASE['vault-rag'], SHOWCASE['social-manager-ai']]);
    assert.equal(doc.querySelector('main')!.innerHTML.includes('googleusercontent'), false);
  });

  test('no unverified statistics in the product records or on the page', async () => {
    for (const p of PRODUCTS) {
      assert.equal('metrics' in p, false, p.id + ' still has a metrics block');
      const text = [p.tagline, p.summary, p.statusLabel, p.architectureNotes, ...p.highlights].join(' ');
      assert.doesNotMatch(text, /[0-9]+ ?%|[0-9] ?[/] ?5|[0-9]+ ?ms|hrs|weeks|rating|retention|accuracy|crash-free|latency/i, p.id);
    }
    await mount('/products');
    const page = doc.querySelector('main')!.textContent ?? '';
    for (const claim of ['4.8', '99.8%', '11m 20s', '7 Weeks', '89%', '420ms', '96.4%', '340ms', 'Strict RLS', '99.94%']) {
      assert.equal(page.includes(claim), false, claim);
    }
    for (const c of articles()) assert.equal(c.querySelector('.border-y'), null, 'no stats strip');
  });
});
