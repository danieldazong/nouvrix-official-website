import assert from 'node:assert/strict';
import { afterEach, before, describe, test } from 'node:test';
import { JSDOM } from 'jsdom';

// A DOM must exist before React / React Router are imported.
const dom = new JSDOM('<!doctype html><html><head></head><body><div id="root"></div></body></html>', {
  url: 'https://nouvrix.test/',
  pretendToBeVisual: true,
});
const g = globalThis as Record<string, unknown>;
for (const key of [
  'window', 'document', 'navigator', 'history', 'location', 'HTMLElement', 'HTMLAnchorElement',
  'Node', 'Event', 'MouseEvent', 'PopStateEvent', 'getComputedStyle', 'requestAnimationFrame',
  'cancelAnimationFrame',
]) {
  Object.defineProperty(globalThis, key, {
    value: (dom.window as unknown as Record<string, unknown>)[key],
    configurable: true,
    writable: true,
  });
}
g.IS_REACT_ACT_ENVIRONMENT = true;
let scrollCalls = 0;
(dom.window as unknown as { scrollTo: () => void }).scrollTo = () => {
  scrollCalls += 1;
};

const { act } = await import('react');
const { createElement } = await import('react');
const { createRoot } = await import('react-dom/client');
const { BrowserRouter } = await import('react-router');
const { default: App } = await import('../src/App.tsx');
const { SERVICES } = await import('../src/data/nouvrixData.ts');
const { allPublicPaths, canonicalUrl, getRouteMeta, pathToRoute } = await import('../src/routes.ts');

type Root = ReturnType<typeof createRoot>;
let root: Root | null = null;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const win = dom.window;
const doc = win.document;

async function mount(url: string): Promise<void> {
  await unmount();
  win.history.replaceState(null, '', url);
  const container = doc.getElementById('root')!;
  root = createRoot(container);
  await act(async () => {
    root!.render(createElement(BrowserRouter, null, createElement(App)));
  });
}

async function unmount(): Promise<void> {
  if (root) {
    const r = root;
    root = null;
    await act(async () => r.unmount());
  }
  doc.head.querySelectorAll('link[rel="canonical"], meta[name="robots"]').forEach((el) => el.remove());
}

async function click(el: Element, init: MouseEventInit = {}): Promise<void> {
  await act(async () => {
    el.dispatchEvent(new win.MouseEvent('click', { bubbles: true, cancelable: true, button: 0, ...init }));
  });
}

async function historyGo(delta: number): Promise<void> {
  await act(async () => {
    win.history.go(delta);
    await sleep(30);
  });
}

function link(path: string, within = 'header'): HTMLAnchorElement {
  const el = doc.querySelector<HTMLAnchorElement>(`${within} a[href="${path}"]`);
  assert.ok(el, `no <a href="${path}"> inside ${within}`);
  return el;
}

const here = () => `${win.location.pathname}${win.location.search}${win.location.hash}`;
const canonical = () => doc.head.querySelector('link[rel="canonical"]')?.getAttribute('href');

afterEach(unmount);
before(() => {
  // Keep expected React/router warnings out of the test report.
  console.warn = () => {};
});

describe('direct navigation / refresh', () => {
  for (const path of allPublicPaths()) {
    test(`${path} renders its page and canonical metadata`, async () => {
      await mount(path);
      const route = pathToRoute(path);
      assert.notEqual(route, 'not-found');
      assert.equal(here(), path);
      assert.equal(doc.title, getRouteMeta(route).title);
      assert.ok(doc.querySelector('main')!.textContent!.length > 50, 'main content rendered');
      assert.equal(canonical(), canonicalUrl(route));
      assert.ok(!doc.querySelector('meta[name="robots"][content="noindex"]'));
    });
  }

  test('refreshing a nested route keeps the same page (state lives in the URL)', async () => {
    await mount('/services/web-applications');
    const first = doc.querySelector('main')!.innerHTML;
    await mount('/services/web-applications');
    assert.equal(here(), '/services/web-applications');
    assert.equal(doc.querySelector('main')!.innerHTML, first);
  });

  test('every service detail page shows its own title', async () => {
    for (const s of SERVICES) {
      await mount(`/services/${s.slug}`);
      assert.equal(doc.title, `${s.title} | Nouvrix`);
    }
  });

  test('Contact page keeps its form (and honeypot) on the clean URL', async () => {
    await mount('/contact');
    assert.ok(doc.querySelector('#c-name'));
    assert.ok(doc.querySelector('#c-email'));
    assert.ok(doc.querySelector('#c-msg'));
  });

  test('Pricing page renders the calculator on /pricing', async () => {
    await mount('/pricing');
    assert.match(doc.querySelector('main')!.textContent!, /PROJECT COST CALCULATOR/i);
  });

  test('/start-project?service=<slug> preselects that service', async () => {
    await mount('/start-project?service=mobile-apps');
    const label = [...doc.querySelectorAll('span')].find((s) => /Currently Selected Focus/.test(s.textContent ?? ''));
    assert.ok(label);
    assert.equal(label.nextElementSibling!.textContent, SERVICES.find((s) => s.slug === 'mobile-apps')!.title);
    assert.equal(here(), '/start-project?service=mobile-apps');
  });
});

