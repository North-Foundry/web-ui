/**
 * Examples built with the Ident theme, from the library's components and the theme's stripes. They
 * fix the theme; the toolbar still switches the colour scheme, from the screen to the poster.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import IdentMail from './IdentMail.vue';

/**
 * Each example fills the canvas.
 */
const meta = {
  title: 'Examples/Ident',
  component: IdentMail,
  parameters: { layout: 'fullscreen' },
  globals: { theme: 'ident' },
} satisfies Meta<typeof IdentMail>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A mailbox that comes on air with its own ident, then opens from the line the picture shuts to. */
export const Mail: Story = {};
