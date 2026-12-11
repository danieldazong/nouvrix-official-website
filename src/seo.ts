import { canonicalUrl, getRouteMeta } from './routes';
import type { PageRoute } from './data/nouvrixData';
import { getArticle } from './content/insights/catalog';
import { articleJsonLd, serializeJsonLd } from './insights/seo';
import { getCategory } from './content/insights/categories';

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMeta(attr: 'name' | 'property', key: string): void {
  document.head.querySelector(`meta[${attr}="${key}"]`)?.remove();
}

const JSON_LD_SELECTOR = 'script[type="application/ld+json"][data-nouvrix-jsonld]';

/** Keeps the document title, description, canonical URL, robots hint and article data in step with the route. */
export function applyRouteHead(route: PageRoute): void {
  const meta = getRouteMeta(route);
  const url = canonicalUrl(route);
  const article = route.startsWith('insight:') ? getArticle(route.slice('insight:'.length)) : undefined;

  document.title = meta.title;
  upsertMeta('name', 'description', meta.description);
  upsertMeta('property', 'og:title', meta.title);
  upsertMeta('property', 'og:description', meta.description);
  upsertMeta('property', 'og:type', meta.ogType ?? 'website');

  // Article-only data is always cleared first, so nothing stale survives navigation to another page.
  removeMeta('property', 'article:published_time');
  removeMeta('property', 'article:modified_time');
  removeMeta('property', 'article:section');
  document.head.querySelectorAll(JSON_LD_SELECTOR).forEach((el) => el.remove());

  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (route === 'not-found' || meta.noindex) {
    canonical?.remove();
    removeMeta('property', 'og:url');
    upsertMeta('name', 'robots', 'noindex');
    return;
  }

  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', url);
  upsertMeta('property', 'og:url', url);
  removeMeta('name', 'robots');

  if (article && article.publishedAt) {
    upsertMeta('property', 'article:published_time', article.publishedAt);
    upsertMeta('property', 'article:modified_time', article.updatedAt ?? article.publishedAt);
    upsertMeta('property', 'article:section', getCategory(article.category).label);
    const data = articleJsonLd(article);
    if (data) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-nouvrix-jsonld', '');
      script.textContent = serializeJsonLd(data);
      document.head.appendChild(script);
    }
  }
}
