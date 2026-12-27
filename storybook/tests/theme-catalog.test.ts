import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import {
  type Theme,
  accentFor,
  defineThemes,
  drawnScheme,
  kittTheme,
  northFoundryTheme,
  sandpostTheme,
  themeFor,
  themes as packageThemes
} from '@north-foundry/web-ui/themes'
import { build } from 'vite'
import { describe, test } from 'vitest'

const themes: readonly Theme[] = packageThemes
const styles = fileURLToPath(new URL('../../src/styles/', import.meta.url))
const samples = readRules('theme-samples.css')
const catalog = readFileSync(`${styles}../themes/catalog.ts`, 'utf8')

/** Themes that take their colour tokens from another theme's file. */
const tokensOf: Record<string, string> = { 'windows-7': 'windows-vista' }

/** Accents whose stylesheet is apart from their theme's, because applications do not ship it. */
const separateAccents: Record<string, string> = { sandpost: 'accents/sandpost-bold.css' }

/** Reads a flat stylesheet as its rules, in order: the selectors and the declarations of each. */
function readRules(file: string) {
  const css = readFileSync(styles + file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')

  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selectors, body]) => ({
    selectors: selectors.replace(/\s+/g, ' ').trim(),
    values: new Map(
      [...body.matchAll(/(--[\w-]+|color-scheme):\s*([^;]+);/g)].map(([, name, value]) => {
        return [name, value.replace(/\s+/g, ' ')]
      })
    )
  }))
}

/** A theme's tokens in one scheme, for its default accent or another, down to the primitives. */
function tokens(theme: string, scheme: 'light' | 'dark', accent?: string) {
  const values = new Map<string, string>()
  const other = scheme === 'light' ? 'dark' : 'paper'
  const own = scheme === 'light' ? 'paper' : 'dark'

  const separate = separateAccents[theme]
  const rules = [`themes/${tokensOf[theme] ?? theme}.css`, ...(separate ? [separate] : [])].flatMap(readRules)

  for (const { selectors, values: declared } of rules) {
    const named = /\[data-accent='([\w-]+)'\]/.exec(selectors)?.[1]
    const both = selectors.includes(`.${own}`) || !selectors.includes(`.${other}`)

    if (both && (!named || named === accent)) {
      declared.forEach((value, name) => values.set(name, value))
    }
  }

  return values
}

/** Follows a theme's own custom properties until only primitives are left. */
function resolve(values: Map<string, string>, name: string): string {
  return values.get(name)!.replace(/var\((--(?!nf-)[\w-]+)\)/g, (_, inner: string) => {
    return resolve(values, inner)
  })
}

/** The declarations of a sample. */
function sample(theme: string, accent?: string): Map<string, string> {
  const selector = `[data-theme-sample='${theme}']${accent ? `[data-accent-sample='${accent}']` : ''}`
  const rule = samples.find(({ selectors }) => selectors === selector)

  assert.ok(rule, `${selector} has no sample`)

  return rule.values
}

/** One side of `light-dark()`, or the whole value when both schemes share it. */
function side(value: string, scheme: 'light' | 'dark'): string {
  const pair = /^light-dark\((var\([^)]+\)), (var\([^)]+\))\)$/.exec(value)

  return pair ? pair[scheme === 'light' ? 1 : 2] : value
}

test('the catalog lists every theme, the default first and the only one without a stylesheet', () => {
  const bundles = readdirSync(`${styles}bundles`).map((file) => file.replace('.css', ''))
  const loaded = themes.filter(({ load }) => load).map(({ value }) => value)

  assert.equal(themes[0].value, 'north-foundry')
  assert.equal(themes[0].load, undefined)
  assert.deepEqual([...loaded].sort(), bundles.sort())
  assert.equal(themes.length, loaded.length + 1)
  loaded.forEach((theme) => assert.ok(catalog.includes(`web-ui/themes/${theme}.css`)))
})

test('an unknown theme or accent gives the default', () => {
  assert.equal(themeFor('carbon').value, 'north-foundry')
  assert.equal(accentFor(themeFor('new-york'), 'carbon')?.value, 'neutral')
  assert.equal(accentFor(themeFor('new-york'), 'mist')?.value, 'mist')
  assert.equal(accentFor(themeFor('kitt'), 'mist'), undefined)
})

