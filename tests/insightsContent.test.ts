import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { CATEGORIES, getCategory, isCategoryId } from '../src/content/insights/categories.ts';
import {
  articleWordCount, articlesInCategory, blockText, buildCatalog, formatDate, getRelated, readingMinutes, readingTimeLabel,
} from '../src/content/insights/catalog.ts';
import { PUBLISHED_ARTICLES } from '../src/content/insights/published/index.ts';
import { DRAFT_ARTICLES as REAL_DRAFTS } from '../src/content/insights/drafts/index.ts';
import { DRAFT_ARTICLES as NO_DRAFTS } from '../src/content/insights/drafts/none.ts';
import { resolveIncludeDrafts } from '../scripts/insightsEnv.ts';
import { articleJsonLd, serializeJsonLd } from '../src/insights/seo.ts';
import { renderSitemap } from '../scripts/sitemap.ts';
import type { Article, Block, Span } from '../src/content/insights/types.ts';
import { SERVICES } from '../src/data/nouvrixData.ts';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

const make = (over: Partial<Article> & { slug: string }): Article => ({
  status: 'published',
  title: 'T ' + over.slug,
  description: 'Description for ' + over.slug,
  excerpt: 'Excerpt',
  category: 'product-strategy',
  author: { name: 'The Nouvrix Team' },
  publishedAt: '2026-02-01',
  cover: { tone: 'light', glyph: 'layers' },
  body: [{ type: 'paragraph', text: ['word '.repeat(450)] }],
  ...over,
});

