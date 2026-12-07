import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { SERVICES } from '../src/data/nouvrixData.ts';

// slug, image file, title, theme, image side, starting price, timeline
const EXPECTED = [
  ['websites', 'web-design', 'Website Design & Development', 'light', 'right', '$6,500', '3–6 weeks'],
  ['web-applications', 'custom-web', 'Custom Web Applications', 'dark', 'left', '$18,000', '6–12 weeks'],
  ['mobile-apps', 'mobile-app', 'Mobile App Development', 'light', 'right', '$22,000', '8–14 weeks'],
  ['saas-mvp', 'saas', 'SaaS & MVP Development', 'light', 'left', '$20,000', '6–10 weeks'],
  ['ai-applications', 'ai-powered', 'AI-Powered Applications', 'dark', 'right', '$16,000', '5–10 weeks'],
  ['automation-integrations', 'automation-integration', 'Automation & Integrations', 'light', 'left', '$8,500', '3–7 weeks'],
];

test('each service points to its own local image, in the original order', () => {
  assert.deepEqual(
    SERVICES.map((s) => [s.slug, s.imageUrl]),
    EXPECTED.map(([slug, file]) => [slug, `/images/services/${file}.png`]),
  );
});

test('every service image exists, is a PNG, and has illustrative alt text', () => {
  for (const s of SERVICES) {
    const file = new URL('../public' + s.imageUrl, import.meta.url);
    assert.ok(existsSync(file), s.imageUrl + ' is missing');
    assert.equal(readFileSync(file).subarray(1, 4).toString('latin1'), 'PNG', s.imageUrl);
    assert.ok(s.imageAlt.startsWith('Illustrative concept of '), s.slug + ' alt text');
    assert.ok(!s.imageUrl.includes('googleusercontent'), s.slug);
  }
});

test('service information other than the images is unchanged', () => {
  assert.deepEqual(
    SERVICES.map((s) => [s.slug, s.title, s.theme, s.imagePosition, s.startingPrice, s.timeline]),
    EXPECTED.map(([slug, , ...rest]) => [slug, ...rest]),
  );
  // Fingerprint of all remaining copy (descriptions, use cases, deliverables and so on).
  // Update it only when service content is changed on purpose.
  const copy = SERVICES.map(({ imageUrl, imageAlt, ...rest }) => rest);
  assert.equal(
    createHash('sha256').update(JSON.stringify(copy)).digest('hex'),
    'e16b9df71a67d9b4c778c118a9ad8cbb72b91a1976596dca03930fb45fa517d6',
  );
});
