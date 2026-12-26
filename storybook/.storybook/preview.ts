import './preview.css';

import type { Decorator, Preview } from '@storybook/vue3-vite';

import { accentFor, themeFor, themes } from '@north-foundry/web-ui/themes';

/**
 * Backgrounds offered in the toolbar, one per colour scheme of the theme. Both paint the canvas
 * with `--background`, which `withScheme` resolves to the picked scheme's ground.
 */
const backgrounds = {
  dark: { name: 'Dark', value: 'var(--background)' },
  light: { name: 'Paper', value: 'var(--background)' },
};

/**
 * Puts the scheme matching the toolbar background on `<html>`, so the whole canvas switches,
 * including content teleported to `body` such as select lists and dialogs. Without a background
 * the canvas falls back to the dark scheme, the theme's default.
 */
const withScheme: Decorator = (story, context) => {
  const background = context.globals.backgrounds?.value;
  const root = document.documentElement;
  root.classList.toggle('paper', background === 'light');
  root.classList.toggle('dark', background !== 'light');
  return story();
};

/**
 * Puts the theme picked in the toolbar on `<html>` as `data-theme`. North Foundry is the default
 * and needs no attribute; any other theme remaps the semantic tokens under its own selector.
 */
const withTheme: Decorator = (story, context) => {
  const theme = context.globals.theme;
  const root = document.documentElement;
  if (theme && theme !== 'north-foundry') {
    root.dataset.theme = theme;
  } else {
    delete root.dataset.theme;
  }
  return story();
};

/**
 * Puts the accent picked in the toolbar on `<html>` as `data-accent`, for a theme that has any.
 * The menu itself is in `manager.ts`, since it changes with the theme.
 */
const withAccent: Decorator = (story, context) => {
  const accent = accentFor(themeFor(context.globals.theme), context.globals.accent)?.value;
  const root = document.documentElement;
  if (accent) {
    root.dataset.accent = accent;
  } else {
    delete root.dataset.accent;
  }
  return story();
};

/** What each theme follows, beside its name in the toolbar. */
const origins: Record<string, string> = {
  nova: 'after shadcn-vue',
  'pocket-89': '4 tones',
  system: 'after system.css',
  platinum: '1997',
  aqua: '2001',
  'windows-98': 'after 98.css',
  'windows-xp': 'after XP.css',
  'windows-vista': 'after 7.css',
  'windows-7': 'after 7.css',
  'windows-8-1': 'after Aero2',
  'windows-phone': 'Metro',
  kitt: '1982',
};

/** Global settings shared by every story: marks are small, so they read better centred. */
const preview: Preview = {
  decorators: [withScheme, withTheme, withAccent],
  globalTypes: {
    theme: {
      description: 'Theme of the shared UI',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: themes.map(({ value, name }) => ({ value, title: name, right: origins[value] })),
        dynamicTitle: true,
      },
    },
    accent: {
      description: 'Accent of the picked theme, for themes that have any',
    },
  },
  parameters: {
    layout: 'centered',
    backgrounds: { options: backgrounds },
    controls: {
      disableSaveFromUI: true,
    },
  },
  initialGlobals: {
    theme: 'north-foundry',
    accent: '',
    backgrounds: { value: 'dark' },
  },
};

export default preview;
