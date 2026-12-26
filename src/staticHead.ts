import type { PageRoute } from './data/nouvrixData';
import { canonicalUrl, getRouteMeta, routeOrigin, STATIC_PATHS } from './routes';

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Pages that define their own sharing image, and so need metadata in the served HTML. */
export function pagesWithOwnHead(): Array<{ route: PageRoute; path: string }> {
  return (Object.entries(STATIC_PATHS) as Array<[PageRoute, string]>)
    .filter(([route]) => getRouteMeta(route).image)
    .map(([route, path]) => ({ route, path }));
}

/** Returns the built index.html with this route's metadata in place of the site defaults. */
export function renderPageHead(html: string, route: PageRoute): string {
  const { title, description, image } = getRouteMeta(route);
  const url = canonicalUrl(route);
  const tags = [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    ...(image
      ? [
          `<meta property="og:image" content="${routeOrigin(route)}${image.path}" />`,
          `<meta property="og:image:alt" content="${escape(image.alt)}" />`,
        ]
      : []),
  ];
  return html
    .replace(/\s*<title>[\s\S]*?<\/title>/, '')
    .replace(/\s*<meta\s+(?:name="description"|property="og:(?:title|description)")[\s\S]*?\/>/g, '')
    .replace('</head>', () => `  ${tags.join('\n    ')}\n  </head>`);
}
