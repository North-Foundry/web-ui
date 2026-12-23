import './preview.css';

import type { Decorator, Preview } from '@storybook/vue3-vite';

import { accentFor } from './accents';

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
  const accent = accentFor(context.globals.theme, context.globals.accent);
  const root = document.documentElement;
  if (accent) {
    root.dataset.accent = accent;
  } else {
    delete root.dataset.accent;
  }
  return story();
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
        items: [
          { value: 'north-foundry', title: 'North Foundry' },
          { value: 'system', title: 'System', right: 'after system.css' },
          { value: 'pocket-89', title: 'Pocket 89', right: '4 tones' },
          { value: 'windows-98', title: 'Windows 98', right: 'after 98.css' },
          { value: 'windows-xp', title: 'Windows XP', right: 'after XP.css' },
          { value: 'windows-vista', title: 'Windows Vista', right: 'after 7.css' },
          { value: 'windows-7', title: 'Windows 7', right: 'after 7.css' },
          { value: 'windows-8-1', title: 'Windows 8.1', right: 'after Aero2' },
          { value: 'windows-phone', title: 'Windows Phone', right: 'Metro' },
          { value: 'minidisc', title: 'MiniDisc' },
          { value: 'kitt', title: 'KITT', right: '1982' },
        ],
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
