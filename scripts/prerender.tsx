/**
 * Build-time prerendering for the Insights section.
 *
 * Runs after `vite build`. For `/insights` and every article that exists in THIS build it writes a real
 * HTML file (`dist/insights/index.html`, `dist/insights/<slug>/index.html`) containing the rendered page
 * and its own <head> (title, description, canonical, Open Graph, Article JSON-LD). It also writes
 * `dist/sitemap.xml` from the route list plus published articles.
 *
 * Draft isolation: which articles exist is decided by scripts/insightsEnv.ts, the same rule Vite uses
 * for the client bundle. A Production build has no drafts, so none are rendered or listed.
 */
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { resolveIncludeDrafts } from './insightsEnv';
import { renderSitemap, type SitemapEntry } from './sitemap';

const argIndex = process.argv.indexOf('--dist');
const dist = path.resolve(argIndex > -1 ? process.argv[argIndex + 1] : 'dist');

const includeDrafts = resolveIncludeDrafts(process.env, 'build');
// Must be set before the content catalog is imported below.
process.env.INSIGHTS_INCLUDE_DRAFTS = includeDrafts ? '1' : '0';

const { ARTICLES, INSIGHTS_PLATFORM_ENABLED, publishedOnly } = await import('../src/content/insights/catalog');
const { allPublicPaths, insightPath, SITE_URL, pathToRoute } = await import('../src/routes');
const { applyRouteHead } = await import('../src/seo');
const { default: App } = await import('../src/App');
const { createElement } = await import('react');

const templatePath = path.join(dist, 'index.html');
if (!fs.existsSync(templatePath)) {
  throw new Error(`prerender: ${templatePath} not found. Run "vite build" first.`);
}
const template = fs.readFileSync(templatePath, 'utf8');

const ROOT_PATTERN = /<div id="root"([^>]*)><\/div>/;
if (!ROOT_PATTERN.test(template)) throw new Error('prerender: empty #root not found in index.html');

function renderPage(urlPath: string): string {
  const route = pathToRoute(urlPath);
  if (route === 'not-found') throw new Error(`prerender: ${urlPath} does not resolve to a route`);

  // Build the <head> with the very same function the browser uses, so raw HTML and client navigation agree.
  const dom = new JSDOM(template);
  (globalThis as { document?: Document }).document = dom.window.document;
  applyRouteHead(route);
  const head = dom.window.document.head.innerHTML;
  delete (globalThis as { document?: Document }).document;

  const body = renderToString(
    createElement(StaticRouter, { location: urlPath }, createElement(App)),
  );

  return template
    .replace(/<head>[\s\S]*<\/head>/, () => `<head>${head}</head>`)
    .replace(ROOT_PATTERN, (_m, attrs: string) => `<div id="root"${attrs} data-prerendered>${body}</div>`);
}

function writePage(urlPath: string): string {
  const file = path.join(dist, ...urlPath.split('/').filter(Boolean), 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, renderPage(urlPath));
  return file;
}

const written: string[] = [];
if (INSIGHTS_PLATFORM_ENABLED) {
  written.push(writePage('/insights'));
  for (const article of ARTICLES) written.push(writePage(insightPath(article.slug)));
}

// Sitemap: every existing public URL, plus published articles only. Drafts are never listed.
const entries: SitemapEntry[] = allPublicPaths().map((p) => ({ loc: p === '/' ? `${SITE_URL}/` : `${SITE_URL}${p}` }));
for (const a of publishedOnly(ARTICLES)) {
  entries.push({ loc: `${SITE_URL}${insightPath(a.slug)}`, lastmod: a.updatedAt ?? a.publishedAt });
}
fs.writeFileSync(path.join(dist, 'sitemap.xml'), renderSitemap(entries));

console.log(
  `prerender: ${written.length} Insights page(s) written (${includeDrafts ? 'drafts included' : 'published only'}); sitemap has ${entries.length} URLs.`,
);
