/**
 * Stories for the pagination: a known number of pages, and only previous and next.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';

import { Pagination, type PaginationMessageCode, provideUiI18n } from '@north-foundry/web-ui';

/**
 * The words of the pagination, as an application would keep them.
 */
const messages: Record<PaginationMessageCode, string> = {
  'pagination.label': 'Pages',
  'pagination.previous': 'Previous page',
  'pagination.next': 'Next page',
  'pagination.page': 'Page',
  'pagination.count': 'of {pageCount}',
};

/**
 * Gives the pagination its words and holds the pages of the stories.
 */
function setup() {
  provideUiI18n({
    translate: (code, params) =>
      (messages as Record<string, string>)[code]?.replace('{pageCount}', String(params.pageCount)) ?? code,
  });
  return { few: ref(2), many: ref(1280), open: ref(1), schemes: ['dark', 'paper'] };
}

const examples = `
  <Pagination v-model:page="few" :page-count="4" />
  <Pagination v-model:page="many" :page-count="2400" />
  <Pagination v-model:page="open" :has-next="open < 5" />
`;

const meta = {
  title: 'Components/Pagination',
  parameters: { controls: { disable: true } },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * Few pages, many pages, and a number of pages that nobody knows.
 */
export const Playground: Story = {
  render: () => ({
    components: { Pagination },
    setup,
    template: `<div class="flex flex-col items-start gap-8">${examples}</div>`,
  }),
};

/**
 * The same on both schemes.
 */
export const Overview: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    components: { Pagination },
    setup,
    template: `
      <div class="grid min-h-screen md:grid-cols-2">
        <section
          v-for="scheme in schemes"
          :key="scheme"
          :class="scheme"
          class="flex flex-col items-start gap-8 bg-background p-10 text-foreground"
        >
          <p class="font-mono text-caption text-muted-foreground">.{{ scheme }}</p>
          ${examples}
        </section>
      </div>
    `,
  }),
};
