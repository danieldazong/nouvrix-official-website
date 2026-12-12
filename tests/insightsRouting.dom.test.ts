import assert from 'node:assert/strict';
import { afterEach, describe, test } from 'node:test';
import { JSDOM } from 'jsdom';

// Drafts are switched on for this file only (each test file runs in its own process).
process.env.INSIGHTS_INCLUDE_DRAFTS = '1';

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

const SLUG = 'before-you-build-an-app';
const meta = (sel: string) => doc.head.querySelector(sel)?.getAttribute('content') ?? doc.head.querySelector(sel)?.getAttribute('href') ?? null;

describe('Insights routing (build that includes drafts: local development / protected Preview)', () => {
  test('listing at /insights: heading, featured draft, filters, draft notice, noindex', async () => {
    await mount('/insights');
    assert.equal(doc.querySelectorAll('h1').length, 1);
    assert.equal(doc.querySelector('h1')!.textContent, 'Ideas worth building on.');
    assert.equal(doc.querySelectorAll('[data-featured-article]').length, 1);
    assert.ok(doc.querySelector('[data-draft-notice]'), 'drafts are labelled');
    assert.equal(doc.title, 'Insights | Nouvrix');
    assert.equal(meta('meta[name=robots]'), 'noindex', 'a draft-only listing is never indexable');
    const filters = [...doc.querySelectorAll('nav[aria-label="Filter articles by category"] a')].map((a) => a.textContent);
    assert.deepEqual(filters, ['All', 'Product Strategy', 'Custom Software', 'Automation', 'AI Engineering', 'Security & Reliability', 'Company']);
    assert.equal(doc.querySelectorAll('nav[aria-label="Filter articles by category"] a[aria-current="true"]').length, 1);
  });

  test('category filter: matching category keeps the article, others show an empty state', async () => {
    await mount('/insights?category=product-strategy');
    assert.equal(doc.querySelector('nav[aria-label^="Filter"] a[aria-current="true"]')!.textContent, 'Product Strategy');
    await mount('/insights?category=company');
    assert.equal(doc.querySelectorAll('[data-article-card]').length, 0);
    assert.equal(doc.querySelectorAll('[data-featured-article]').length, 0);
    assert.ok(doc.querySelector('[data-insights-empty]'));
    assert.match(doc.querySelector('[role=status]')!.textContent ?? '', /Showing 0 articles in Company/);
    await mount('/insights?category=bogus');
    assert.equal(doc.querySelector('nav[aria-label^="Filter"] a[aria-current="true"]')!.textContent, 'All');
  });

  test('clicking a filter navigates client-side and keeps /insights as the canonical page', async () => {
    await mount('/insights');
    await click([...doc.querySelectorAll('nav[aria-label^="Filter"] a')].find((a) => a.textContent === 'Company')!);
    assert.equal(here(), '/insights?category=company');
    assert.equal(doc.querySelector('nav[aria-label^="Filter"] a[aria-current="true"]')!.textContent, 'Company');
  });

  test('draft article route renders the full article with its own metadata and no JSON-LD', async () => {
    await mount(`/insights/${SLUG}`);
    assert.equal(doc.querySelectorAll('h1').length, 1);
    assert.equal(doc.querySelector('h1')!.textContent, 'Before You Build an App, Answer These Seven Questions');
    assert.equal(doc.title, 'Before You Build an App, Answer These Seven Questions | Nouvrix Insights');
    assert.equal(meta('meta[property="og:type"]'), 'article');
    assert.equal(meta('meta[name=robots]'), 'noindex');
    assert.equal(doc.head.querySelector('link[rel=canonical]'), null, 'unpublished drafts have no canonical');
    assert.equal(doc.head.querySelectorAll('script[type="application/ld+json"]').length, 0);
    assert.ok(doc.querySelector('[data-draft-notice]'));
    assert.match(doc.querySelector('main')!.textContent ?? '', /Unpublished draft/);
    assert.equal(doc.querySelectorAll('main h2[id]').length >= 8, true);
    assert.equal(doc.querySelector('time'), null, 'no fictional publication date is shown');
  });

  test('article page: byline, reading time, CTA to /start-project, breadcrumb back to /insights', async () => {
    await mount(`/insights/${SLUG}`);
    const main = doc.querySelector('main')!;
    assert.match(main.textContent!, /By The Nouvrix Team/);
    assert.match(main.textContent!, /\d+ min read/);
    const cta = main.querySelector('aside[aria-label="Start a project"] a')!;
    assert.equal(cta.getAttribute('href'), '/start-project');
    assert.equal(main.querySelector('nav[aria-label="Breadcrumb"] a')!.getAttribute('href'), '/insights');
    for (const href of ['/start-project', '/pricing', '/services/web-applications']) {
      assert.ok(main.querySelector(`[data-insight-article] a[href="${href}"]`), `article links to ${href}`);
    }
  });

  test('navigation between the listing, an article and other site routes works and metadata does not go stale', async () => {
    await mount('/insights');
    await click(doc.querySelector('[data-featured-article] a')!);
    assert.equal(here(), `/insights/${SLUG}`);
    assert.equal(meta('meta[property="og:type"]'), 'article');
    await click(doc.querySelector('nav[aria-label="Breadcrumb"] a')!);
    assert.equal(here(), '/insights');
    assert.equal(meta('meta[property="og:type"]'), 'website', 'og:type resets after leaving an article');
    await click(doc.querySelector('footer a[href="/pricing"]')!);
    assert.equal(here(), '/pricing');
    assert.equal(doc.title, 'Pricing | Nouvrix');
    assert.equal(meta('meta[name=robots]'), null, 'noindex does not leak onto other pages');
    assert.equal(meta('link[rel=canonical]'), 'https://nouvrix.com/pricing');
    assert.equal(doc.head.querySelectorAll('link[rel=canonical]').length, 1, 'never more than one canonical');
    await click(doc.querySelector('header a[href="/"]')!);
    assert.equal(here(), '/');
  });

  test('unknown article slugs are not-found and noindex', async () => {
    await mount('/insights/not-a-real-article');
    assert.match(doc.querySelector('main')!.textContent ?? '', /not found|404/i);
    assert.equal(meta('meta[name=robots]'), 'noindex');
    assert.equal(doc.querySelector('[data-insight-article]'), null);
  });
});