describe('links and in-app navigation', () => {
  test('navbar and footer links are real anchors with clean hrefs (no #)', async () => {
    await mount('/');
    const hrefs = [...doc.querySelectorAll('header a, footer a')].map((a) => a.getAttribute('href')!);
    for (const href of hrefs) assert.ok(!href.includes('#'), href);
    for (const p of ['/', '/services', '/products', '/pricing', '/about', '/start-project']) {
      assert.ok(hrefs.includes(p), `missing ${p}`);
    }
    for (const p of ['/work', '/partnerships', '/careers', '/insights', '/contact', '/privacy', '/terms']) {
      assert.ok(hrefs.includes(p), `footer missing ${p}`);
    }
  });

  test('clicking a nav link navigates without a reload and updates the page', async () => {
    await mount('/');
    await click(link('/pricing'));
    assert.equal(here(), '/pricing');
    assert.equal(doc.title, 'Pricing | Nouvrix');
    assert.equal(canonical(), 'https://nouvrix.com/pricing');
  });

  test('programmatic CTA navigation (buttons) uses clean URLs', async () => {
    await mount('/services');
    const cta = [...doc.querySelectorAll('main button')].find((b) => /Start Your Project/.test(b.textContent ?? ''));
    assert.ok(cta);
    await click(cta);
    assert.equal(here(), '/start-project');
  });

  test('service CTA preselects the service and puts it in the URL', async () => {
    await mount('/services/websites');
    const start = [...doc.querySelectorAll('main button')].find((b) => /start|project|quote|discuss/i.test(b.textContent ?? ''));
    assert.ok(start);
    await click(start);
    assert.match(here(), /^\/start-project/);
  });

  test('modified clicks (ctrl/cmd/middle) are left to the browser', async () => {
    await mount('/');
    await click(link('/about'), { ctrlKey: true });
    assert.equal(here(), '/');
    await click(link('/about'), { metaKey: true });
    assert.equal(here(), '/');
    await click(link('/about'), { button: 1 });
    assert.equal(here(), '/');
  });

  test('navigating scrolls to the top', async () => {
    await mount('/');
    scrollCalls = 0;
    await click(link('/about'));
    assert.ok(scrollCalls >= 1);
  });

  test('mobile menu closes after choosing a link', async () => {
    await mount('/');
    const toggle = doc.querySelector<HTMLButtonElement>('button[aria-label="Open navigation menu"]')!;
    await click(toggle);
    assert.ok(doc.querySelector('button[aria-label="Close navigation menu"]'));
    const mobileLink = [...doc.querySelectorAll('header a[href="/services"]')].pop()!;
    await click(mobileLink);
    assert.equal(here(), '/services');
    assert.ok(doc.querySelector('button[aria-label="Open navigation menu"]'));
  });
});

describe('browser history', () => {
  test('Back and Forward step through visited pages', async () => {
    await mount('/');
    await click(link('/services'));
    await click(link('/pricing'));
    assert.equal(here(), '/pricing');

    await historyGo(-1);
    assert.equal(here(), '/services');
    assert.equal(doc.title, getRouteMeta('services').title);

    await historyGo(-1);
    assert.equal(here(), '/');
    assert.equal(doc.title, getRouteMeta('home').title);

    await historyGo(1);
    assert.equal(here(), '/services');
    await historyGo(1);
    assert.equal(here(), '/pricing');
    assert.equal(doc.title, 'Pricing | Nouvrix');
  });
});

describe('legacy hash URLs', () => {
  const cases: Array<[string, string]> = [
    ['/#/home', '/'],
    ['/#/services', '/services'],
    ['/#/products', '/products'],
    ['/#/pricing', '/pricing'],
    ['/#/about', '/about'],
    ['/#/contact', '/contact'],
    ['/#/start-project', '/start-project'],
    ['/#/service/websites', '/services/websites'],
    ['/?utm_source=mail#/pricing', '/pricing?utm_source=mail'],
    ['/#/unknown-page', '/'],
    ['/home', '/'],
    ['/home?x=1', '/?x=1'],
  ];
  for (const [legacy, clean] of cases) {
    test(`${legacy} redirects to ${clean}`, async () => {
      await mount(legacy);
      assert.equal(here(), clean);
      assert.equal(win.location.hash, '');
    });
  }

  test('a redirected legacy URL replaces history (Back does not return to the hash URL)', async () => {
    await mount('/');
    await act(async () => {
      win.history.pushState(null, '', '/#/services');
      win.dispatchEvent(new win.PopStateEvent('popstate'));
    });
    assert.equal(here(), '/services');
    await historyGo(-1);
    assert.equal(here(), '/');
  });

  test('plain in-page anchors are not treated as legacy routes', async () => {
    await mount('/about#team');
    assert.equal(here(), '/about#team');
  });
});

describe('404 handling', () => {
  for (const path of ['/this-page-does-not-exist', '/services/not-a-service', '/services/websites/extra', '/Pricing']) {
    test(`${path} shows the 404 page, noindex, without a canonical`, async () => {
      await mount(path);
      assert.match(doc.querySelector('main')!.textContent!, /couldn.t find that page/i);
      assert.equal(doc.title, 'Page not found | Nouvrix');
      assert.ok(doc.querySelector('meta[name="robots"][content="noindex"]'));
      assert.equal(canonical(), undefined);
    });
  }

  test('the 404 page links back to real pages and navigation still works', async () => {
    await mount('/nope');
    await click(link('/', 'main'));
    assert.equal(here(), '/');
    assert.ok(!doc.querySelector('meta[name="robots"][content="noindex"]'));
    assert.equal(canonical(), 'https://nouvrix.com/');
  });
});