describe('insights content model', () => {
  test('six approved categories, with unique ids and labels', () => {
    assert.deepEqual(
      CATEGORIES.map((c) => c.label),
      ['Product Strategy', 'Custom Software', 'Automation', 'AI Engineering', 'Security & Reliability', 'Company'],
    );
    assert.equal(new Set(CATEGORIES.map((c) => c.id)).size, 6);
    assert.equal(getCategory('automation').label, 'Automation');
    assert.ok(isCategoryId('ai-engineering'));
    assert.ok(!isCategoryId('nope') && !isCategoryId(null) && !isCategoryId(''));
  });

  test('draft vs published folders and the status field agree; slugs are unique; no draft has a date', () => {
    for (const a of PUBLISHED_ARTICLES) {
      assert.equal(a.status, 'published', a.slug);
      assert.match(a.publishedAt ?? '', /^\d{4}-\d{2}-\d{2}$/, `${a.slug} needs a real publishedAt`);
    }
    for (const a of REAL_DRAFTS) {
      assert.equal(a.status, 'draft', a.slug);
      assert.equal(a.publishedAt, undefined, `${a.slug}: drafts must not carry a publication date`);
      assert.equal(a.updatedAt, undefined);
    }
    const slugs = [...PUBLISHED_ARTICLES, ...REAL_DRAFTS].map((a) => a.slug);
    assert.equal(new Set(slugs).size, slugs.length, 'duplicate slug');
    for (const s of slugs) assert.match(s, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    // Every file in drafts/ and published/ is registered in its folder's index.
    for (const [dir, list] of [['drafts', REAL_DRAFTS], ['published', PUBLISHED_ARTICLES]] as const) {
      const files = readdirSync(join(ROOT, 'src/content/insights', dir)).filter((f) => f !== 'index.ts' && f !== 'none.ts');
      assert.equal(files.length, list.length, `${dir}: every article file must be listed in index.ts`);
    }
  });

  test('M1 ships no published articles (nothing is public until approved)', () => {
    assert.deepEqual(PUBLISHED_ARTICLES, []);
    assert.deepEqual(NO_DRAFTS, []);
  });

  test('buildCatalog excludes drafts unless asked, orders published newest first', () => {
    const a = make({ slug: 'a', publishedAt: '2026-01-01' });
    const b = make({ slug: 'b', publishedAt: '2026-03-01' });
    const d = make({ slug: 'd', status: 'draft', publishedAt: undefined });
    assert.deepEqual(buildCatalog([a, b], [d], false).map((x) => x.slug), ['b', 'a']);
    assert.deepEqual(buildCatalog([a, b], [d], true).map((x) => x.slug), ['b', 'a', 'd']);
    assert.deepEqual(buildCatalog([], [d], false), []);
    // A draft slipped into the published list, or a published one in drafts, is ignored.
    assert.deepEqual(buildCatalog([d], [a], true).map((x) => x.slug), []);
  });

  test('the draft rule: only local development, Vercel Preview or an explicit opt-in include drafts', () => {
    assert.equal(resolveIncludeDrafts({ VERCEL_ENV: 'production' }, 'build'), false);
    assert.equal(resolveIncludeDrafts({}, 'build'), false);
    assert.equal(resolveIncludeDrafts({ VERCEL_ENV: 'development' }, 'build'), false);
    assert.equal(resolveIncludeDrafts({ VERCEL_ENV: 'preview' }, 'build'), true);
    assert.equal(resolveIncludeDrafts({}, 'serve'), true);
    assert.equal(resolveIncludeDrafts({ INSIGHTS_INCLUDE_DRAFTS: '1' }, 'build'), true);
    assert.equal(resolveIncludeDrafts({ VERCEL_ENV: 'preview', INSIGHTS_INCLUDE_DRAFTS: '0' }, 'build'), false);
    assert.equal(resolveIncludeDrafts({ VERCEL_ENV: 'production', INSIGHTS_INCLUDE_DRAFTS: '1' }, 'build'), true, 'explicit opt-in wins');
  });

  test('reading time, word count and date formatting', () => {
    const a = make({ slug: 'x' });
    assert.equal(articleWordCount(a), 450);
    assert.equal(readingMinutes(a), 3);
    assert.equal(readingTimeLabel(make({ slug: 'y', body: [{ type: 'quote', text: 'tiny' }] })), '1 min read');
    assert.equal(formatDate('2026-03-05'), 'March 5, 2026');
    assert.equal(blockText({ type: 'list', items: [['a ', { text: 'b', strong: true }], ['c']] }), 'a b c');
  });

  test('related articles: hand-picked first, then same category, never itself, capped', () => {
    const all = [
      make({ slug: 'a', category: 'automation', related: ['d'] }),
      make({ slug: 'b', category: 'automation' }),
      make({ slug: 'c', category: 'company' }),
      make({ slug: 'd', category: 'company' }),
      make({ slug: 'e', category: 'automation' }),
    ];
    assert.deepEqual(getRelated(all[0], all).map((x) => x.slug), ['d', 'b', 'e']);
    assert.deepEqual(getRelated(all[0], all, 2).map((x) => x.slug), ['d', 'b']);
    assert.deepEqual(getRelated(make({ slug: 'solo' }), [make({ slug: 'solo' })]), []);
    assert.deepEqual(articlesInCategory('company', all).map((x) => x.slug), ['c', 'd']);
    assert.equal(articlesInCategory(null, all).length, 5);
  });
});

describe('article #1 draft: "Before You Build an App, Answer These Seven Questions"', () => {
  const art = REAL_DRAFTS.find((a) => a.slug === 'before-you-build-an-app')!;
  const text = art.body.map(blockText).join('\n');

  test('exists as a draft with the approved title, byline and category', () => {
    assert.ok(art);
    assert.equal(art.title, 'Before You Build an App, Answer These Seven Questions');
    assert.equal(art.author.name, 'The Nouvrix Team');
    assert.equal(art.category, 'product-strategy');
    assert.ok(art.description.length >= 100 && art.description.length <= 160, `description is ${art.description.length} chars`);
  });

  test('is substantial and organised as exactly seven numbered questions', () => {
    assert.ok(articleWordCount(art) >= 1300, `only ${articleWordCount(art)} words`);
    const steps = art.body.filter((b) => b.type === 'heading' && b.level === 2 && b.kicker);
    assert.deepEqual(steps.map((b) => (b as { kicker: string }).kicker), ['01', '02', '03', '04', '05', '06', '07']);
    for (const s of steps) assert.match((s as { text: string }).text, /\?$/, 'each step is phrased as a question');
    const ids = art.body.filter((b) => b.type === 'heading').map((b) => (b as { id: string }).id);
    assert.equal(new Set(ids).size, ids.length, 'heading ids are unique');
  });

  test('contains no invented stories, statistics, results or first-person experience claims', () => {
    assert.doesNotMatch(text, /\d\s?%|\bpercent\b|\d+x\b|\btimes (faster|more|higher)\b/i, 'no statistics');
    assert.doesNotMatch(text, /case study|our client|our customers|we (helped|increased|reduced|saved|built for|worked with)|in my experience|when i |years of experience|guarantee/i);
    assert.doesNotMatch(text, /\$\s?\d|\b\d{2,}\s?(users|customers|clients|projects)\b/i, 'no prices or counts');
  });

  test('internal links resolve to real routes', () => {
    const links = art.body.flatMap((b) => {
      const spans = b.type === 'paragraph' || b.type === 'callout' ? b.text : b.type === 'list' ? b.items.flat() : [];
      return spans.filter((s) => typeof s !== 'string' && s.route).map((s) => (s as { route: string }).route);
    });
    assert.ok(links.includes('start-project') && links.includes('pricing'));
    assert.ok(links.includes('service:web-applications'));
  });
});

describe('structured data and sitemap', () => {
  const pub = make({ slug: 'hello', publishedAt: '2026-04-02', updatedAt: '2026-04-09' });

  test('Article JSON-LD is built only from real article data', () => {
    const ld = articleJsonLd(pub) as Record<string, any>;
    assert.equal(ld['@type'], 'Article');
    assert.equal(ld.headline, pub.title);
    assert.equal(ld.datePublished, '2026-04-02');
    assert.equal(ld.dateModified, '2026-04-09');
    assert.equal(ld.author.name, 'The Nouvrix Team');
    assert.equal(ld.publisher.name, 'Nouvrix');
    assert.equal(ld.mainEntityOfPage['@id'], 'https://nouvrix.com/insights/hello');
    assert.equal(ld.image, undefined, 'no image is claimed for a CSS cover');
    assert.equal(articleJsonLd(make({ slug: 'z', publishedAt: '2026-04-02' }))!.dateModified, '2026-04-02');
  });

  test('drafts get no JSON-LD, and serialisation cannot break out of the script tag', () => {
    assert.equal(articleJsonLd(make({ slug: 'd', status: 'draft', publishedAt: undefined })), null);
    assert.equal(articleJsonLd(REAL_DRAFTS[0]), null);
    const out = serializeJsonLd({ a: '</script><script>alert(1)</script>' });
    assert.ok(!out.includes('</script>') && !out.includes('<'));
    assert.deepEqual(JSON.parse(out), { a: '</script><script>alert(1)</script>' });
  });

  test('sitemap renderer escapes values and only adds lastmod where given', () => {
    const xml = renderSitemap([{ loc: 'https://nouvrix.com/' }, { loc: 'https://nouvrix.com/insights/a&b', lastmod: '2026-04-09' }]);
    assert.match(xml, /<url><loc>https:\/\/nouvrix\.com\/<\/loc><\/url>/);
    assert.match(xml, /a&amp;b<\/loc><lastmod>2026-04-09<\/lastmod>/);
    assert.ok(xml.startsWith('<?xml'));
    assert.equal(readFileSync(join(ROOT, 'public/sitemap.xml'), 'utf8').includes('insights/'), false, 'the static fallback never lists article URLs');
  });
});

describe('every draft article: structure, links, sources and editorial rules', () => {
  const all = [...REAL_DRAFTS, ...PUBLISHED_ARTICLES];
  const slugs = new Set(all.map((a) => a.slug));
  const published = new Set(PUBLISHED_ARTICLES.map((a) => a.slug));

  const spansOf = (a: Article): Span[] =>
    a.body.flatMap((b) => {
      switch (b.type) {
        case 'paragraph':
        case 'callout': return b.text;
        case 'list': return b.items.flat();
        default: return [];
      }
    });
  const textOf = (a: Article) => [a.title, a.excerpt, a.description, ...a.body.map(blockText)].join('\n');

  test('the batches 1 and 2 set exists: seven drafts with the approved slugs, categories and byline', () => {
    const want: Record<string, string> = {
      'before-you-build-an-app': 'product-strategy',
      'custom-software-vs-saas': 'custom-software',
      'which-business-processes-worth-automating': 'automation',
      'what-makes-an-ai-agent-reliable': 'ai-engineering',
      'the-mvp-trap': 'product-strategy',
      'what-happens-after-software-launch': 'security-reliability',
      'ai-answers-across-your-documents': 'ai-engineering',
    };
    for (const [slug, cat] of Object.entries(want)) {
      const a = REAL_DRAFTS.find((x) => x.slug === slug)!;
      assert.ok(a, slug);
      assert.equal(a.category, cat);
      assert.equal(a.status, 'draft');
      assert.equal(a.author.name, 'The Nouvrix Team');
      assert.equal(a.publishedAt, undefined, 'drafts carry no publication date');
    }
    assert.equal(REAL_DRAFTS.filter((a) => a.featured).length, 1, 'exactly one featured article');
  });

  test('metadata is complete and within SEO-friendly limits', () => {
    for (const a of all) {
      assert.ok(isCategoryId(a.category), a.slug);
      assert.ok(a.description.length >= 100 && a.description.length <= 160, `${a.slug} description is ${a.description.length}`);
      assert.ok(a.excerpt.length >= 80 && a.excerpt.length <= 320, `${a.slug} excerpt is ${a.excerpt.length}`);
      assert.ok(a.title.length >= 20 && a.title.length <= 90, `${a.slug} title is ${a.title.length}`);
    }
  });

  test('new articles are substantial (1,200 to 2,000 words)', () => {
    for (const slug of ['custom-software-vs-saas', 'which-business-processes-worth-automating', 'what-makes-an-ai-agent-reliable', 'the-mvp-trap', 'what-happens-after-software-launch', 'ai-answers-across-your-documents']) {
      const n = articleWordCount(REAL_DRAFTS.find((a) => a.slug === slug)!);
      assert.ok(n >= 1200 && n <= 2000, `${slug}: ${n} words`);
    }
  });

  test('heading structure: starts at h2, never skips a level, ids are unique', () => {
    for (const a of all) {
      const heads = a.body.filter((b): b is Extract<Block, { type: 'heading' }> => b.type === 'heading');
      assert.ok(heads.length >= 5, a.slug);
      assert.equal(heads[0].level, 2, `${a.slug} starts with an h2`);
      let prev = 2;
      for (const h of heads) { assert.ok(h.level - prev <= 1, `${a.slug}: heading level jump at "${h.text}"`); prev = h.level; }
      const ids = heads.map((h) => h.id);
      assert.equal(new Set(ids).size, ids.length, `${a.slug}: duplicate heading id`);
      for (const id of ids) assert.match(id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
  });

  test('every internal link resolves to a real route or existing article (and published ones link only to published)', () => {
    const SERVICE_SLUGS = SERVICES.map((s) => s.slug);
    const STATIC = ['start-project', 'pricing', 'services', 'about', 'products', 'contact'];
    for (const a of all) {
      for (const s of spansOf(a)) {
        if (typeof s === 'string' || !s.route) continue;
        if (s.route.startsWith('insight:')) {
          const target = s.route.slice('insight:'.length);
          assert.ok(slugs.has(target), `${a.slug} links to unknown article ${target}`);
          assert.notEqual(target, a.slug, `${a.slug} links to itself`);
          if (a.status === 'published') assert.ok(published.has(target), `${a.slug} (published) links to unpublished ${target}`);
        } else if (s.route.startsWith('service:')) {
          assert.ok(SERVICE_SLUGS.includes(s.route.slice('service:'.length)), `${a.slug}: ${s.route}`);
        } else {
          assert.ok(STATIC.includes(s.route), `${a.slug}: unexpected route ${s.route}`);
        }
        assert.ok(s.text.trim().length > 2, 'link text is descriptive');
      }
      for (const r of a.related ?? []) {
        assert.ok(slugs.has(r) && r !== a.slug, `${a.slug}: bad related slug ${r}`);
        if (a.status === 'published') assert.ok(published.has(r), `${a.slug} (published) relates to unpublished ${r}`);
      }
    }
  });

  test('external links are https, open safely and are all listed in the sources', () => {
    for (const a of all) {
      const srcUrls = (a.sources ?? []).map((s) => s.url);
      assert.equal(new Set(srcUrls).size, srcUrls.length, `${a.slug}: duplicate source`);
      for (const s of a.sources ?? []) {
        assert.match(s.url, /^https:\/\/[^\s]+$/, `${a.slug}: ${s.url}`);
        assert.ok(s.title.length > 5 && s.publisher.length > 2);
      }
      for (const sp of spansOf(a)) {
        if (typeof sp === 'string' || !sp.href) continue;
        assert.match(sp.href, /^https:\/\//);
        assert.ok(srcUrls.includes(sp.href), `${a.slug}: inline link ${sp.href} missing from sources`);
        assert.ok(!sp.route, 'a span is either internal or external');
      }
    }
  });

  test('articles that make externally checkable claims cite primary sources', () => {
    const need: Record<string, RegExp[]> = {
      'what-makes-an-ai-agent-reliable': [/anthropic\.com\/research\/building-effective-agents/, /genai\.owasp\.org\/llm2026\/llm012026/, /genai\.owasp\.org\/llm2026\/llm032026/, /nist\.gov/],
      'which-business-processes-worth-automating': [/docs\.stripe\.com\/api\/idempotent_requests/],
      'the-mvp-trap': [/startuplessonslearned\.com/, /intercom\.com\/blog\/rice/, /owasp\.org\/www-project-application-security-verification-standard/, /w3\.org\/TR\/WCAG22/],
      'what-happens-after-software-launch': [/sre\.google\/sre-book\/monitoring/, /sre\.google\/sre-book\/postmortem/, /csrc\.nist\.gov\/pubs\/sp\/800\/61/, /ncsc\.gov\.uk/, /owasp\.org\/Top10\/2025\/A03/, /owasp\.org\/Top10\/2025\/A09/, /cisa\.gov\/known-exploited/, /gdpr-info\.eu\/art-33/],
      'ai-answers-across-your-documents': [/arxiv\.org\/abs\/2005\.11401/, /arxiv\.org\/abs\/2304\.09848/, /arxiv\.org\/abs\/2309\.15217/, /anthropic\.com\/news\/contextual-retrieval/, /llm2026\/llm012026/, /llm2026\/llm022026/, /llm2026\/llm072026/, /llm2026\/llm092026/],
      'custom-software-vs-saas': [/gdpr-info\.eu\/art-20-gdpr/],
    };
    for (const [slug, pats] of Object.entries(need)) {
      const urls = (REAL_DRAFTS.find((a) => a.slug === slug)!.sources ?? []).map((s) => s.url);
      for (const p of pats) assert.ok(urls.some((u) => p.test(u)), `${slug} is missing a source matching ${p}`);
    }
  });

  test('tables are well formed', () => {
    for (const a of all) {
      for (const b of a.body) {
        if (b.type !== 'table') continue;
        assert.ok(b.caption.length > 5);
        assert.ok(b.headers.length >= 2);
        for (const row of b.rows) assert.equal(row.length, b.headers.length, `${a.slug}: ragged table row`);
      }
    }
  });

  test('editorial guardrails: no invented stories, statistics, results, benchmarks or founder claims', () => {
    for (const a of all) {
      const text = textOf(a);
      assert.doesNotMatch(text, /\d\s?%|\bpercent\b|\d+\s?x\b|\btimes (faster|more|higher|better)\b/i, `${a.slug}: statistic`);
      assert.doesNotMatch(text, /case study|\bour (clients?|customers|users)\b|testimonial|\bwe (helped|increased|reduced|saved|doubled|tripled|built for|worked with|launched)\b|in my experience|\bwhen i |years of experience|\bwe guarantee|guaranteed (results|roi|savings|success)/i, `${a.slug}: story or claim`);
      assert.doesNotMatch(text, /\$\s?\d|£\s?\d|€\s?\d|\b\d{2,}\s?(users|customers|clients|projects|companies)\b/i, `${a.slug}: price or count`);
      assert.doesNotMatch(text, /benchmark|state of the art|industry-leading|revolutionar|game-chang|cutting-edge|unlock the power|in today.s fast-paced/i, `${a.slug}: hype`);
    }
  });

  test('hypothetical examples are labelled as hypothetical', () => {
    for (const slug of ['custom-software-vs-saas', 'which-business-processes-worth-automating', 'what-makes-an-ai-agent-reliable', 'the-mvp-trap', 'what-happens-after-software-launch', 'ai-answers-across-your-documents']) {
      assert.match(textOf(REAL_DRAFTS.find((a) => a.slug === slug)!), /hypothetical|illustrat|imagine/i, slug);
    }
  });

  test('conclusions are informative rather than a sales pitch', () => {
    for (const slug of ['custom-software-vs-saas', 'which-business-processes-worth-automating', 'what-makes-an-ai-agent-reliable', 'the-mvp-trap', 'what-happens-after-software-launch', 'ai-answers-across-your-documents']) {
      const a = REAL_DRAFTS.find((x) => x.slug === slug)!;
      const last = a.body.filter((b) => b.type === 'heading').pop()!;
      assert.ok(['conclusion'].includes((last as { id: string }).id), `${slug} ends with a conclusion section`);
      const tail = textOf({ ...a, body: a.body.slice(a.body.indexOf(last)) });
      assert.doesNotMatch(tail, /act now|limited time|don.t miss|book a (call|demo)|contact us today|get a free/i, slug);
    }
  });
});
