# Getting started

The package needs Vue 3.5 and Tailwind CSS 4.3 or newer.

```bash
npm install @north-foundry/web-ui vue tailwindcss
```

It ships as JavaScript modules, for a bundler such as Vite. Set up
[Tailwind for your bundler](https://tailwindcss.com/docs/installation) first.

## Components

```vue
<script setup lang="ts">
import { Button } from '@north-foundry/web-ui'
</script>

<template>
  <Button>Save</Button>
</template>
```

Every component also has a path of its own, named as its folder: `@north-foundry/web-ui/button`,
`@north-foundry/web-ui/data-table`. A bundler keeps only what you use from either; the path also spares
the development server from reading the rest.

### The code editor

`CodeEditor` is built on CodeMirror 6, which only the applications that use it install:

```bash
npm install @codemirror/autocomplete @codemirror/commands @codemirror/language @codemirror/lint @codemirror/state @codemirror/view @lezer/highlight
```

It is only at its own path, `@north-foundry/web-ui/code-editor`: the main entry leaves it out. The
language and its completions are CodeMirror extensions, passed in `extensions`.

## Styles

The stylesheet goes after Tailwind's.

| Import | What it holds |
| --- | --- |
| `styles.css` | Every component and every theme. |
| `base.css` | Every component, in the North Foundry theme only. |
| `core.css` | The North Foundry theme, without the classes of any component. |
| `button.css`, `data-table.css`, … | The classes one component needs, on top of `core.css`. |
| `themes/kitt.css`, … | One more theme, on top of `base.css` or `core.css`. |
| `accents/sandpost-bold.css` | The Bold accent of the Sandpost theme, on top of `themes/sandpost.css`. Only for Sandpost's website: applications do not use it. |
| `tokens.css` | The tokens and fonts of every theme, without Tailwind. |
| `fonts/sandpost/redaction-35.css`, … | One font family of a theme, as `fonts/<theme>/<font>.css`, without tokens or Tailwind. |

To start with everything:

```css
@import 'tailwindcss';
@import '@north-foundry/web-ui/styles.css';
```

To ship only the classes of the components you use, name each of them:

```css
@import 'tailwindcss';
@import '@north-foundry/web-ui/core.css';
@import '@north-foundry/web-ui/button.css';
@import '@north-foundry/web-ui/dialog.css';
```

## Themes

Set `data-theme` on `<html>` to change theme, such as `data-theme="windows-98"`. Without it the page
is in the North Foundry theme.

A page is light. Put the class `dark` on `<html>` for the dark scheme; `dark` and `light` also work on any
element inside it, which then has colours of its own.

Every font a theme uses comes with it, so the page asks no font service for one.

To let people choose, `@north-foundry/web-ui/themes` lists the themes with their names, accents and
schemes. Each one but the default has a `load` that brings its stylesheet when it is picked:

```ts
import { accentFor, themeFor } from '@north-foundry/web-ui/themes'

const theme = themeFor('new-york')
await theme.load?.()
document.documentElement.dataset.theme = theme.value
document.documentElement.dataset.accent = accentFor(theme, 'stone')?.value ?? ''
```

### Choose the themes and their order

An application decides which themes it offers. `defineThemes` takes them in the order of its menu,
and the first is the default, also for a stored choice that is no longer offered:

```ts
import {
  defineThemes,
  northFoundryTheme,
  sandpostTheme,
  windows98Theme
} from '@north-foundry/web-ui/themes'

export const { themes, themeFor } = defineThemes([
  sandpostTheme,
  northFoundryTheme,
  windows98Theme
])
```

The themes it does not import stay out of its build, stylesheets and fonts included. To offer them
all with one on top, put it before the whole list: a theme that is there twice keeps its first place.

```ts
import { defineThemes, sandpostTheme, themes as everyTheme } from '@north-foundry/web-ui/themes'

export const { themes, themeFor } = defineThemes([sandpostTheme, ...everyTheme])
```

Sandpost's `bold` accent is only for its website. An application that offers Sandpost leaves it out:

```ts
defineThemes([{ ...sandpostTheme, accents: undefined }, northFoundryTheme])
```

A default other than North Foundry has a stylesheet too, so await its `load` before the first paint.

An element with `data-theme-sample="new-york"` has that theme's colours in `--sample-ground` and
`--sample-ink`, before its stylesheet is loaded; `data-accent-sample` adds `--sample-accent`.
