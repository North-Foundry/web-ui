import './preview.css'

import type { Decorator, Preview } from '@storybook/vue3-vite'

import { accentFor, themeFor, themes } from '@north-foundry/web-ui/themes'

/**
 * Backgrounds offered in the toolbar, one per colour scheme of the theme. Both paint the canvas
 * with `--background`, which `withScheme` resolves to the picked scheme's ground.
 */
const backgrounds = {
  dark: { name: 'Dark', value: 'var(--background)' },
  light: { name: 'Paper', value: 'var(--background)' }
}

/**
 * Puts the scheme matching the toolbar background on `<html>`, so the whole canvas switches,
 * including content teleported to `body` such as select lists and dialogs. Without a background
 * the canvas falls back to the dark scheme, the theme's default.
 */
const withScheme: Decorator = (story, context) => {
  const { backgrounds } = context.globals as { backgrounds?: { value?: string } }
  const background = backgrounds?.value
  const root = document.documentElement
  root.classList.toggle('paper', background === 'light')
  root.classList.toggle('dark', background !== 'light')
  return story()
}

/**
 * Puts the theme picked in the toolbar on `<html>` as `data-theme`. North Foundry is the default
 * and needs no attribute; any other theme remaps the semantic tokens under its own selector.
 */
const withTheme: Decorator = (story, context) => {
  const { theme } = context.globals as { theme?: string }
  const root = document.documentElement
  if (theme && theme !== 'north-foundry') {
    root.dataset.theme = theme
  }
  else {
    delete root.dataset.theme
  }
  return story()
}

/**
 * Puts the accent picked in the toolbar on `<html>` as `data-accent`, for a theme that has any.
 * The menu itself is in `manager.ts`, since it changes with the theme.
 */
const withAccent: Decorator = (story, context) => {
  const accent = accentFor(themeFor(context.globals.theme), context.globals.accent)?.value
  const root = document.documentElement
  if (accent) {
    root.dataset.accent = accent
  }
  else {
    delete root.dataset.accent
  }
  return story()
}

/**
 * The group of each theme, where NF is North Foundry, and the year of what it follows, beside its name
 * in the toolbar, whose menu has no headings. The devices without a family show the year alone. The
 * order is the catalog's.
 */
const groups: Record<string, string> = {
  'north-foundry': 'NF',
  sandpost: 'NF',
  'new-york': 'NF',
  system: 'Apple 1984',
  platinum: 'Apple 1997',
  aqua: 'Apple 2001',
  'windows-98': 'MS 1998',
  'windows-xp': 'MS 2001',
  'windows-vista': 'MS 2007',
  'windows-7': 'MS 2009',
  'windows-phone': 'MS 2012',
  'windows-8-1': 'MS 2013',
  valentine: 'Olivetti 1969',
  divisumma: 'Olivetti 1973',
  teletext: 'TV 1974',
  ident: 'TV 1984',
  kitt: '1982',
  'pocket-89': '1989',
  minidisc: '1997'
}

/** Global settings shared by every story: marks are small, so they read better centred. */
const preview: Preview = {
  decorators: [withScheme, withTheme, withAccent],
  globalTypes: {
    theme: {
      description: 'Theme of the shared UI',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: themes.map(({ value, name }) => ({ value, title: name, right: groups[value] })),
        dynamicTitle: true
      }
    },
    accent: {
      description: 'Accent of the picked theme, for themes that have any'
    }
  },
  parameters: {
    layout: 'centered',
    backgrounds: { options: backgrounds },
    controls: {
      disableSaveFromUI: true
    }
  },
  initialGlobals: {
    theme: 'north-foundry',
    accent: '',
    backgrounds: { value: 'dark' }
  }
}

export default preview
