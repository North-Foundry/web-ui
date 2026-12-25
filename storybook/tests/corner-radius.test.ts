import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, test } from 'vitest';

const bridge = readFileSync(
  fileURLToPath(new URL('../../src/styles/tailwind.css', import.meta.url)),
  'utf8',
);

describe('corner radius', () => {
  test('reads the plain step from the theme without redeclaring it', () => {
    assert.match(bridge, /@theme inline reference \{\s*--radius: var\(--radius\);\s*\}/);
  });

  test('derives every named step from the theme', () => {
    for (const step of ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl']) {
      const value = bridge.match(new RegExp(`--radius-${step}: ([^;]+);`))?.[1];
      assert.ok(value?.includes('var(--radius)'), `--radius-${step} is ${value}`);
    }
  });
});
