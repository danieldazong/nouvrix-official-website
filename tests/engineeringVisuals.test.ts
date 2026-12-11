import assert from 'node:assert/strict';
import { afterEach, describe, test } from 'node:test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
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

let root: ReturnType<typeof createRoot> | null = null;
async function mount(url: string): Promise<void> {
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

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const css = readFileSync(join(ROOT, 'src/index.css'), 'utf8');
const experimentCss = css.slice(css.indexOf('Design experiment: engineering backdrops'));
const section = (heading: string) =>
  [...doc.querySelectorAll('section')].find((s) => s.querySelector('h2')?.textContent?.replace(/\s+/g, ' ').includes(heading))!;

// ---- WCAG contrast, computed from the real theme tokens ----
const token = (name: string) => new RegExp(`--color-${name}:\\s*(#[0-9A-Fa-f]{6})`).exec(css)![1];
type RGB = [number, number, number];
const rgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
const blend = (base: RGB, over: RGB, alpha: number): RGB => base.map((c, i) => c * (1 - alpha) + over[i] * alpha) as RGB;
const lum = ([r, g, b]: RGB) => {
  const f = (v: number) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a: RGB, b: RGB) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };

describe('engineering visuals experiment', () => {
  test('is limited to three homepage sections and the hero stays plain white', async () => {
    const src = (dir: string): string[] =>
      readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? src(join(dir, e.name)) : [join(dir, e.name)]));
    const users = src('src').filter((f) => /[.]tsx$/.test(f) && readFileSync(join(ROOT, f), 'utf8').includes('<EngineeringBackdrop'));
    // The Insights section (explicitly approved new scope) reuses the backdrop for its CSS covers.
    assert.deepEqual(users.map((f) => f.replace(/\\/g, '/')).sort(), [
      'src/components/insights/ArticleCover.tsx',
      'src/components/insights/FeaturedArticle.tsx',
      'src/pages/HomePage.tsx',
    ]);
    assert.equal(readFileSync(join(ROOT, 'src/pages/HomePage.tsx'), 'utf8').split('<EngineeringBackdrop').length - 1, 3);
    await mount('/');
    assert.equal(doc.querySelectorAll('[data-eng-backdrop]').length, 3);
    const hero = doc.querySelector('h1')!.closest('section')!;
    assert.ok(hero.className.includes('bg-surface'));
    assert.equal(hero.querySelector('[data-eng-backdrop]'), null);
    for (const path of ['/services', '/about', '/pricing', '/start-project', '/contact']) {
      await act(async () => root!.unmount());
      root = null;
      await mount(path);
      assert.equal(doc.querySelectorAll('[data-eng-backdrop]').length, 0, path);
    }
  });

  test('each backdrop is decorative, behind content and the sections clip it', async () => {
    await mount('/');
    for (const el of doc.querySelectorAll('[data-eng-backdrop]')) {
      assert.equal(el.getAttribute('aria-hidden'), 'true');
      assert.equal(el.textContent, '');
      assert.ok(el.parentElement!.classList.contains('isolate'));
      assert.ok(el.parentElement!.classList.contains('overflow-hidden'));
      assert.equal(el.parentElement!.firstElementChild, el);
    }
    assert.match(experimentCss, /[.]eng-backdrop [{][^}]*pointer-events: none/);
    assert.match(experimentCss, /[.]eng-backdrop [{][^}]*z-index: -10/);
  });

  test('uses no animation or transition, so reduced-motion needs no special case', () => {
    assert.doesNotMatch(experimentCss, /animation|transition|@keyframes|will-change/);
  });

  test('copy and structure of the three sections are unchanged', async () => {
    await mount('/');
    const gap = section('The Gap');
    assert.ok(gap.className.includes('bg-near-black'));
    for (const text of [
      'THE PROBLEM WE SOLVE',
      'There is a gap between how your business actually operates and what generic off-the-shelf tools allow.',
      'Off-the-shelf patchwork',
      "Forcing your team's real workflow into rigid SaaS subscriptions that don't talk to each other and charge per seat.",
      'Purpose-built software',
      'Clean interfaces, clear scope, milestone visibility, and full ownership of your codebase and product roadmap.',
    ]) assert.ok(gap.textContent!.includes(text), text);
    const why = section('Why Build With Us');
    assert.ok(why.textContent!.includes('Product judgment, clear scope, and milestone visibility, without the complexity of building an in-house team.'));
    assert.ok(why.textContent!.includes('DELIVERY METHOD'));
    assert.equal(why.querySelectorAll('.eng-corners').length, 1);
    const proof = section('Proof Through Real Products');
    assert.equal(proof.querySelectorAll('article').length, 4);
    assert.equal([...proof.querySelectorAll('img')].every((i) => i.getAttribute('src')!.startsWith('/images/home/')), true);
    assert.equal(proof.querySelectorAll('button').length, 1);
  });

  test('text stays above WCAG AA against the lightest and darkest spots behind it', () => {
    const mint = rgb(token('mint-accent'));
    const white = rgb('#FFFFFF');
    // Dark sections: base colour plus the strongest grid line and glow overlapping.
    for (const baseHex of [token('near-black'), token('dark-section')]) {
      const lit = blend(blend(rgb(baseHex), mint, 0.065), mint, 0.1);
      assert.ok(ratio(white, lit) >= 7, 'white text on ' + baseHex);
      assert.ok(ratio(rgb(token('dark-section-muted')), lit) >= 4.5, 'muted text on ' + baseHex);
      assert.ok(ratio(mint, lit) >= 4.5, 'mint text on ' + baseHex);
    }
    // Light section: base white with the strongest dark grid line and mint glow overlapping.
    const litLight = blend(blend(white, rgb(token('near-black')), 0.045), mint, 0.16);
    assert.ok(ratio(rgb(token('on-surface')), litLight) >= 7, 'body headings');
    assert.ok(ratio(rgb(token('on-surface-variant')), litLight) >= 4.5, 'secondary text');
    // The green word is a 36–50px bold headline: WCAG 'large text' needs 3:1 (it is 4.49:1 on plain white already).
    assert.ok(ratio(rgb(token('success')), litLight) >= 3, 'green headline word');
  });
});
