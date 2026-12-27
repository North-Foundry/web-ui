/**
 * Text sizes come from the type scale: components use its steps, and themes only choose how large it
 * is. See the type scale in `.agents/docs/design-tokens.md`.
 */
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, test } from 'vitest'

const source = fileURLToPath(new URL('../../src/', import.meta.url))

/**
 * How many sizes each theme's chrome still fixes, to redraw a detail of the machine it recalls. The
 * numbers may only go down: never raise one, nor add a theme.
 */
const fixedSizes: Record<string, number> = {
  'divisumma': 3,
  'ident': 2,
  'kitt': 2,
  'minidisc': 19,
  'pocket-89': 1,
  'teletext': 4,
  'valentine': 3,
  'windows-8-1': 1,
  'windows-phone': 5,
  'windows-vista': 2,
  'windows-xp': 1
}

/** Themes drawn in pixels, whose face reads only at some sizes, so they set those steps themselves. */
const pixelThemes = ['pocket-89']

/** Reads a file of the package without its comments. */
function read(file: string): string {
  return readFileSync(source + file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
}

const themes = readdirSync(`${source}styles/themes`)
  .filter((file) => !file.endsWith('-chrome.css'))
  .map((file) => file.replace('.css', ''))
  // Windows 7 is built on Vista and takes its scale.
  .filter((theme) => theme !== 'windows-7')

test('components and their stories set text only in the steps of the scale', () => {
  const foreign = /(?<![\w-])text-(?:xs|sm|base|lg|\d?xl|lede)(?![\w-])|(?<![\w-])text-\[(?:length:)?[\d.]+[a-z%]+\]/g
  const found = ['components', '../storybook/stories'].flatMap((folder) => {
    return readdirSync(source + folder, { recursive: true, encoding: 'utf8' })
      .filter((file) => /\.(?:ts|vue)$/.test(file))
      .flatMap((file) => {
        return [...read(`${folder}/${file}`).matchAll(foreign)].map(([size]) => `${folder}/${file} ${size}`)
      })
  })

  assert.deepEqual(found, [])
})

describe.each(themes)('the %s theme', (theme) => {
  const tokens = read(`styles/themes/${theme}.css`)

  test('chooses the scale of its text with one number', () => {
    assert.equal([...tokens.matchAll(/--type-scale:/g)].length, 1)
    assert.doesNotMatch(tokens, /--control-text:/)
  })

  test('keeps the proportions between the steps, unless its face is drawn in pixels', () => {
    const steps = [...tokens.matchAll(/--type-(?!scale)[\w-]+(?=:)/g)].map(([name]) => name)

    assert.ok(steps.length === 0 || pixelThemes.includes(theme), steps.join(', '))
  })

  test('fixes no more sizes than it did', () => {
    const chrome = read(`styles/themes/${theme}-chrome.css`)
    const count = [...chrome.matchAll(/font-size:\s*[\d.]/g)].length

    assert.equal(count, fixedSizes[theme] ?? 0)
  })
})
