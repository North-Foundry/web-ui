import type { Meta, StoryObj } from '@storybook/vue3-vite'

import ThemeTokens from './ThemeTokens.vue'

/**
 * The colours of the theme picked in the toolbar, read from its stylesheets: the primitives it uses,
 * its own first, then every token in both schemes, with those that only this theme has.
 */
const meta = {
  title: 'Theme/Tokens',
  component: ThemeTokens,
  parameters: { layout: 'fullscreen' }
} satisfies Meta<typeof ThemeTokens>

export default meta

type Story = StoryObj<typeof meta>

/** The theme's primitives, then both colour schemes with the same semantic tokens. */
export const Tokens: Story = {}
