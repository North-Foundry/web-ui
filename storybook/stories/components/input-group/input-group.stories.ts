/**
 * Stories for the input group on the North Foundry theme.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import InputGroupComposerExample from './examples/InputGroupComposerExample.vue';
import inputGroupComposerSource from './examples/InputGroupComposerExample.vue?raw';
import InputGroupSearchExample from './examples/InputGroupSearchExample.vue';
import inputGroupSearchSource from './examples/InputGroupSearchExample.vue?raw';

/**
 * Input groups shown as they are used: a search field and a message composer.
 */
const meta = {
  title: 'Components/InputGroup',
  parameters: {
    docs: { codePanel: true },
  },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * A search input with a leading icon and a trailing result count.
 */
export const Search: Story = {
  parameters: {
    docs: {
      source: { code: inputGroupSearchSource, language: 'html', type: 'code' },
    },
  },
  /**
   * Renders the search field.
   */
  render: () => ({
    components: { InputGroupSearchExample },
    template: '<InputGroupSearchExample />',
  }),
};

/**
 * A growing textarea with a toolbar row and a send button below it.
 */
export const Composer: Story = {
  parameters: {
    layout: 'fullscreen',
    docs: {
      source: { code: inputGroupComposerSource, language: 'html', type: 'code' },
    },
  },
  /**
   * Renders the standalone chat composer shown in the Code panel.
   */
  render: () => ({
    components: { InputGroupComposerExample },
    template: '<InputGroupComposerExample />',
  }),
};