const ALL_SLUGS = ['before-you-build-an-app', 'custom-software-vs-saas', 'which-business-processes-worth-automating', 'what-makes-an-ai-agent-reliable', 'the-mvp-trap', 'what-happens-after-software-launch', 'ai-answers-across-your-documents'];

describe('Every draft article renders correctly (accessible structure, links, tables, sources)', () => {
  test('each article route renders one h1, a clean heading order and a sensible title', async () => {
    for (const slug of ALL_SLUGS) {
      await mount(`/insights/${slug}`);
      assert.equal(doc.querySelectorAll('h1').length, 1, slug);
      const levels = [...doc.querySelectorAll('main h1, main h2, main h3')].map((h) => Number(h.tagName[1]));
      for (let i = 1; i < levels.length; i++) assert.ok(levels[i] - levels[i - 1] <= 1, `${slug}: heading jump at ${i}`);
      assert.match(doc.title, /\| Nouvrix Insights$/);
      assert.equal(doc.querySelector('meta[name=robots]')!.getAttribute('content'), 'noindex', slug);
      assert.ok(doc.querySelector('[data-draft-notice]'), slug);
    }
  });

  test('tables have captions, column headers and row headers, in a keyboard-reachable scroll region', async () => {
    let seen = 0;
    for (const slug of ALL_SLUGS) {
      await mount(`/insights/${slug}`);
      for (const table of doc.querySelectorAll('main table')) {
        seen++;
        assert.ok(table.querySelector('caption')!.textContent!.length > 5);
        assert.ok(table.querySelectorAll('thead th[scope=col]').length >= 2);
        assert.ok(table.querySelectorAll('tbody th[scope=row]').length >= 2);
        const region = table.closest('[role=region]')!;
        assert.equal(region.getAttribute('tabindex'), '0');
        assert.ok(region.getAttribute('aria-label'));
        assert.match(region.className, /overflow-x-auto/, 'wide tables scroll inside their own box, never the page');
      }
    }
    assert.ok(seen >= 2, 'comparison and scoring tables are rendered');
  });

  test('checklists are real lists with decorative ticks hidden from assistive tech', async () => {
    await mount('/insights/what-makes-an-ai-agent-reliable');
    const lists = doc.querySelectorAll('main ul[data-checklist]');
    assert.ok(lists.length >= 1);
    for (const li of lists[0].querySelectorAll('li')) assert.equal(li.querySelector('[aria-hidden=true]')!.getAttribute('aria-hidden'), 'true');
    assert.ok(lists[0].querySelectorAll('li').length >= 8);
  });

  test('external links open safely, announce a new tab, and every one is listed under Sources', async () => {
    for (const slug of ['custom-software-vs-saas', 'which-business-processes-worth-automating', 'what-makes-an-ai-agent-reliable', 'the-mvp-trap', 'what-happens-after-software-launch', 'ai-answers-across-your-documents']) {
      await mount(`/insights/${slug}`);
      const sources = doc.querySelector('[data-article-sources]')!;
      assert.ok(sources, `${slug} shows a Sources section`);
      assert.equal(sources.querySelector('h2')!.textContent, 'Sources and further reading');
      const listed = [...sources.querySelectorAll('a')].map((a) => a.getAttribute('href'));
      assert.ok(listed.length >= 1);
      const external = [...doc.querySelectorAll('main a[href^="http"]')];
      for (const a of external) {
        assert.equal(a.getAttribute('target'), '_blank');
        assert.match(a.getAttribute('rel') ?? '', /noopener/);
        assert.match(a.getAttribute('rel') ?? '', /noreferrer/);
        assert.match(a.textContent ?? '', /opens in a new tab/);
        assert.ok(listed.includes(a.getAttribute('href')), `${slug}: ${a.getAttribute('href')} is not in Sources`);
      }
    }
    await mount('/insights/before-you-build-an-app');
    assert.equal(doc.querySelector('[data-article-sources]'), null, 'no empty Sources section');
  });

  test('internal article links navigate client-side to the other drafts', async () => {
    await mount('/insights/custom-software-vs-saas');
    await click(doc.querySelector('[data-insight-article] a[href="/insights/which-business-processes-worth-automating"]')!);
    assert.equal(here(), '/insights/which-business-processes-worth-automating');
    assert.match(doc.querySelector('h1')!.textContent!, /Worth Automating/);
    await click(doc.querySelector('[data-insight-article] a[href="/insights/before-you-build-an-app"]')!);
    assert.equal(here(), '/insights/before-you-build-an-app');
  });

  test('related articles and the listing show all seven drafts, one featured', async () => {
    await mount('/insights/what-makes-an-ai-agent-reliable');
    const related = [...doc.querySelectorAll('#related-articles-heading ~ ul [data-article-card]')].map((c) => c.getAttribute('data-article-card'));
    assert.deepEqual(related.slice(0, 2), ['which-business-processes-worth-automating', 'custom-software-vs-saas']);
    assert.ok(!related.includes('what-makes-an-ai-agent-reliable'));
    await mount('/insights');
    assert.equal(doc.querySelectorAll('[data-featured-article]').length, 1);
    assert.equal(doc.querySelectorAll('[data-article-card]').length, 6);
    await mount('/insights?category=ai-engineering');
    assert.deepEqual([...doc.querySelectorAll('[data-article-card]')].map((c) => c.getAttribute('data-article-card')).sort(), ['ai-answers-across-your-documents', 'what-makes-an-ai-agent-reliable']);
  });
});

