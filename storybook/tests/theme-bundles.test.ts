import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, test } from 'vitest';

const styles = fileURLToPath(new URL('../../src/styles', import.meta.url));
const defaultTheme = 'north-foundry';

/** Themes whose rules name each other: Windows 7 is built on Vista and shares its selectors. */
const sharedWith: Record<string, string[]> = {
  'windows-7': ['windows-vista'],
  'windows-vista': ['windows-7'],
};

/** Older stacks that name no bundled family yet. A new theme bundles its fonts: never add to these. */
const unbundledStacks = new Set([
  '--nf-font-cambria',
  '--nf-font-comic',
  '--nf-font-consolas',
  '--nf-font-helvetica',
  '--nf-font-marker-felt',
  '--nf-font-new-york',
  '--nf-font-palatino',
  '--nf-font-segoe-print',
]);

/** Reads a stylesheet with its relative imports inlined, dropping comments and package imports. */
function readStylesheet(file: string): string {
  const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

  for (const [, url] of css.matchAll(/url\(\s*'(\.[^']+)'\s*\)/g)) {
    assert.ok(existsSync(resolve(dirname(file), url!)), `${file} points to a missing ${url}`);
  }

  return css.replace(/@import '([^']+)'[^;]*;/g, (_, path: string) => {
    return path.startsWith('.') ? readStylesheet(resolve(dirname(file), path)) : '';
  });
}

/** Collects what a pattern's first group matches. */
function collect(css: string, pattern: RegExp): Set<string> {
  return new Set([...css.matchAll(pattern)].map((match) => match[1]!));
}

/** The custom properties, keyframes and font faces a stylesheet defines. */
function definitions(css: string) {
  return {
    properties: collect(css, /(--[\w-]+)\s*:/g),
    keyframes: collect(css, /@keyframes ([\w-]+)/g),
    faces: collect(css, /@font-face \{\s*font-family: '?([^';]+)'?;/g),
  };
}

/** The font stacks the theme's tokens choose, each a list of families in order. */
function chosenStacks(css: string): string[][] {
  const stacks = collect(css, /var\((--nf-font-[\w-]+)\)/g);

  return [...stacks].map((stack) => {
    const value = new RegExp(`${stack}:\\s*([^;]+);`).exec(base + css);

    assert.ok(value, `${stack} is not a primitive`);

    return value[1]!.split(',').map((family) => family.trim().replaceAll("'", ''));
  });
}

const base = readStylesheet(resolve(styles, 'base.css'));
const complete = readStylesheet(resolve(styles, 'index.css'));
const everything = definitions(complete);
const themes = readdirSync(resolve(styles, 'themes'))
  .filter((file) => file.endsWith('.css') && !file.endsWith('-chrome.css'))
  .map((file) => file.replace('.css', ''))
  .filter((theme) => theme !== defaultTheme);

test('every theme but the default has a stylesheet of its own', () => {
  const bundles = readdirSync(resolve(styles, 'bundles')).map((file) => file.replace('.css', ''));

  assert.deepEqual(bundles.sort(), [...themes].sort());
});

test('the base carries no theme but the default', () => {
  assert.deepEqual([...collect(base, /\[data-theme='([\w-]+)'\]/g)], []);
});

test('the base brings every font face the default theme sets text in', () => {
  const theme = readStylesheet(resolve(styles, 'themes', `${defaultTheme}.css`));
  const preferred = chosenStacks(theme).map(([family]) => family!);

  assert.deepEqual([...definitions(base).faces].sort(), [...new Set(preferred)].sort());
});

test('no stylesheet loads anything from a remote server', () => {
  assert.doesNotMatch(complete, /(?:url\(\s*|@import\s+)['"]?(?:https?:)?\/\//);
});

test('every font stack a theme chooses names a bundled family', () => {
  const chosen = collect(complete, /--font-family-[\w-]+:\s*var\((--nf-font-[\w-]+)\)/g);
  const without = [...chosen].filter((stack) => {
    const families = new RegExp(`${stack}:\\s*([^;]+);`).exec(complete)![1]!.split(',');

    return !families.some((family) => everything.faces.has(family.trim().replaceAll("'", '')));
  });

  assert.deepEqual(without.sort(), [...unbundledStacks].sort());
});

describe.each(themes)('the %s theme on its own', (theme) => {
  const bundle = readStylesheet(resolve(styles, 'bundles', `${theme}.css`));
  const available = definitions(base + bundle);

  test('is in the complete stylesheet', () => {
    assert.ok(complete.includes(`[data-theme='${theme}']`));
  });

  test('styles no other theme', () => {
    const expected = [theme, ...(sharedWith[theme] ?? [])];

    assert.deepEqual([...collect(bundle, /\[data-theme='([\w-]+)'\]/g)].sort(), expected.sort());
  });

  test('defines every property and keyframe it takes from the package', () => {
    const properties = [...collect(bundle, /var\((--[\w-]+)/g)];
    const animations = [...bundle.matchAll(/animation(?:-name)?:([^;]+);/g)]
      .flatMap(([, value]) => value!.match(/[\w-]+/g) ?? []);
    const missing = [
      ...properties.filter((name) => {
        return everything.properties.has(name) && !available.properties.has(name);
      }),
      ...animations.filter((name) => {
        return everything.keyframes.has(name) && !available.keyframes.has(name);
      }),
    ];

    assert.deepEqual(missing, []);
  });

  test('brings the font faces it sets text in that the base lacks, and only those', () => {
    // The first bundled family of a stack is enough: those after it are never reached.
    const needed = chosenStacks(bundle)
      .map((stack) => stack.find((family) => everything.faces.has(family)))
      .filter((family) => family && !definitions(base).faces.has(family));

    assert.deepEqual([...definitions(bundle).faces].sort(), [...new Set(needed)].sort());
  });
});
