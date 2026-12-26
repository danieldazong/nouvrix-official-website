import assert from 'node:assert/strict';
import fs from 'node:fs';
import test, { describe } from 'node:test';
import { SERVICES } from '../src/data/nouvrixData.ts';
import {
  allPublicPaths,
  canonicalUrl,
  getRouteMeta,
  legacyHashToPath,
  pathToRoute,
  routeToPath,
  STATIC_PATHS,
} from '../src/routes.ts';

const vercel = JSON.parse(fs.readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')) as {
  rewrites: Array<{ source: string; destination: string }>;
  redirects: Array<{ source: string; destination: string; permanent?: boolean }>;
};

function rewriteMatches(pathname: string): boolean {
  return vercel.rewrites.some((r) => new RegExp(`^${r.source}$`).test(pathname));
}

describe('route table', () => {
  test('home is canonical at "/" and never "/home"', () => {
    assert.equal(routeToPath('home'), '/');
    assert.equal(pathToRoute('/'), 'home');
    assert.equal(pathToRoute('/home'), 'not-found');
  });

  test('no clean path contains a hash', () => {
    for (const p of allPublicPaths()) assert.ok(!p.includes('#'), p);
  });

  test('every static route round-trips', () => {
    for (const [route, path] of Object.entries(STATIC_PATHS)) {
      assert.equal(routeToPath(route as never), path);
      assert.equal(pathToRoute(path), route);
    }
  });

  test('every service has a detail path that round-trips', () => {
    for (const s of SERVICES) {
      assert.equal(routeToPath(`service:${s.slug}`), `/services/${s.slug}`);
      assert.equal(pathToRoute(`/services/${s.slug}`), `service:${s.slug}`);
    }
  });

  test('trailing slashes resolve; unknown paths and slugs are not-found', () => {
    assert.equal(pathToRoute('/pricing/'), 'pricing');
    assert.equal(pathToRoute('/nope'), 'not-found');
    assert.equal(pathToRoute('/services/not-a-service'), 'not-found');
    assert.equal(pathToRoute('/Services'), 'not-found');
    assert.equal(pathToRoute('/api/start-project'), 'not-found');
  });

  test('start-project carries a valid preselected service in the query only', () => {
    assert.equal(routeToPath('start-project', 'websites'), '/start-project?service=websites');
    assert.equal(routeToPath('start-project', 'bogus'), '/start-project');
    assert.equal(routeToPath('pricing', 'websites'), '/pricing');
  });

  test('canonical URLs use the production origin and clean paths', () => {
    assert.equal(canonicalUrl('home'), 'https://nouvrix.com/');
    assert.equal(canonicalUrl('pricing'), 'https://nouvrix.com/pricing');
    assert.equal(canonicalUrl('service:websites'), 'https://nouvrix.com/services/websites');
    assert.equal(canonicalUrl('start-project'), 'https://nouvrix.com/start-project');
    assert.equal(canonicalUrl('us-in-words'), 'https://www.nouvrix.com/us-in-words');
    assert.equal(canonicalUrl('us-in-words-privacy'), 'https://www.nouvrix.com/us-in-words/privacy');
    assert.equal(canonicalUrl('us-in-words-support'), 'https://www.nouvrix.com/us-in-words/support');
  });

  test('not-found is noindex; real pages are not', () => {
    assert.equal(getRouteMeta('not-found').noindex, true);
    assert.ok(!getRouteMeta('pricing').noindex);
  });
});

describe('legacy hash URLs', () => {
  const cases: Array<[string, string, string | null]> = [
    ['#/home', '', '/'],
    ['#/services', '', '/services'],
    ['#/products', '', '/products'],
    ['#/pricing', '', '/pricing'],
    ['#/about', '', '/about'],
    ['#/start-project', '', '/start-project'],
    ['#/contact', '', '/contact'],
    ['#/privacy', '', '/privacy'],
    ['#/terms', '', '/terms'],
    ['#/service/websites', '', '/services/websites'],
    ['#/service/ai-applications', '', '/services/ai-applications'],
    ['#/pricing/', '', '/pricing'],
    ['#/pricing', '?utm_source=mail', '/pricing?utm_source=mail'],
    ['#/pricing?ref=x', '', '/pricing?ref=x'],
    ['#/pricing?a=1', '?b=2', '/pricing?b=2&a=1'],
    ['#/service/not-real', '', '/'],
    ['#/unknown', '', '/'],
    ['#/', '', '/'],
  ];
  for (const [hash, search, expected] of cases) {
    test(`${search}${hash} -> ${expected}`, () => {
      assert.equal(legacyHashToPath(hash, search), expected);
    });
  }

  test('ordinary in-page anchors and empty hashes are left alone', () => {
    assert.equal(legacyHashToPath('#faq'), null);
    assert.equal(legacyHashToPath('#'), null);
    assert.equal(legacyHashToPath(''), null);
  });
});

describe('vercel.json routing', () => {
  test('every public path is served by a rewrite to the SPA shell', () => {
    for (const p of allPublicPaths()) {
      if (p === '/') continue; // "/" is served by dist/index.html directly
      assert.ok(rewriteMatches(p), `no rewrite for ${p}`);
    }
    assert.ok(vercel.rewrites.every((r) => r.destination === '/index.html'));
  });

  test('rewrites never intercept API routes, assets, files or unknown paths', () => {
    for (const p of [
      '/api/start-project',
      '/api',
      '/api/anything/else',
      '/assets/index-abc123.js',
      '/assets/home/your_idea.jpg',
      '/src/assets/images/x.png',
      '/favicon.ico',
      '/robots.txt',
      '/sitemap.xml',
      '/index.html',
      '/404.html',
      '/nope',
      '/services/not-a-service',
      '/services/websites/extra',
      '/us-in-words/nope',
      '/us-in-words/privacy/extra',
      '/images/products/us-in-words/icon.png',
      '/pricing.js',
    ]) {
      assert.ok(!rewriteMatches(p), `rewrite wrongly matches ${p}`);
    }
  });

  test('there is no catch-all rewrite', () => {
    for (const r of vercel.rewrites) {
      assert.ok(!/\.\*/.test(r.source), `catch-all source: ${r.source}`);
    }
  });

  test('/home permanently redirects to /', () => {
    const redirect = vercel.redirects.find((r) => r.source === '/home');
    assert.ok(redirect);
    assert.equal(redirect.destination, '/');
    assert.equal(redirect.permanent, true);
  });

  test('every service slug is covered by the service rewrite', () => {
    for (const s of SERVICES) assert.ok(rewriteMatches(`/services/${s.slug}`), s.slug);
  });
});

describe('robots.txt and sitemap.xml', () => {
  const sitemap = fs.readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
  const robots = fs.readFileSync(new URL('../public/robots.txt', import.meta.url), 'utf8');

  test('sitemap lists exactly the public clean URLs', () => {
    const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]).sort();
    const expected = allPublicPaths()
      .map((p) => canonicalUrl(pathToRoute(p)))
      .sort();
    assert.deepEqual(locs, expected);
    assert.ok(!sitemap.includes('#'));
  });

  test('robots.txt allows the site, blocks /api/ and links the sitemap', () => {
    assert.match(robots, /Disallow: \/api\//);
    assert.match(robots, /Sitemap: https:\/\/nouvrix\.com\/sitemap\.xml/);
  });
});
