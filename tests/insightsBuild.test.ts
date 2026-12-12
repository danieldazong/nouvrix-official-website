import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

/**
 * End-to-end: real `vite build` + `scripts/prerender.tsx` runs, then assertions on the raw files that
 * Vercel would serve. This is what proves draft isolation and the prerendered SEO, not just unit logic.
 */
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const VITE = path.join(ROOT, 'node_modules/vite/bin/vite.js');
const TSX = path.join(ROOT, 'node_modules/tsx/dist/cli.mjs');
const tmpDirs: string[] = [];
const tmp = (prefix: string) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), prefix)); tmpDirs.push(d); return d; };
after(() => { for (const d of tmpDirs) fs.rmSync(d, { recursive: true, force: true }); });

import { DRAFT_ARTICLES } from '../src/content/insights/drafts/index.ts';

const DRAFT_TITLE = 'Before You Build an App, Answer These Seven Questions';
// Phrases that exist only inside the draft article's content (UI labels such as "Draft preview" live in shared components and are not draft content).
const DRAFT_PHRASES = [
  DRAFT_TITLE, 'before-you-build-an-app', 'Turn your answers into a brief', 'who-is-it-for', 'Many app projects get harder', 'one-page brief',
  // Every draft article: its title, slug and the opening of its excerpt, plus sentences from deep in each body.
  ...DRAFT_ARTICLES.flatMap((a) => [a.title, a.slug, a.excerpt.slice(0, 40)]),
  'Buy what is ordinary and build what is distinctive', 'Automate processes that are frequent', 'What reliable really means', 'Seven properties of a reliable business agent',
  'Core path', 'Plan for the long run', 'A post-launch responsibilities checklist', 'Why a citation does not guarantee a correct answer', 'A readiness checklist',
];

function buildSite(cwd: string, outDir: string, env: Record<string, string>): void {
  const clean: NodeJS.ProcessEnv = { ...process.env };
  for (const k of Object.keys(clean)) if (k.startsWith('INSIGHTS_') || k === 'VERCEL_ENV') delete clean[k];
  const merged = { ...clean, ...env };
  const steps: Array<[string, string[]]> = [
    ['vite build', [VITE, 'build', '--outDir', outDir, '--emptyOutDir', '--logLevel', 'error']],
    ['prerender', [TSX, path.join(cwd, 'scripts/prerender.tsx'), '--dist', outDir]],
  ];
  for (const [label, args] of steps) {
    const r = spawnSync(process.execPath, args, { cwd, env: merged, encoding: 'utf8' });
    assert.equal(r.status, 0, `${label} failed:\n${r.stdout}\n${r.stderr}`);
  }
}

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
}
const textFiles = (dir: string) => walk(dir).filter((f) => /\.(html|js|css|xml|txt|json)$/.test(f));
const locs = (xml: string) => [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const publicLocs = locs(fs.readFileSync(path.join(ROOT, 'public/sitemap.xml'), 'utf8')).sort();

describe('Production build (drafts excluded)', () => {
  const out = tmp('nx-prod-');
  buildSite(ROOT, out, { VERCEL_ENV: 'production' });

  test('no draft article text, slug or module appears in any HTML, JavaScript, CSS or sitemap file', () => {
    for (const file of textFiles(out)) {
      const body = fs.readFileSync(file, 'utf8');
      for (const phrase of DRAFT_PHRASES) assert.ok(!body.includes(phrase), `${path.relative(out, file)} contains "${phrase}"`);
    }
  });

  test('no Insights pages are prerendered while nothing is published; /insights stays the existing SPA route', () => {
    assert.equal(fs.existsSync(path.join(out, 'insights')), false);
    const shell = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
    assert.ok(!shell.includes('data-prerendered'));
  });

  test('the generated sitemap lists exactly the existing public URLs, no more and no fewer', () => {
    assert.deepEqual(locs(fs.readFileSync(path.join(out, 'sitemap.xml'), 'utf8')).sort(), publicLocs);
  });

  test('the 404 shell and homepage are still produced', () => {
    assert.ok(fs.existsSync(path.join(out, '404.html')));
    assert.ok(fs.existsSync(path.join(out, 'index.html')));
  });
});

describe('Preview build (drafts included, protected by Vercel)', () => {
  const out = tmp('nx-prev-');
  buildSite(ROOT, out, { VERCEL_ENV: 'preview' });

  test('draft pages are prerendered, noindex, without canonical or JSON-LD', () => {
    const html = fs.readFileSync(path.join(out, 'insights/before-you-build-an-app/index.html'), 'utf8');
    const head = new JSDOM(html).window.document;
    assert.equal(head.title, `${DRAFT_TITLE} | Nouvrix Insights`);
    assert.equal(head.querySelector('meta[name=robots]')!.getAttribute('content'), 'noindex');
    assert.equal(head.querySelector('link[rel=canonical]'), null);
    assert.equal(head.querySelectorAll('script[type="application/ld+json"]').length, 0);
    assert.equal(head.querySelectorAll('h1').length, 1);
    assert.ok(head.getElementById('root')!.hasAttribute('data-prerendered'));
  });

  test('every draft article is prerendered in a Preview build, with noindex', () => {
    assert.ok(DRAFT_ARTICLES.length >= 7);
    for (const a of DRAFT_ARTICLES) {
      const html = fs.readFileSync(path.join(out, 'insights', a.slug, 'index.html'), 'utf8');
      const doc = new JSDOM(html).window.document;
      assert.equal(doc.querySelector('meta[name=robots]')!.getAttribute('content'), 'noindex', a.slug);
      assert.equal(doc.querySelectorAll('h1').length, 1, a.slug);
      assert.equal(doc.querySelector('link[rel=canonical]'), null, a.slug);
    }
  });

  test('control: the draft really is in the Preview JavaScript, so the Production check above is meaningful', () => {
    const js = walk(path.join(out, 'assets')).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(f, 'utf8')).join('\n');
    assert.ok(js.includes(DRAFT_TITLE));
  });

  test('drafts never enter the sitemap', () => {
    const xml = fs.readFileSync(path.join(out, 'sitemap.xml'), 'utf8');
    assert.ok(!xml.includes('before-you-build-an-app') && !xml.includes('/insights/'), 'only the existing /insights URL is listed');
    assert.deepEqual(locs(xml).sort(), publicLocs);
  });
});

