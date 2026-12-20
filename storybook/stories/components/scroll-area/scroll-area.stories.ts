/**
 * Stories for the shadcn-vue scroll area.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { ScrollArea, ScrollBar } from '@north-foundry/web-ui';

/**
 * Fifty release tags, enough to overflow a short list.
 */
const tags = Array.from({ length: 50 }, (_, index) => `v1.2.0-beta.${50 - index}`);

/**
 * Swatches named after the palette, wide enough together to overflow a narrow strip.
 */
const swatches = ['Graphite', 'Steel', 'Cobalt', 'Paper', 'Copper', 'Brass', 'Titanium', 'Walnut'];

const meta = {
  title: 'Components/ScrollArea',
  component: ScrollArea,
} satisfies Meta<typeof ScrollArea>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A list of tags that scrolls vertically, and a strip of swatches that scrolls sideways. */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats both scroll areas in the dark and paper schemes.
   */
  render: () => ({
    components: { ScrollArea, ScrollBar },
    /**
     * Exposes the scheme names and the sample content to the template.
     */
    setup() {
      return { schemes: ['dark', 'paper'], tags, swatches };
    },
    template: `
      <div class="grid min-h-dvh md:grid-cols-2">
        <section
          v-for="scheme in schemes"
          :key="scheme"
          :class="scheme"
          class="flex flex-col gap-8 p-6 md:p-10"
        >
          <p class="label">.{{ scheme }}</p>
          <ScrollArea class="h-72 w-48 rounded-md border">
            <div class="p-4">
              <h4 class="mb-4 text-sm leading-none font-medium">Tags</h4>
              <template v-for="tag in tags" :key="tag">
                <div class="text-sm">{{ tag }}</div>
                <div class="my-2 h-px bg-border" />
              </template>
            </div>
          </ScrollArea>
          <ScrollArea class="w-72 rounded-md border whitespace-nowrap">
            <div class="flex w-max gap-4 p-4">
              <figure v-for="swatch in swatches" :key="swatch" class="shrink-0">
                <div class="size-24 rounded-md bg-muted" />
                <figcaption class="pt-2 text-xs text-muted-foreground">{{ swatch }}</figcaption>
              </figure>
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </section>
      </div>
    `,
  }),
};