test('an application chooses its themes, their order and its default', () => {
  const own = defineThemes([sandpostTheme, kittTheme, northFoundryTheme])

  assert.deepEqual(own.themes.map(({ value }) => value), ['sandpost', 'kitt', 'north-foundry'])
  assert.equal(own.themeFor('kitt'), kittTheme)
  assert.equal(own.themeFor('windows-98'), sandpostTheme)
  assert.equal(own.themeFor(undefined), sandpostTheme)
})

test('a theme put on top of the whole list is not there twice', () => {
  const own = defineThemes([sandpostTheme, ...packageThemes]).themes

  assert.equal(own.length, themes.length)
  assert.deepEqual(own.slice(0, 2), [sandpostTheme, northFoundryTheme])
  assert.deepEqual(own.slice(1), themes.filter((theme) => theme !== sandpostTheme))
})

/** Bundles an application's module and gives the theme stylesheets its build still refers to. */
async function bundledThemes(source: string): Promise<string[]> {
  const result = await build({
    configFile: false,
    logLevel: 'silent',
    plugins: [
      {
        name: 'application',
        resolveId: (id) => (id.endsWith('application') ? '\0application' : undefined),
        load: (id) => (id === '\0application' ? source : undefined)
      }
    ],
    resolve: { alias: { catalog: fileURLToPath(new URL('../../src/themes/index.ts', import.meta.url)) } },
    build: {
      write: false,
      minify: false,
      rolldownOptions: { input: 'application', external: /\.css$/, preserveEntrySignatures: 'strict' }
    }
  })
  const output = JSON.stringify(result)

  return [...new Set([...output.matchAll(/web-ui\/themes\/([\w-]+)\.css/g)].map(([, name]) => name))].sort()
}

test('the themes an application does not import stay out of its build', async () => {
  const some = await bundledThemes(`
    import { defineThemes, kittTheme, sandpostTheme } from 'catalog';
    export const own = defineThemes([sandpostTheme, kittTheme]);
  `)
  const all = await bundledThemes(`
    import { defineThemes, sandpostTheme, themes } from 'catalog';
    export const own = defineThemes([sandpostTheme, ...themes]);
  `)

  assert.deepEqual(some, ['kitt', 'sandpost'])
  assert.equal(all.length, themes.length - 1)
})

describe.each(themes.map((theme) => [theme.value, theme] as const))('the %s theme', (value, theme) => {
  const css = [`themes/${value}.css`, separateAccents[value]]
    .map((file) => file ? readFileSync(styles + file, 'utf8') : '')
    .join('\n')
    .replace(/\/\*[\s\S]*?\*\//g, '')

  test('offers the accents its stylesheet has', () => {
    const styled = new Set([...css.matchAll(/\[data-accent='([\w-]+)'\]/g)].map(([, name]) => name))

    assert.deepEqual((theme.accents ?? []).slice(1).map((accent) => accent.value).sort(), [...styled].sort())
  })

  test('is drawn in the scheme it declares', () => {
    for (const accent of theme.accents ?? [undefined]) {
      for (const scheme of ['light', 'dark'] as const) {
        assert.equal(
          tokens(value, scheme, accent?.value).get('color-scheme'),
          drawnScheme(theme, accent, scheme)
        )
      }
    }
  })

  test('has a sample in its own colours', () => {
    const { ground, ink } = { ground: sample(value).get('--sample-ground')!, ink: sample(value).get('--sample-ink')! }
    const schemes = theme.scheme ? [theme.scheme] : (['light', 'dark'] as const)

    for (const scheme of schemes) {
      const values = tokens(value, scheme, theme.accents?.[0]?.value)

      assert.equal(side(ground, scheme), resolve(values, '--background'))
      assert.equal(side(ink, scheme), resolve(values, '--primary'))
    }
  })

  test('has a sample of each accent, in a colour of that accent', () => {
    for (const accent of theme.accents ?? []) {
      const color = sample(value, accent.value).get('--sample-accent')!
      const used = [...tokens(value, 'light', accent.value).values()].join(' ')

      assert.ok(used.includes(color), `${accent.value} does not use ${color}`)
    }
  })
})
