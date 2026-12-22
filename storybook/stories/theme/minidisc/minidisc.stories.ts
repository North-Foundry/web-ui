/**
 * A demonstration of the MiniDisc theme: a portable recorder's control surface built only from
 * the library's components, with the theme's LCD and seven-segment hooks for the display.
 *
 * One story per accent, each fixing the theme and its accent: Silver, Titanium and Ice Blue.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import MiniDiscPlayer from './MiniDiscPlayer.vue';

/**
 * The recorder fills the canvas.
 */
const meta = {
  title: 'Theme/MiniDisc Player',
  component: MiniDiscPlayer,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof MiniDiscPlayer>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Silver: brushed aluminium, a reflective green LCD and cobalt-blue keys. */
export const Silver: Story = {
  globals: { theme: 'minidisc', accent: 'silver' },
};

/** Titanium: a dark gunmetal enclosure, an amber LCD and warm orange indicators. */
export const Titanium: Story = {
  globals: { theme: 'minidisc', accent: 'titanium' },
};

/** Ice Blue: pale blue anodised aluminium, a cool blue backlit LCD and deep blue indicators. */
export const IceBlue: Story = {
  name: 'Ice Blue',
  globals: { theme: 'minidisc', accent: 'ice-blue' },
};
