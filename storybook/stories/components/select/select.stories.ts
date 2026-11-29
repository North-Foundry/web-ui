/**
 * Stories for the shadcn-vue select on the North Foundry theme.
 *
 * The list is teleported to `body`, so these stories also check that it keeps the scheme of the
 * band its trigger sits in.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import SelectOverviewExample from './examples/SelectOverviewExample.vue';
import selectOverviewSource from './examples/SelectOverviewExample.vue?raw';
import SelectPlaygroundExample from './examples/SelectPlaygroundExample.vue';
import selectPlaygroundSource from './examples/SelectPlaygroundExample.vue?raw';
import SelectScrollSpeedExample from './examples/SelectScrollSpeedExample.vue';
import selectScrollSpeedSource from './examples/SelectScrollSpeedExample.vue?raw';

interface SelectStoryArgs {
  size: 'default' | 'sm';
  placeholder: string;
  disabled: boolean;
  invalid: boolean;
  scrollSpeedFactor: number;
}

/**
 * A single select with its trigger props as controls, on the scheme picked in the Backgrounds
 * toolbar.
 */
const meta = {
  title: 'Components/Select',
  args: {
    size: 'default',
    placeholder: 'Choose a material',
    disabled: false,
    invalid: false,
    scrollSpeedFactor: 0.25,
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['default', 'sm'] },
    placeholder: { control: 'text' },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
    scrollSpeedFactor: {
      control: { type: 'number', min: 0, max: 2, step: 0.05 },
      description: 'Arrow scrolling multiplier. Defaults to 0.25; 1 restores the original speed and 0 stops scrolling.',
    },
  },
  parameters: {
    docs: { codePanel: true },
  },
  /**
   * Passes the controls to the standalone example shown in the Code panel.
   */
  render: (args) => ({
    components: { SelectPlaygroundExample },
    /**
     * Exposes the story args to the example.
     */
    setup() {
      return { args };
    },
    template: '<SelectPlaygroundExample v-bind="args" />',
  }),
} satisfies Meta<SelectStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One select, with its trigger props as controls. */
export const Playground: Story = {
  parameters: {
    docs: {
      source: { code: selectPlaygroundSource, language: 'html', type: 'code' },
    },
  },
};

/** Adjusts the scroll speed of the long list's up and down arrows. */
export const ScrollSpeed: Story = {
  args: { scrollSpeedFactor: 0.25 },
  parameters: {
    controls: { include: ['scrollSpeedFactor'] },
    docs: {
      source: { code: selectScrollSpeedSource, language: 'html', type: 'code' },
    },
  },
  /**
   * Passes the scroll multiplier to the long-list example.
   */
  render: (args) => ({
    components: { SelectScrollSpeedExample },
    /**
     * Exposes the story args to the example.
     */
    setup() {
      return { args };
    },
    template: '<SelectScrollSpeedExample v-bind="args" />',
  }),
};

/**
 * Sizes, groups with labels, a disabled item, a long list and the invalid and disabled states, on
 * the dark scheme and on paper side by side.
 */
export const Overview: Story = {
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      source: { code: selectOverviewSource, language: 'html', type: 'code' },
    },
  },
  /**
   * Renders the complete overview shown in the Code panel.
   */
  render: () => ({
    components: { SelectOverviewExample },
    template: '<SelectOverviewExample />',
  }),
};
