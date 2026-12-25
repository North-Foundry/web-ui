import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { compile } from 'tailwindcss';
import { describe, test } from 'vitest';
import { cn } from '../../src/lib/utils';

const bridge = readFileSync(
  fileURLToPath(new URL('../../src/styles/tailwind.css', import.meta.url)),
  'utf8',
);

describe('font families', () => {
  test('takes every family from the theme', async () => {
    const names = ['sans', 'mono', 'serif', 'hand', 'segment'];
    const { build } = await compile(`${bridge}\n@tailwind utilities;`, {
      loadStylesheet: async (id, base) => ({ path: id, base, content: '' }),
    });
    const css = build(names.map((name) => `font-${name}`));

    for (const name of names) {
      assert.ok(css.includes(`font-family: var(--font-family-${name})`), `font-${name} is missing`);
    }
  });

  test('keeps a family beside a weight and lets the later family win', () => {
    assert.equal(cn('font-mono font-book'), 'font-mono font-book');
    assert.equal(cn('font-mono font-semibold font-hand'), 'font-semibold font-hand');
    assert.equal(cn('font-semibold font-book'), 'font-book');
  });
});
