# Insights content

One TypeScript file per article, written as structured blocks (see `types.ts`). The data is plain JSON-shaped
so it can later move into a database table and an admin editor without changing the page components.

## Lifecycle

1. **Draft.** Add `drafts/<slug>.ts` with `status: 'draft'` and **no** `publishedAt`, and list it in `drafts/index.ts`.
   Drafts are built only into local development and Vercel *Preview* deployments (which are login-protected).
   They are labelled "Draft preview", marked `noindex`, and never appear in the sitemap or in Production.
2. **Review.** Check the Preview. Editorial rules: no customer stories, statistics, results or personal anecdotes
   unless they are verified and approved. Examples must be clearly hypothetical.
3. **Publish (only when approved).** Move the file to `published/`, set `status: 'published'` and the real
   `publishedAt` date (add `updatedAt` for later edits), and list it in `published/index.ts`.
   The first published article switches `/insights` from the legacy notes page to the new listing; the legacy
   `InsightsPage` in `src/pages/SecondaryPages.tsx` and the old `INSIGHTS` data can then be deleted.

## How draft isolation works

`scripts/insightsEnv.ts` decides whether drafts are included (Preview or development only). Vite aliases
`@insights-drafts` to `drafts/none.ts` in every other build, so the draft modules are not in the Production
client bundle, and `scripts/prerender.tsx` applies the same rule to the static HTML and the sitemap.
`tests/insightsBuild.test.ts` builds Production and verifies no draft text is present in any output file.

## Build output

`npm run build` runs `vite build`, then `scripts/prerender.tsx`, which writes `dist/insights/index.html` and
`dist/insights/<slug>/index.html` (own title, description, canonical, Open Graph, Article JSON-LD, rendered body)
and regenerates `dist/sitemap.xml` (all existing URLs plus published articles with `lastmod`).

## Sources and external claims

Anything externally verifiable (what a standard says, how a product's API behaves) must be backed by a primary
source: link it inline with `{ text, href }` and list it in the article's `sources`. Tests require every inline
external link to appear in `sources`, and reject statistics, invented stories and hype phrases in every article.
Published articles may link only to other published articles; drafts may link to each other.
