/**
 * Where each primitive is declared: in `primitives.css` only if the base or several themes read it.
 */
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { test } from 'vitest'

const source = fileURLToPath(new URL('../../src', import.meta.url))

/** The files that read or declare primitives, without their comments. */
const files = readdirSync(source, { recursive: true, encoding: 'utf8' })
  .filter((file) => /\.(?:css|ts|vue)$/.test(file))
  .map((file) => ({
    file,
    text: readFileSync(`${source}/${file}`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  }))

/** The files that declare each primitive. */
const declared = new Map<string, string[]>()

/** What reads each primitive: the name of a theme, `sample`, or `base` for everything else. */
const readers = new Map<string, Set<string>>()

/** What a file belongs to. Windows 7 is built on Vista and carries its files, so they are one. */
function ownerOf(file: string): string {
  if (file === 'styles/theme-samples.css') {
    return 'sample'
  }

  // An accent with a stylesheet of its own is part of its theme.
  if (file.startsWith('styles/accents/sandpost-')) {
    return 'sandpost'
  }

  const theme = /^styles\/themes\/(.+?)(?:-chrome)?\.css$/.exec(file)?.[1]

  return !theme || theme === 'north-foundry' ? 'base' : theme.replace('windows-7', 'windows-vista')
}

for (const { file, text } of files) {
  for (const [, name] of text.matchAll(/(--nf-[\w-]+)\s*:/g)) {
    declared.set(name, [...(declared.get(name) ?? []), file])
  }

  for (const [, name] of text.matchAll(/(--nf-[\w-]+)(?![\w-]|\s*:)/g)) {
    readers.set(name, (readers.get(name) ?? new Set()).add(ownerOf(file)))
  }
}

/** Where a primitive belongs, given what reads it. */
function placeOf(name: string): string {
  const owners = readers.get(name) ?? new Set()
  const themes = [...owners].filter((owner) => owner !== 'base' && owner !== 'sample')

  if (owners.has('base') || themes.length > 1) {
    return 'base'
  }

  return owners.has('sample') ? 'sample' : (themes[0] ?? 'nowhere: nothing reads it')
}

test('every primitive is declared once', () => {
  assert.deepEqual([...declared].filter(([, places]) => places.length > 1), [])
})

test('every primitive in use is declared', () => {
  assert.deepEqual([...readers.keys()].filter((name) => !declared.has(name)), [])
})

test('a primitive that only one theme reads is declared with it, and the others are shared', () => {
  const misplaced = [...declared]
    .map(([name, [file]]) => ({ name, declared: ownerOf(file), belongs: placeOf(name) }))
    .filter((primitive) => primitive.declared !== primitive.belongs)

  assert.deepEqual(misplaced, [])
})