describe('Published articles (fixture project, Production env): raw HTML, SEO and sitemap', () => {
  const proj = tmp('nx-fixture-');
  for (const item of ['src', 'scripts', 'index.html', 'vite.config.ts', 'tsconfig.json', 'package.json']) {
    fs.cpSync(path.join(ROOT, item), path.join(proj, item), { recursive: true });
  }
  fs.symlinkSync(path.join(ROOT, 'node_modules'), path.join(proj, 'node_modules'), 'junction');
  const published = path.join(proj, 'src/content/insights/published');
  const fixture = (slug: string, title: string, category: string, date: string, extra = '') => `import type { Article } from '../types';
export const article: Article = {
  slug: '${slug}', status: 'published', title: '${title}', description: 'Fixture description for ${slug}.',
  excerpt: 'Fixture excerpt for ${slug}.', category: '${category}', author: { name: 'The Nouvrix Team' },
  publishedAt: '${date}', ${extra} cover: { tone: 'light', glyph: 'layers' }, featured: ${slug === 'fixture-one'},
  body: [{ type: 'heading', level: 2, id: 'h', text: 'Fixture heading' }, { type: 'paragraph', text: ['Fixture body for ${slug} with a ', { text: 'link', route: 'pricing' }, '.'] }],
};
`;
  fs.writeFileSync(path.join(published, 'fixture-one.ts'), fixture('fixture-one', 'Fixture One &amp; "Quotes"', 'product-strategy', '2026-03-01', "updatedAt: '2026-03-09',"));
  fs.writeFileSync(path.join(published, 'fixture-two.ts'), fixture('fixture-two', 'Fixture Two', 'ai-engineering', '2026-02-01'));
  fs.writeFileSync(path.join(published, 'index.ts'), `import type { Article } from '../types';
import { article as one } from './fixture-one';
import { article as two } from './fixture-two';
export const PUBLISHED_ARTICLES: Article[] = [one, two];
`);
  const out = path.join(proj, 'out');
  buildSite(proj, out, { VERCEL_ENV: 'production' });
  const page = (p: string) => new JSDOM(fs.readFileSync(path.join(out, p, 'index.html'), 'utf8')).window.document;
  const rawHtml = (p: string) => fs.readFileSync(path.join(out, p, 'index.html'), 'utf8');

  test('each published article has its own prerendered file with title, description and one canonical', () => {
    const doc = page('insights/fixture-one');
    assert.equal(doc.title, 'Fixture One &amp; "Quotes" | Nouvrix Insights');
    assert.equal(doc.querySelector('meta[name=description]')!.getAttribute('content'), 'Fixture description for fixture-one.');
    assert.deepEqual([...doc.querySelectorAll('link[rel=canonical]')].map((l) => l.getAttribute('href')), ['https://nouvrix.com/insights/fixture-one']);
    assert.equal(doc.querySelectorAll('meta[name=description]').length, 1);
    assert.equal(doc.querySelectorAll('title').length, 1);
    assert.equal(doc.querySelector('meta[property="og:url"]')!.getAttribute('content'), 'https://nouvrix.com/insights/fixture-one');
    assert.equal(doc.querySelector('meta[property="og:type"]')!.getAttribute('content'), 'article');
    assert.equal(doc.querySelector('meta[property="article:published_time"]')!.getAttribute('content'), '2026-03-01');
    assert.equal(doc.querySelector('meta[property="article:section"]')!.getAttribute('content'), 'Product Strategy');
    assert.equal(doc.querySelector('meta[name=robots]'), null, 'published pages are indexable');
  });

  test('Article JSON-LD is in the raw HTML and matches the article', () => {
    const doc = page('insights/fixture-one');
    const scripts = doc.querySelectorAll('script[type="application/ld+json"]');
    assert.equal(scripts.length, 1);
    const ld = JSON.parse(scripts[0].textContent!);
    assert.equal(ld['@type'], 'Article');
    assert.equal(ld.headline, 'Fixture One &amp; "Quotes"');
    assert.equal(ld.datePublished, '2026-03-01');
    assert.equal(ld.dateModified, '2026-03-09');
    assert.equal(ld.mainEntityOfPage['@id'], 'https://nouvrix.com/insights/fixture-one');
    assert.equal(JSON.parse(page('insights/fixture-two').querySelector('script[type="application/ld+json"]')!.textContent!).dateModified, '2026-02-01');
  });

  test('the article body is real HTML before any JavaScript runs', () => {
    const raw = rawHtml('insights/fixture-two');
    assert.match(raw, /<h1[^>]*>Fixture Two<\/h1>/);
    assert.match(raw, /Fixture body for fixture-two with a /);
    assert.match(raw, /<a[^>]*href="\/pricing"[^>]*>link<\/a>/);
    assert.match(raw, /data-prerendered/);
    assert.equal((raw.match(/<h1/g) ?? []).length, 1);
  });

  test('the listing page is prerendered with both articles, newest first, and an indexable head', () => {
    const doc = page('insights');
    assert.equal(doc.title, 'Insights | Nouvrix');
    assert.equal(doc.querySelector('link[rel=canonical]')!.getAttribute('href'), 'https://nouvrix.com/insights');
    assert.equal(doc.querySelector('meta[name=robots]'), null);
    assert.equal(doc.querySelectorAll('h1').length, 1);
    assert.ok(doc.querySelector('[data-featured-article="fixture-one"]'));
    assert.ok(doc.querySelector('[data-article-card="fixture-two"]'));
    assert.equal(doc.querySelectorAll('[data-draft-notice]').length, 0);
  });

  test('no draft content anywhere in this Production-env build, even with published articles present', () => {
    for (const file of textFiles(out)) {
      const body = fs.readFileSync(file, 'utf8');
      for (const phrase of DRAFT_PHRASES) assert.ok(!body.includes(phrase), `${path.relative(out, file)} contains "${phrase}"`);
    }
  });

  test('the sitemap keeps every existing URL and adds only published articles, with lastmod', () => {
    const xml = fs.readFileSync(path.join(out, 'sitemap.xml'), 'utf8');
    const all = locs(xml);
    for (const u of publicLocs) assert.ok(all.includes(u), `missing existing URL ${u}`);
    assert.deepEqual(all.filter((u) => !publicLocs.includes(u)).sort(), ['https://nouvrix.com/insights/fixture-one', 'https://nouvrix.com/insights/fixture-two']);
    assert.match(xml, /fixture-one<\/loc><lastmod>2026-03-09<\/lastmod>/);
    assert.match(xml, /fixture-two<\/loc><lastmod>2026-02-01<\/lastmod>/);
    assert.equal(new Set(all).size, all.length, 'no duplicate URLs');
  });

  test('the 404 shell is unchanged and unknown slugs have no file (Vercel serves its 404)', () => {
    assert.ok(fs.existsSync(path.join(out, '404.html')));
    assert.equal(fs.existsSync(path.join(out, 'insights/not-a-slug')), false);
  });
});
