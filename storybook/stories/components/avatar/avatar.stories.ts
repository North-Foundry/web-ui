/**
 * Stories for the avatar on the North Foundry theme.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import AvatarOverviewExample from './examples/AvatarOverviewExample.vue';
import avatarOverviewSource from './examples/AvatarOverviewExample.vue?raw';
import AvatarPlaygroundExample from './examples/AvatarPlaygroundExample.vue';
import avatarPlaygroundSource from './examples/AvatarPlaygroundExample.vue?raw';

interface AvatarStoryArgs {
  name: string;
  src: string;
  size: 'sm' | 'md' | 'lg';
  labelled: boolean;
}

/**
 * A single avatar with its props as controls; clear `src` to see the initials fallback.
 */
const meta = {
  title: 'Components/Avatar',
  args: {
    name: 'Ada Lovelace',
    src: '',
    size: 'md',
    labelled: true,
  },
  argTypes: {
    name: { control: 'text' },
    src: { control: 'text', description: 'Picture URL; empty shows the initials.' },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    labelled: { control: 'boolean', description: 'Exposes the name to assistive technology.' },
  },
  parameters: {
    docs: { codePanel: true },
  },
  /**
   * Passes the controls to the standalone example shown in the Code panel.
   */
  render: (args) => ({
    components: { AvatarPlaygroundExample },
    /**
     * Exposes the story args to the example.
     */
    setup() {
      return { args };
    },
    template: '<AvatarPlaygroundExample v-bind="args" />',
  }),
} satisfies Meta<AvatarStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One avatar, with its props as controls. */
export const Playground: Story = {
  parameters: {
    docs: {
      source: { code: avatarPlaygroundSource, language: 'html', type: 'code' },
    },
  },
};

/** Every size, with names and an email, on the dark scheme and on paper side by side. */
export const Overview: Story = {
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      source: { code: avatarOverviewSource, language: 'html', type: 'code' },
    },
  },
  /**
   * Renders the complete overview shown in the Code panel.
   */
  render: () => ({
    components: { AvatarOverviewExample },
    template: '<AvatarOverviewExample />',
  }),
};
