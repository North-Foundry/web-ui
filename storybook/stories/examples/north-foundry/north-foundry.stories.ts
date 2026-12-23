/**
 * Examples built with the default North Foundry theme, only from the library's components and its
 * tokens. They fix the theme; the toolbar still switches the colour scheme.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import LedgerlineApp from './LedgerlineApp.vue';

/**
 * Each example fills the canvas.
 */
const meta = {
  title: 'Examples/North Foundry',
  component: LedgerlineApp,
  parameters: { layout: 'fullscreen' },
  globals: { theme: 'north-foundry' },
} satisfies Meta<typeof LedgerlineApp>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A small ledger: accounts, a balance over time, entries to match and a form for a new one. */
export const Ledgerline: Story = {};
