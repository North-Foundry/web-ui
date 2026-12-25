/**
 * Every theme colours the words of code itself, wherever it sets the text's own colour.
 */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { test } from 'vitest';

const themes = fileURLToPath(new URL('../../src/styles/themes/', import.meta.url));
const tokens = ['property', 'operator', 'keyword', 'string', 'number'].map((word) => `--syntax-${word}`);

/** The themes that take their colours from another one's file. */
const borrowed = ['windows-7.css'];

test.each(
  readdirSync(themes).filter((file) => {
    return file.endsWith('.css') && !file.endsWith('-chrome.css') && !borrowed.includes(file);
  }),
)('%s sets every syntax token, as often as each other', (file) => {
  const css = readFileSync(themes + file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const counts = tokens.map((token) => css.split(`\n  ${token}:`).length - 1);

  assert.ok(counts[0]! > 0, 'No syntax token');
  assert.deepEqual(new Set(counts).size, 1);
});