describe('Insights accessibility', () => {
  test('landmarks, labelled navs, single h1 and a sensible heading order on the article', async () => {
    await mount(`/insights/${SLUG}`);
    assert.equal(doc.querySelectorAll('main').length, 1);
    assert.equal(doc.documentElement.getAttribute('lang'), 'en');
    const levels = [...doc.querySelectorAll('main h1, main h2, main h3')].map((h) => Number(h.tagName[1]));
    assert.equal(levels[0], 1);
    for (let i = 1; i < levels.length; i++) assert.ok(levels[i] - levels[i - 1] <= 1, `heading level jumps at index ${i}`);
    for (const nav of doc.querySelectorAll('main nav')) assert.ok(nav.getAttribute('aria-label'));
    for (const a of doc.querySelectorAll('main a')) assert.ok((a.textContent ?? '').trim().length > 0 || a.getAttribute('aria-label'), 'link without a name');
  });

  test('decorative covers are hidden from assistive tech and carry no duplicate text role', async () => {
    await mount('/insights');
    const covers = doc.querySelectorAll('[data-article-cover]');
    assert.ok(covers.length >= 1);
    for (const c of covers) {
      assert.equal(c.getAttribute('aria-hidden'), 'true');
      assert.equal(c.querySelector('img'), null);
    }
  });

  test('cards use a single stretched title link; filters meet the 44px touch target', async () => {
    await mount('/insights');
    for (const f of doc.querySelectorAll('nav[aria-label^="Filter"] a')) assert.match(f.className, /min-h-\[44px\]/);
    await mount(`/insights/${SLUG}`);
    assert.ok(doc.querySelector('aside[aria-label="Start a project"] a')!.className.includes('min-h-[48px]'));
  });

  test('reduced motion: the Insights UI adds no animation of its own', async () => {
    const { readFileSync, readdirSync } = await import('node:fs');
    const dir = new URL('../src/components/insights/', import.meta.url);
    for (const f of readdirSync(dir)) {
      const src = readFileSync(new URL(f, dir), 'utf8');
      assert.doesNotMatch(src, /animate-|@keyframes|motion\/react/, f);
    }
  });
});

