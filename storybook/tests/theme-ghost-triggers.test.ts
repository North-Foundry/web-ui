/**
 * A ghost button that opens a menu carries the trigger's `data-slot`, so a theme's ghost rule must
 * name triggers too, or the button falls back to the plain look.
 */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, test } from 'vitest';

const themes = fileURLToPath(new URL('../../src/styles/themes', import.meta.url));

/** The ghost rule of a whole theme, written for plain buttons only. */
const buttonsOnly =
  /(?:^|[,}])\s*(?::is\((?:\[data-theme='[\w-]+'\](?:,\s*)?)+\)|\[data-theme='[\w-]+'\])\s+\[data-slot='button'\]\[data-variant='ghost'\](?!:has)/g;

describe('ghost menu triggers', () => {
  for (const file of readdirSync(themes).filter((name) => name.endsWith('-chrome.css'))) {
    test(`${file} draws them as ghost buttons`, () => {
      const css = readFileSync(`${themes}/${file}`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

      assert.deepEqual(css.match(buttonsOnly) ?? [], []);
    });
  }
});
