import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const source = readFileSync(new URL('../src/pages/AboutPage.tsx', import.meta.url), 'utf8');

test('the About studio image is the local Studio Craft concept', () => {
  assert.ok(source.includes('src="/images/about/studio-craft.png"'));
  assert.ok(source.includes('alt="Illustrative Nouvrix Studio Craft workspace concept shown on a laptop and phone"'));
  assert.ok(!source.includes('SERVICES'), 'no longer borrows a service image');

  const file = new URL('../public/images/about/studio-craft.png', import.meta.url);
  assert.ok(existsSync(file));
  assert.equal(readFileSync(file).subarray(1, 4).toString('latin1'), 'PNG');
});
