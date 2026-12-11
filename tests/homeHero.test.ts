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

  test('headline scales to ~70–72px on large desktop; mobile scales fluidly from 22px to 34px', async () => {
    await mount();
    const cls = h1().className;
    const fluid = /text-\[length:clamp\((\d+)px,calc\([^)]*\)\/[\d.]+\),(\d+)px\)\]/.exec(cls);
    assert.ok(fluid, 'mobile headline uses a fluid clamp()');
    assert.ok(Number(fluid![1]) >= 22 && Number(fluid![1]) <= 26, `mobile minimum ${fluid![1]}`);
    assert.ok(Number(fluid![2]) >= 32 && Number(fluid![2]) <= 38, `mobile maximum ${fluid![2]}`);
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
    assert.equal(group.nextElementSibling, null, 'nothing follows the CTA inside the hero');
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
    assert.match(h1().nextElementSibling!.nextElementSibling!.className, /mt-8 md:mt-14/);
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
    assert.match(section.className, /pt-8 md:pt-20 lg:pt-24/);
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

describe('mobile refinement keeps desktop untouched', () => {
  const classes = (el: Element) => (el.getAttribute('class') ?? '').split(/\s+/);
  const has = (el: Element, tokens: string[]) => {
    const present = classes(el);
    for (const t of tokens) assert.ok(present.includes(t), 'missing class ' + t);
  };

  test('approved desktop hero classes are exactly preserved', async () => {
    await mount();
    has(h1(), ['sm:text-[44px]', 'md:text-[54px]', 'lg:text-[62px]', 'xl:text-[72px]', 'sm:leading-[1.06]', 'sm:tracking-[-0.035em]', 'font-extrabold', 'text-balance']);
    for (const l of h1().querySelectorAll('span.block')) has(l, ['md:whitespace-nowrap']);
    const section = h1().closest('section')!;
    has(section, ['md:pt-20', 'lg:pt-24', 'pb-4', 'md:pb-8']);
    has(h1().nextElementSibling!, ['md:mt-12', 'md:text-[20px]']);
    has(h1().nextElementSibling!.nextElementSibling!, ['md:mt-14']);
    has(heroCta(), ['sm:px-14', 'sm:py-5', 'sm:text-[21px]', 'rounded-full', 'bg-primary']);
  });

  test('the technology marquee is removed and the hero flows straight into the next section', async () => {
    await mount();
    const body = doc.body.textContent ?? '';
    assert.doesNotMatch(body, /TECHNOLOGIES WE BUILD WITH/i);
    assert.equal(doc.querySelector('.animate-marquee-rtl, .marquee-mask'), null);
    const hero = h1().closest('section')!;
    assert.equal(hero.querySelector('.border-t'), null, 'no leftover divider in the hero');
    for (const name of ['Python', 'TypeScript', 'PostgreSQL', 'n8n']) {
      assert.equal(hero.textContent?.includes(name), false, name + ' strip item gone from hero');
    }
    const next = hero.nextElementSibling!;
    assert.equal(next.tagName, 'SECTION');
    assert.match(next.textContent ?? '', /From Idea to Product Launch/);
  });

  test('marquee CSS and keyframes are no longer shipped', () => {
    const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
    assert.doesNotMatch(css, /marquee/);
    assert.match(css, /hero-reveal/);
    assert.match(css, /cta-breathe/);
    const page = readFileSync(new URL('../src/pages/HomePage.tsx', import.meta.url), 'utf8');
    assert.doesNotMatch(page, /marquee|TECHNOLOGIES WE BUILD WITH/i);
  });

  test('technology references elsewhere (About tech stack) are untouched', () => {
    const about = readFileSync(new URL('../src/pages/AboutPage.tsx', import.meta.url), 'utf8');
    assert.match(about, /TypeScript|React|PostgreSQL|Python/);
  });

  test('phone headline breaks into four lines without changing wording or highlights', async () => {
    await mount();
    const third = Array.from(h1().querySelectorAll('span.block'))[2];
    const br = third.querySelector('br')!;
    assert.ok(br, 'a line break splits the last line on phones');
    has(br, ['sm:hidden']);
    assert.equal(third.textContent, 'We Can Build Yours, Too.', 'text is unchanged (the break adds no characters)');
    const before = Array.from(third.childNodes).slice(0, Array.from(third.childNodes).indexOf(br)).map((n) => n.textContent).join('');
    assert.equal(before, 'We Can Build ');
    assert.equal(br.nextElementSibling!.textContent, 'Yours');
    assert.match(br.nextElementSibling!.className, /text-success/);
    assert.deepEqual(
      [...h1().querySelectorAll('span.text-success')].map((e) => e.textContent),
      ['Build', 'Software', 'Yours']
    );
  });

  test('phone headline is slightly looser; desktop line height and tracking are untouched', async () => {
    await mount();
    has(h1(), ['leading-[1.16]', 'tracking-[-0.02em]', 'sm:leading-[1.06]', 'sm:tracking-[-0.035em]']);
    for (const old of ['leading-[1.1]', 'tracking-[-0.03em]']) {
      assert.ok(!classes(h1()).includes(old), old + ' was replaced');
    }
  });

  test('the hero CTA stays compact but at least 44px tall on phones', async () => {
    await mount();
    has(heroCta(), ['px-8', 'py-3.5', 'text-[17px]']);
    assert.equal(heroCta().getAttribute('href'), '/start-project');
  });

  test('navbar keeps its desktop sizing and tightens only on small screens', async () => {
    await mount();
    const bar = doc.querySelector('header')!.firstElementChild!;
    has(bar, ['min-[820px]:px-7', 'h-16', 'md:h-[68px]', 'md:gap-3', 'lg:gap-8', 'px-3', 'min-[360px]:px-4', 'min-[400px]:px-5']);
    has(doc.querySelector('header')!, ['px-3', 'min-[360px]:px-4', 'lg:px-8']);
    const cta = [...doc.querySelectorAll('header a')].find((a) => /Start a Project/.test(a.textContent ?? ''))!;
    has(cta, ['min-[820px]:px-6', 'md:py-2.5', 'md:text-[15px]', 'py-3']);
    assert.equal(cta.getAttribute('href'), '/start-project');
  });

  test('mobile menu remains an accessible, working disclosure', async () => {
    await mount();
    const toggle = () => doc.querySelector<HTMLButtonElement>('header button[aria-expanded]')!;
    assert.equal(toggle().getAttribute('aria-label'), 'Open navigation menu');
    assert.equal(toggle().getAttribute('aria-expanded'), 'false');
    await act(async () => {
      toggle().dispatchEvent(new win.MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }));
    });
    assert.equal(toggle().getAttribute('aria-label'), 'Close navigation menu');
    assert.equal(toggle().getAttribute('aria-expanded'), 'true');
    const links = [...doc.querySelectorAll('header .md\\:hidden a')].map((a) => a.textContent);
    assert.deepEqual(links, ['Home', 'Services', 'Our Products', 'Pricing', 'About']);
    assert.ok(doc.querySelector('header img[alt="Nouvrix logo"]'));
  });
});
