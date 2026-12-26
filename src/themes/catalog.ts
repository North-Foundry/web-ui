import type { Theme } from './theme';

/**
 * Every theme of the package, in the order menus show them: North Foundry's own, the default first,
 * then Apple's systems, Windows and the devices, each group from the oldest to the newest. The
 * stylesheets are imported by their published names, so an application's bundler gives each a file
 * of its own, fetched when it is picked.
 */
export const themes: readonly Theme[] = [
  { value: 'north-foundry', name: 'North Foundry' },
  {
    value: 'sandpost',
    name: 'Sandpost',
    load: () => import('@north-foundry/web-ui/themes/sandpost.css'),
  },
  {
    value: 'new-york',
    name: 'New York',
    accents: [
      { value: 'neutral', name: 'Neutral' },
      { value: 'stone', name: 'Stone' },
      { value: 'zinc', name: 'Zinc' },
      { value: 'mauve', name: 'Mauve' },
      { value: 'olive', name: 'Olive' },
      { value: 'mist', name: 'Mist' },
      { value: 'taupe', name: 'Taupe' },
    ],
    load: () => import('@north-foundry/web-ui/themes/new-york.css'),
  },
  {
    value: 'system',
    name: 'System',
    load: () => import('@north-foundry/web-ui/themes/system.css'),
  },
  {
    value: 'platinum',
    name: 'Platinum',
    load: () => import('@north-foundry/web-ui/themes/platinum.css'),
  },
  {
    value: 'aqua',
    name: 'Aqua',
    load: () => import('@north-foundry/web-ui/themes/aqua.css'),
  },
  {
    value: 'windows-98',
    name: 'Windows 98',
    load: () => import('@north-foundry/web-ui/themes/windows-98.css'),
  },
  {
    value: 'windows-xp',
    name: 'Windows XP',
    load: () => import('@north-foundry/web-ui/themes/windows-xp.css'),
  },
  {
    value: 'windows-vista',
    name: 'Windows Vista',
    load: () => import('@north-foundry/web-ui/themes/windows-vista.css'),
  },
  {
    value: 'windows-7',
    name: 'Windows 7',
    load: () => import('@north-foundry/web-ui/themes/windows-7.css'),
  },
  {
    value: 'windows-phone',
    name: 'Windows Phone',
    load: () => import('@north-foundry/web-ui/themes/windows-phone.css'),
  },
  {
    value: 'windows-8-1',
    name: 'Windows 8.1',
    load: () => import('@north-foundry/web-ui/themes/windows-8-1.css'),
  },
  {
    value: 'valentine',
    name: 'Valentine',
    load: () => import('@north-foundry/web-ui/themes/valentine.css'),
  },
  {
    value: 'divisumma',
    name: 'Divisumma 18',
    load: () => import('@north-foundry/web-ui/themes/divisumma.css'),
  },
  {
    value: 'teletext',
    name: 'Teletext',
    load: () => import('@north-foundry/web-ui/themes/teletext.css'),
  },
  {
    value: 'ident',
    name: 'Ident',
    load: () => import('@north-foundry/web-ui/themes/ident.css'),
  },
  {
    value: 'kitt',
    name: 'KITT',
    scheme: 'dark',
    load: () => import('@north-foundry/web-ui/themes/kitt.css'),
  },
  {
    value: 'pocket-89',
    name: 'Pocket 89',
    accents: [
      { value: 'green', name: 'Green' },
      { value: 'grey', name: 'Grey' },
      { value: 'teal', name: 'Teal' },
    ],
    load: () => import('@north-foundry/web-ui/themes/pocket-89.css'),
  },
  {
    value: 'minidisc',
    name: 'MiniDisc',
    accents: [
      { value: 'silver', name: 'Silver', scheme: 'light' },
      { value: 'titanium', name: 'Titanium', scheme: 'dark' },
      { value: 'ice-blue', name: 'Ice Blue', scheme: 'light' },
    ],
    schemes: false,
    load: () => import('@north-foundry/web-ui/themes/minidisc.css'),
  },
];

/**
 * Finds a theme by its `data-theme` value; an unknown one gives the default.
 */
export function themeFor(value: unknown): Theme {
  return themes.find((theme) => theme.value === value) ?? themes[0]!;
}
