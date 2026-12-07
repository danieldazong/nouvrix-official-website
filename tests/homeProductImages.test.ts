import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const source = readFileSync(new URL('../src/pages/HomePage.tsx', import.meta.url), 'utf8');
const start = source.indexOf('const HOME_PRODUCTS = [');
const block = source.slice(start, source.indexOf('const HOME_FAQS', start));

const CARDS = [
  ['AI Micro-Drama Platform', '/images/home/micro-drama.png'],
  ['Social Media Manager', '/images/home/social-media-manager.png'],
  ['Multitenant RAG Platform', '/images/home/rag-platform.png'],
  ['Project Management Platform', '/images/home/project-management.png'],
] as const;

test('each homepage product card uses its own local image with illustrative alt text', () => {
  const entries = block.split('kicker:').slice(1);
  assert.equal(entries.length, CARDS.length);
  CARDS.forEach(([title, url], i) => {
    assert.ok(entries[i].includes(`title: '${title}'`), title);
    assert.ok(entries[i].includes(`imageUrl: '${url}'`), url);
    assert.ok(entries[i].includes(`imageAlt: 'Illustrative concept of the ${title}:`), title + ' alt');
  });
  assert.ok(!block.includes('http'), 'no external image URLs');
});

test('the four homepage product images exist as PNG files', () => {
  for (const [, url] of CARDS) {
    const file = new URL('../public' + url, import.meta.url);
    assert.ok(existsSync(file), url + ' is missing');
    assert.equal(readFileSync(file).subarray(1, 4).toString('latin1'), 'PNG', url);
  }
});
