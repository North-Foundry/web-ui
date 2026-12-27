import type { Theme } from './theme'

/*
 * Each theme is a constant of its own, so an application that imports only some of them leaves the
 * stylesheets and fonts of the others out of its build. The stylesheets are imported by their
 * published names, so its bundler gives each a file of its own, fetched when it is picked.
 */

/** The default look, which is part of `base.css` and so has no stylesheet of its own to load. */
export const northFoundryTheme: Theme = { value: 'north-foundry', name: 'North Foundry' }

/**
 * Its `bold` accent is only for Sandpost's website: an application that offers this theme leaves it out
 * of its list. Its stylesheet is apart, in `accents/sandpost-bold.css`, so `load` does not bring it.
 */
export const sandpostTheme: Theme = {
  value: 'sandpost',
  name: 'Sandpost',
  accents: [
    { value: 'default', name: 'Default' },
    { value: 'bold', name: 'Bold (website only)' }
  ],
  load: () => import('@north-foundry/web-ui/themes/sandpost.css')
}

export const newYorkTheme: Theme = {
  value: 'new-york',
  name: 'New York',
  accents: [
    { value: 'neutral', name: 'Neutral' },
    { value: 'stone', name: 'Stone' },
    { value: 'zinc', name: 'Zinc' },
    { value: 'mauve', name: 'Mauve' },
    { value: 'olive', name: 'Olive' },
    { value: 'mist', name: 'Mist' },
    { value: 'taupe', name: 'Taupe' }
  ],
  load: () => import('@north-foundry/web-ui/themes/new-york.css')
}

export const systemTheme: Theme = {
  value: 'system',
  name: 'System',
  load: () => import('@north-foundry/web-ui/themes/system.css')
}

export const platinumTheme: Theme = {
  value: 'platinum',
  name: 'Platinum',
  load: () => import('@north-foundry/web-ui/themes/platinum.css')
}

export const aquaTheme: Theme = {
  value: 'aqua',
  name: 'Aqua',
  load: () => import('@north-foundry/web-ui/themes/aqua.css')
}

export const windows98Theme: Theme = {
  value: 'windows-98',
  name: 'Windows 98',
  load: () => import('@north-foundry/web-ui/themes/windows-98.css')
}

export const windowsXpTheme: Theme = {
  value: 'windows-xp',
  name: 'Windows XP',
  load: () => import('@north-foundry/web-ui/themes/windows-xp.css')
}

export const windowsVistaTheme: Theme = {
  value: 'windows-vista',
  name: 'Windows Vista',
  load: () => import('@north-foundry/web-ui/themes/windows-vista.css')
}

export const windows7Theme: Theme = {
  value: 'windows-7',
  name: 'Windows 7',
  load: () => import('@north-foundry/web-ui/themes/windows-7.css')
}

export const windowsPhoneTheme: Theme = {
  value: 'windows-phone',
  name: 'Windows Phone',
  load: () => import('@north-foundry/web-ui/themes/windows-phone.css')
}

export const windows81Theme: Theme = {
  value: 'windows-8-1',
  name: 'Windows 8.1',
  load: () => import('@north-foundry/web-ui/themes/windows-8-1.css')
}

export const valentineTheme: Theme = {
  value: 'valentine',
  name: 'Valentine',
  load: () => import('@north-foundry/web-ui/themes/valentine.css')
}

export const divisummaTheme: Theme = {
  value: 'divisumma',
  name: 'Divisumma 18',
  load: () => import('@north-foundry/web-ui/themes/divisumma.css')
}

export const teletextTheme: Theme = {
  value: 'teletext',
  name: 'Teletext',
  load: () => import('@north-foundry/web-ui/themes/teletext.css')
}

export const identTheme: Theme = {
  value: 'ident',
  name: 'Ident',
  load: () => import('@north-foundry/web-ui/themes/ident.css')
}

export const kittTheme: Theme = {
  value: 'kitt',
  name: 'KITT',
  scheme: 'dark',
  load: () => import('@north-foundry/web-ui/themes/kitt.css')
}

export const pocket89Theme: Theme = {
  value: 'pocket-89',
  name: 'Pocket 89',
  accents: [
    { value: 'green', name: 'Green' },
    { value: 'grey', name: 'Grey' },
    { value: 'teal', name: 'Teal' }
  ],
  load: () => import('@north-foundry/web-ui/themes/pocket-89.css')
}

export const minidiscTheme: Theme = {
  value: 'minidisc',
  name: 'MiniDisc',
  accents: [
    { value: 'silver', name: 'Silver', scheme: 'light' },
    { value: 'titanium', name: 'Titanium', scheme: 'dark' },
    { value: 'ice-blue', name: 'Ice Blue', scheme: 'light' }
  ],
  schemes: false,
  load: () => import('@north-foundry/web-ui/themes/minidisc.css')
}

/**
 * Every theme of the package, in the package's own order: North Foundry's own, the default first,
 * then Apple's systems, Windows and the devices, each group from the oldest to the newest. An
 * application with an order or a choice of its own passes a list to `defineThemes` instead.
 */
export const themes = [
  northFoundryTheme,
  sandpostTheme,
  newYorkTheme,
  systemTheme,
  platinumTheme,
  aquaTheme,
  windows98Theme,
  windowsXpTheme,
  windowsVistaTheme,
  windows7Theme,
  windowsPhoneTheme,
  windows81Theme,
  valentineTheme,
  divisummaTheme,
  teletextTheme,
  identTheme,
  kittTheme,
  pocket89Theme,
  minidiscTheme
] as const satisfies readonly Theme[]

/**
 * Finds a theme of the package by its `data-theme` value; an unknown one gives the default.
 */
export function themeFor(value: unknown): Theme {
  return themes.find((theme) => theme.value === value) ?? northFoundryTheme
}
