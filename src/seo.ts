import { canonicalUrl, getRouteMeta, routeOrigin } from './routes';
import type { PageRoute } from './data/nouvrixData';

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

/** Keeps the document title, description, canonical URL and robots hint in step with the route. */
export function applyRouteHead(route: PageRoute): void {
  const meta = getRouteMeta(route);
  const url = canonicalUrl(route);

  document.title = meta.title;
  upsertMeta('name', 'description', meta.description);
  upsertMeta('property', 'og:title', meta.title);
  upsertMeta('property', 'og:description', meta.description);
  if (meta.image) {
    upsertMeta('property', 'og:image', `${routeOrigin(route)}${meta.image.path}`);
    upsertMeta('property', 'og:image:alt', meta.image.alt);
  } else {
    removeMeta('property', 'og:image');
    removeMeta('property', 'og:image:alt');
  }

  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (route === 'not-found') {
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
}
