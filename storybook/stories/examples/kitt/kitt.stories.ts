/**
 * Examples built with the KITT theme, only from the library's components and the theme's
 * enclosure, glass, segment and scanner hooks. They fix the theme; the toolbar still switches the
 * colour scheme.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import KittDiagnostics from './KittDiagnostics.vue';

/**
 * Each example fills the canvas.
 */
const meta = {
  title: 'Examples/KITT',
  component: KittDiagnostics,
  parameters: { layout: 'fullscreen' },
  globals: { theme: 'kitt' },
} satisfies Meta<typeof KittDiagnostics>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A system diagnostics desk: controls, instruments, a table of modules and a log. */
export const Diagnostics: Story = {};
