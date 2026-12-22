/**
 * Examples built with the MiniDisc theme, only from the library's components and the theme's LCD
 * and seven-segment hooks. They fix the theme but not its accent, which the toolbar's Accent menu
 * switches between Silver, Titanium and Ice Blue.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import MiniDiscPlayer from './MiniDiscPlayer.vue';

/**
 * Each example fills the canvas.
 */
const meta = {
  title: 'Examples/MiniDisc',
  component: MiniDiscPlayer,
  parameters: { layout: 'fullscreen' },
  globals: { theme: 'minidisc' },
} satisfies Meta<typeof MiniDiscPlayer>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A portable recorder's control surface: display, transport keys, volume, tracks and sound. */
export const Player: Story = {};
