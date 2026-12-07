import assert from 'node:assert/strict';
import { afterEach, describe, test } from 'node:test';
import { readFileSync } from 'node:fs';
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

const h1 = () => doc.querySelector('main h1')!;
const heroCta = () =>
  [...doc.querySelectorAll('main a, main button')].find((e) => /Start Your Project/.test(e.textContent ?? ''))!;

/** Largest pixel size declared in a Tailwind class string such as `text-[34px] lg:text-[62px]`. */
const maxDeclaredPx = (cls: string) =>
  Math.max(...[...cls.matchAll(/text-\[(\d+)px\]/g)].map((m) => Number(m[1])));
const minDeclaredPx = (cls: string) =>
  Math.min(...[...cls.matchAll(/text-\[(\d+)px\]/g)].map((m) => Number(m[1])));

describe('homepage hero', () => {
  test('headline wording and green highlights are unchanged', async () => {
    await mount();
    assert.equal(h1().textContent, 'We Build & Grow Our Own Software. We Can Build Yours, Too.');
    assert.deepEqual(
      [...h1().querySelectorAll('span.text-success')].map((s) => s.textContent),
      ['Build', 'Software', 'Yours']
    );
    assert.match(h1().className, /font-display/);
    assert.match(h1().className, /text-balance/);
  });

  test('headline scales to ~70–72px on large desktop, mobile 32–38px', async () => {
    await mount();
    const cls = h1().className;
    assert.ok(minDeclaredPx(cls) >= 32 && minDeclaredPx(cls) <= 38, `mobile size ${minDeclaredPx(cls)}`);
    assert.ok(maxDeclaredPx(cls) >= 70 && maxDeclaredPx(cls) <= 72, `desktop size ${maxDeclaredPx(cls)}`);
    assert.doesNotMatch(cls, /text-[[](?:7[3-9]|[89][0-9]|1[0-9][0-9])px]/, 'oversized display type remains');
  });

  test('hero CTA is a real link to /start-project and sits right after the description', async () => {
    await mount();
    const cta = heroCta();
    assert.equal(cta.tagName, 'A');
    assert.equal(cta.getAttribute('href'), '/start-project');
    const description = h1().nextElementSibling!;
    assert.equal(description.tagName, 'P');
    const group = description.nextElementSibling!;
    assert.ok(group.contains(cta), 'CTA group must directly follow the description');
    assert.equal(group.lastElementChild, cta, 'CTA must be the last element of the hero group');
    assert.equal(group.children.length, 1, 'CTA is the only element in its group');
    assert.doesNotMatch(doc.body.textContent ?? '', /Start with a project assessment/);
    assert.equal(doc.querySelector('main section')!.textContent?.includes('CUSTOM SOFTWARE'), false, 'badge removed');
    assert.equal(group.nextElementSibling!.textContent?.includes('TECHNOLOGIES'), true, 'technologies follow the CTA');
  });

  test('headline is three deliberate line groups', async () => {
    await mount();
    const lines = Array.from(h1().querySelectorAll('span.block'));
    assert.deepEqual(
      lines.map((l) => l.textContent),
      ['We Build & Grow', 'Our Own Software.', 'We Can Build Yours, Too.']
    );
    for (const l of lines) assert.match(l.className, /md:whitespace-nowrap/);
  });

  test('hero has generous vertical spacing', async () => {
    await mount();
    assert.equal(h1().previousElementSibling, null, 'headline is the first hero element');
    assert.match(h1().nextElementSibling!.className, /mt-7 md:mt-12/);
    assert.match(h1().nextElementSibling!.nextElementSibling!.className, /mt-10 md:mt-14/);
  });

  test('hero CTA keeps its prominent styling', async () => {
    await mount();
    const cls = heroCta().className;
    assert.match(cls, /bg-primary/);
    assert.match(cls, /rounded-full/);
    assert.match(cls, /font-extrabold/);
    assert.match(cls, /whitespace-nowrap/);
  });

  test('clicking the hero CTA navigates to /start-project', async () => {
    await mount();
    await act(async () => {
      heroCta().dispatchEvent(new win.MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }));
    });
    assert.equal(win.location.pathname, '/start-project');
    assert.equal(win.location.hash, '');
    assert.equal(doc.querySelector('main h1')!.textContent, 'Project Scoping Blueprint');
  });

  test('the navbar "Start a Project" CTA is preserved', async () => {
    await mount();
    const navCta = [...doc.querySelectorAll('header a')].find((a) => /Start a Project/.test(a.textContent ?? ''))!;
    assert.equal(navCta.getAttribute('href'), '/start-project');
  });

  test('vertical spacing around the hero was tightened', async () => {
    await mount();
    const section = h1().closest('section')!;
    assert.doesNotMatch(section.className, /md:pt-32|(^|\s)pt-20(\s|$)/);
    assert.match(section.className, /pt-14 md:pt-20 lg:pt-24/);
  });

  test('entrance is staggered: three headline lines, then paragraph, then CTA', async () => {
    await mount();
    const delay = (e: Element) => parseInt((e as HTMLElement).style.getPropertyValue('--hero-delay'), 10);
    const lines = Array.from(h1().querySelectorAll('span.block'));
    const para = h1().nextElementSibling!;
    const ctaGroup = para.nextElementSibling!;
    for (const e of [...lines, para, ctaGroup]) assert.match(e.className, /hero-reveal/);
    const delays = [...lines, para, ctaGroup].map(delay);
    assert.deepEqual(delays.slice(0, 3), [0, 150, 300]);
    assert.ok(delays[3] > delays[2] && delays[4] > delays[3], 'paragraph then CTA come last');
    assert.ok(delays[4] + 450 <= 1100, 'whole sequence stays about 1s or less');
  });

  test('CTA hover lifts the button and nudges the arrow; no continuous CTA animation', async () => {
    await mount();
    const cls = heroCta().className;
    assert.match(cls, /hover:-translate-y-/);
    assert.doesNotMatch(cls, /animate-cta-breathe/);
    assert.match(heroCta().querySelector('svg')!.getAttribute('class') ?? '', /group-hover:translate-x-/);
  });

  test('motion CSS is one-shot, fail-safe and respects reduced motion', () => {
    const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
    const rule = /[.]hero-reveal [{][^}]*[}]/.exec(css)![0];
    assert.match(rule, /backwards/);
    assert.doesNotMatch(rule, /infinite/);
    assert.match(css, /prefers-reduced-motion: reduce[)] [{][^.]*[.]hero-reveal [{][^a]*animation: none/);
  });

  test('supporting paragraph uses the updated copy', async () => {
    await mount();
    assert.equal(
      h1().nextElementSibling!.textContent,
      'From ambitious ideas to real business challenges, we design and build software that helps businesses launch, operate, and grow.'
    );
    assert.doesNotMatch(doc.body.textContent ?? '', /thoughtfully designed, fully functioning/);
  });
});
