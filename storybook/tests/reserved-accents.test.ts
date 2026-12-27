/**
 * Sandpost's `bold` accent is for Sandpost's website only: the library lists it, and applications leave it
 * out and do not ship its stylesheet. It enlarges the theme by one factor and keeps its fonts and the proportions of the interface.
 */
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { sandpostTheme } from '@north-foundry/web-ui/themes'
import { test } from 'vitest'

const styles = fileURLToPath(new URL('../../src/styles/', import.meta.url))

/** Reads a stylesheet without its comments. */
function read(file: string): string {
  return readFileSync(styles + file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
}

const accent = read('accents/sandpost-bold.css')

test('the catalog lists the accent, and only the complete stylesheet brings it', () => {
  const imports = readdirSync(styles, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.css') && /@import[^;]*accents\//.test(read(file)))

  assert.deepEqual(sandpostTheme.accents?.map(({ value }) => value), ['default', 'bold'])
  assert.deepEqual(imports, ['index.css'])
})

test('the accent styles nothing outside itself', () => {
  const themes = [...accent.matchAll(/\[data-theme='[\w-]+'\](?:\[data-accent='[\w-]+'\])?/g)].map(([name]) => name)

  assert.deepEqual([...new Set(themes)], ['[data-theme=\'sandpost\'][data-accent=\'bold\']'])
})

test('the accent keeps the fonts of its theme', () => {
  assert.doesNotMatch(accent, /@font-face|--(?:nf-)?font-|font-family|font-size/)
})

test('one factor enlarges text and controls', () => {
  const sizes = [...accent.matchAll(/--(?:control|type)-[\w-]+:\s*([^;]+);/g)].map(([, value]) => value)

  assert.equal(sizes.length, 9)
  assert.ok(sizes.every((value) => value.includes('var(--nf-sandpost-bold-factor)')), sizes.join('\n'))
})
