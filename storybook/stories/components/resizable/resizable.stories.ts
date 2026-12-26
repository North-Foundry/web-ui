/**
 * Stories for the shadcn-vue resizable: panels resized from the line between them, plain or with a
 * grip.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import ResizableExample from './examples/ResizableExample.vue';
import resizableSource from './examples/ResizableExample.vue?raw';
import ResizableNestedExample from './examples/ResizableNestedExample.vue';
import nestedSource from './examples/ResizableNestedExample.vue?raw';
import ResizableVerticalExample from './examples/ResizableVerticalExample.vue';
import verticalSource from './examples/ResizableVerticalExample.vue?raw';
import ResizableWithHandleExample from './examples/ResizableWithHandleExample.vue';
import withHandleSource from './examples/ResizableWithHandleExample.vue?raw';

/**
 * Panels in a frame that sets their size, on the scheme picked in the Backgrounds toolbar.
 */
const meta = {
  title: 'Components/Resizable',
  parameters: { controls: { disable: true } },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

/** Two panels with a plain line between them. */
export const Default: Story = {
  parameters: {
    docs: {
      codePanel: true,
      source: { code: resizableSource, language: 'html', type: 'code' },
    },
  },
  /**
   * Renders the plain line example shown in the Code panel.
   */
  render: () => ({
    components: { ResizableExample },
    template: '<div class="p-12"><ResizableExample /></div>',
  }),
};

/** Two panels with a grip on the line, which shows that it can be dragged. */
export const WithHandle: Story = {
  parameters: {
    docs: {
      codePanel: true,
      source: { code: withHandleSource, language: 'html', type: 'code' },
    },
  },
  /**
   * Renders the grip example shown in the Code panel.
   */
  render: () => ({
    components: { ResizableWithHandleExample },
    template: '<div class="p-12"><ResizableWithHandleExample /></div>',
  }),
};

/** Two panels one above the other. */
export const Vertical: Story = {
  parameters: {
    docs: {
      codePanel: true,
      source: { code: verticalSource, language: 'html', type: 'code' },
    },
  },
  /**
   * Renders the stacked panels example shown in the Code panel.
   */
  render: () => ({
    components: { ResizableVerticalExample },
    template: '<div class="p-12"><ResizableVerticalExample /></div>',
  }),
};

/** A collapsible panel beside a second group, as in a mail client. */
export const Nested: Story = {
  parameters: {
    docs: {
      codePanel: true,
      source: { code: nestedSource, language: 'html', type: 'code' },
    },
  },
  /**
   * Renders the nested groups example shown in the Code panel.
   */
  render: () => ({
    components: { ResizableNestedExample },
    template: '<div class="p-12"><ResizableNestedExample /></div>',
  }),
};
