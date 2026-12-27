import type { Meta, StoryObj } from '@storybook/vue3-vite'

import ThemePalette from './ThemePalette.vue'

/**
 * The theme picked in the toolbar as a whole, to judge how its colours, faces and shapes hold
 * together, in the scheme picked in the Backgrounds toolbar.
 */
const meta = {
  title: 'Theme/Palette',
  component: ThemePalette,
  parameters: { layout: 'fullscreen' }
} satisfies Meta<typeof ThemePalette>

export default meta

type Story = StoryObj<typeof meta>

/** The theme on one card: its name, its main colours and the components that wear them. */
export const Palette: Story = {}
