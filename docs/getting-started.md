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
import { Button } from '@north-foundry/web-ui';
</script>

<template>
  <Button>Save</Button>
</template>
```

Every component also has a path of its own, named as its folder: `@north-foundry/web-ui/button`,
`@north-foundry/web-ui/data-table`. A bundler keeps only what you use from either; the path also spares
the development server from reading the rest.

## Styles

The stylesheet goes after Tailwind's.

| Import | What it holds |
| --- | --- |
| `styles.css` | Every component and every theme. |
| `base.css` | Every component, in the North Foundry theme only. |
| `core.css` | The North Foundry theme, without the classes of any component. |
| `button.css`, `data-table.css`, … | The classes one component needs, on top of `core.css`. |
| `themes/kitt.css`, … | One more theme, on top of `base.css` or `core.css`. |
| `tokens.css` | The tokens and fonts of every theme, without Tailwind. |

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

Every font a theme uses comes with it, so the page asks no font service for one.

To let people choose, `@north-foundry/web-ui/themes` lists the themes with their names, accents and
schemes. Each one but the default has a `load` that brings its stylesheet when it is picked:

```ts
import { accentFor, themeFor } from '@north-foundry/web-ui/themes';

const theme = themeFor('nova');
await theme.load?.();
document.documentElement.dataset.theme = theme.value;
document.documentElement.dataset.accent = accentFor(theme, 'stone')?.value ?? '';
```

An element with `data-theme-sample="nova"` has that theme's colours in `--sample-ground` and
`--sample-ink`, before its stylesheet is loaded; `data-accent-sample` adds `--sample-accent`.