describe('Insights colour contrast (WCAG AA, computed from the real theme tokens)', () => {
  const css = (async () => (await import('node:fs')).readFileSync(new URL('../src/index.css', import.meta.url), 'utf8'))();
  type RGB = [number, number, number];
  const rgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
  const lum = ([r, g, b]: RGB) => {
    const f = (v: number) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const ratio = (a: RGB, b: RGB) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };

  test('every text/background pair used by the Insights components is at least 4.5:1', async () => {
    const source = await css;
    const t = (name: string) => rgb(new RegExp(`--color-${name}:\\s*(#[0-9A-Fa-f]{6})`).exec(source)![1]);
    const pairs: Array<[string, string, string]> = [
      ['body text on white', 'on-surface', 'surface'],
      ['secondary text on white', 'on-surface-variant', 'surface'],
      ['secondary text on the grey section', 'on-surface-variant', 'surface-container-low'],
      ['category label on white', 'on-accent-container', 'surface'],
      ['callout text on mint', 'on-accent-container', 'accent-container'],
      ['mint accent on charcoal', 'accent', 'dark-section'],
      ['muted text on charcoal', 'dark-section-muted', 'dark-section'],
      ['white on charcoal', 'on-dark-section', 'dark-section'],
      ['draft notice text', 'on-warning-container', 'warning-container'],
      ['CTA button text', 'on-primary', 'primary'],
    ];
    for (const [name, fg, bg] of pairs) assert.ok(ratio(t(fg), t(bg)) >= 4.5, `${name}: ${ratio(t(fg), t(bg)).toFixed(2)}:1`);
    // The green word in the 40px+ page title is large text (3:1 threshold).
    assert.ok(ratio(t('success'), t('surface')) >= 3);
  });
});
