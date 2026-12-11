import { SERVICES, type PageRoute } from './data/nouvrixData';
import { ARTICLES, INSIGHTS_PLATFORM_ENABLED, getArticle, isInsightSlug } from './content/insights/catalog';
import { INSIGHTS_DESCRIPTION } from './insights/descriptions';

/** Canonical production origin, used for canonical URLs and the sitemap. */
export const SITE_URL = 'https://nouvrix.com';

type StaticRoute = Exclude<PageRoute, `service:${string}` | `insight:${string}` | 'not-found'>;

/** Clean public path for every static page. `/` is the canonical homepage. */
export const STATIC_PATHS: Record<StaticRoute, string> = {
  home: '/',
  services: '/services',
  products: '/products',
  pricing: '/pricing',
  about: '/about',
  'start-project': '/start-project',
  work: '/work',
  partnerships: '/partnerships',
  careers: '/careers',
  insights: '/insights',
  contact: '/contact',
  privacy: '/privacy',
  terms: '/terms',
};

export const SERVICE_PATH_PREFIX = '/services/';
export const INSIGHT_PATH_PREFIX = '/insights/';

export function insightPath(slug: string): string {
  return `${INSIGHT_PATH_PREFIX}${slug}`;
}

/** Paths of the articles that exist in this build (published, plus drafts on protected Previews). */
export function insightArticlePaths(): string[] {
  return ARTICLES.map((a) => insightPath(a.slug));
}

export function isServiceSlug(slug: string | null | undefined): slug is string {
  return !!slug && SERVICES.some((s) => s.slug === slug);
}

/** Every indexable public path, including one per service. */
export function allPublicPaths(): string[] {
  return [
    ...Object.values(STATIC_PATHS),
    ...SERVICES.map((s) => `${SERVICE_PATH_PREFIX}${s.slug}`),
  ];
}

/** Builds the URL for a route. `start-project` may carry a preselected service. */
export function routeToPath(route: PageRoute, preselectServiceSlug?: string): string {
  if (route.startsWith('service:')) {
    return `${SERVICE_PATH_PREFIX}${route.slice('service:'.length)}`;
  }
  if (route.startsWith('insight:')) {
    return insightPath(route.slice('insight:'.length));
  }
  if (route === 'not-found') return '/';
  const base = STATIC_PATHS[route as StaticRoute];
  if (route === 'start-project' && isServiceSlug(preselectServiceSlug)) {
    return `${base}?service=${encodeURIComponent(preselectServiceSlug)}`;
  }
  return base;
}

/** Resolves a pathname to a route, or `not-found` when it matches no page. */
export function pathToRoute(pathname: string): PageRoute {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  for (const [route, path] of Object.entries(STATIC_PATHS) as Array<[StaticRoute, string]>) {
    if (path === normalized) return route;
  }
  if (normalized.startsWith(SERVICE_PATH_PREFIX)) {
    const slug = normalized.slice(SERVICE_PATH_PREFIX.length);
    if (isServiceSlug(slug)) return `service:${slug}`;
  }
  if (normalized.startsWith(INSIGHT_PATH_PREFIX)) {
    const slug = normalized.slice(INSIGHT_PATH_PREFIX.length);
    if (isInsightSlug(slug)) return `insight:${slug}`;
  }
  return 'not-found';
}

/**
 * Maps a legacy hash URL (`/#/services`, `/#/service/websites`, `/#/pricing?x=1`)
 * to its clean equivalent. Returns null when the hash is not a legacy route URL
 * (for example an ordinary in-page anchor), so it is left untouched.
 *
 * Query parameters on the real URL and inside the hash are both preserved.
 */
export function legacyHashToPath(hash: string, search = ''): string | null {
  if (!hash.startsWith('#/')) return null;

  const [rawPath, rawHashQuery = ''] = hash.slice(1).split('?');
  const segments = rawPath.split('/').filter(Boolean);

  let pathname = '/';
  if (segments.length === 1 && segments[0] in STATIC_PATHS) {
    pathname = STATIC_PATHS[segments[0] as StaticRoute];
  } else if (segments.length === 2 && segments[0] === 'service' && isServiceSlug(segments[1])) {
    pathname = `${SERVICE_PATH_PREFIX}${segments[1]}`;
  }
  // Anything else was rendered as the homepage by the old router.

  const params = new URLSearchParams(search);
  new URLSearchParams(rawHashQuery).forEach((value, key) => params.set(key, value));
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

export interface RouteMeta {
  title: string;
  description: string;
  /** Unknown routes and unpublished drafts must not be indexed. */
  noindex?: boolean;
  /** Open Graph type; defaults to `website`. */
  ogType?: 'website' | 'article';
}

const DEFAULT_DESCRIPTION =
  'Custom web applications, mobile apps, SaaS MVPs, AI-powered workflows, and software products built around your vision.';

const STATIC_META: Record<StaticRoute | 'not-found', RouteMeta> = {
  services: { title: 'Services | Nouvrix — Software Built Around Your Vision', description: DEFAULT_DESCRIPTION },
  home: { title: 'Nouvrix — Software Product Studio', description: DEFAULT_DESCRIPTION },
  products: { title: 'Our Products | Nouvrix', description: DEFAULT_DESCRIPTION },
  pricing: { title: 'Pricing | Nouvrix', description: DEFAULT_DESCRIPTION },
  about: { title: 'About | Nouvrix', description: DEFAULT_DESCRIPTION },
  'start-project': { title: 'Start a Project | Nouvrix', description: DEFAULT_DESCRIPTION },
  work: { title: 'Our Work | Nouvrix', description: DEFAULT_DESCRIPTION },
  partnerships: { title: 'Agency Partnerships | Nouvrix', description: DEFAULT_DESCRIPTION },
  careers: { title: 'Careers & Partnerships | Nouvrix', description: DEFAULT_DESCRIPTION },
  insights: { title: 'Insights | Nouvrix', description: DEFAULT_DESCRIPTION },
  contact: { title: 'Contact | Nouvrix', description: DEFAULT_DESCRIPTION },
  privacy: { title: 'Privacy Policy | Nouvrix', description: DEFAULT_DESCRIPTION },
  terms: { title: 'Terms of Engagement | Nouvrix', description: DEFAULT_DESCRIPTION },
  'not-found': { title: 'Page not found | Nouvrix', description: DEFAULT_DESCRIPTION, noindex: true },
};

export function getRouteMeta(route: PageRoute): RouteMeta {
  if (route.startsWith('insight:')) {
    const article = getArticle(route.slice('insight:'.length));
    if (!article) return STATIC_META['not-found'];
    return {
      title: `${article.title} | Nouvrix Insights`,
      description: article.description,
      ogType: 'article',
      noindex: article.status !== 'published',
    };
  }
  if (route === 'insights' && INSIGHTS_PLATFORM_ENABLED) {
    return { title: 'Insights | Nouvrix', description: INSIGHTS_DESCRIPTION, noindex: ARTICLES.every((a) => a.status !== 'published') };
  }
  if (route.startsWith('service:')) {
    const slug = route.slice('service:'.length);
    const service = SERVICES.find((s) => s.slug === slug);
    return {
      title: service ? `${service.title} | Nouvrix` : 'Services | Nouvrix',
      description: DEFAULT_DESCRIPTION,
    };
  }
  return STATIC_META[route as StaticRoute | 'not-found'];
}

/** Canonical URL for a route. `start-project` is always canonicalised without query. */
export function canonicalUrl(route: PageRoute): string {
  const path = routeToPath(route);
  return path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`;
}
