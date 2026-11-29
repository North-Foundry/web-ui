/**
 * Stories for the shadcn-vue breadcrumb on the North Foundry theme.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import BreadcrumbExample from './examples/BreadcrumbExample.vue';
import breadcrumbSource from './examples/BreadcrumbExample.vue?raw';
import BreadcrumbSlashSeparatorExample from './examples/BreadcrumbSlashSeparatorExample.vue';
import breadcrumbSlashSeparatorSource from './examples/BreadcrumbSlashSeparatorExample.vue?raw';

/**
 * A three-step trail ending on the current page, on the scheme picked in the Backgrounds toolbar.
 */
const meta = {
  title: 'Components/Breadcrumb',
  parameters: { controls: { disable: true } },
  /**
   * Renders the standalone example shown in the Code panel.
   */
  render: () => ({
    components: { BreadcrumbExample },
    template: '<div class="p-12"><BreadcrumbExample /></div>',
  }),
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

/** A trail of two links and the current page. */
export const Default: Story = {
  parameters: {
    docs: {
      codePanel: true,
      source: { code: breadcrumbSource, language: 'html', type: 'code' },
    },
  },
};

/** A trail with a slash separator between Workspace and the current page. */
export const SlashSeparator: Story = {
  parameters: {
    docs: {
      codePanel: true,
      source: { code: breadcrumbSlashSeparatorSource, language: 'html', type: 'code' },
    },
  },
  /**
   * Renders the slash separator example shown in the Code panel.
   */
  render: () => ({
    components: { BreadcrumbSlashSeparatorExample },
    template: '<div class="p-12"><BreadcrumbSlashSeparatorExample /></div>',
  }),
};
