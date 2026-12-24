/**
 * Stories for the shadcn-vue skeleton on the North Foundry theme.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { Skeleton } from '@north-foundry/web-ui';

interface SkeletonStoryArgs {
  width: number;
  height: number;
  round: boolean;
}

/**
 * A single skeleton with every story control, on the scheme picked in the Backgrounds toolbar.
 */
const meta = {
  title: 'Components/Skeleton',
  args: { width: 240, height: 16, round: false },
  argTypes: {
    width: { control: { type: 'range', min: 16, max: 400 } },
    height: { control: { type: 'range', min: 4, max: 200 } },
    round: { control: 'boolean' },
  },
  /**
   * Shows the skeleton at the size of the controls.
   */
  render: (args) => ({
    components: { Skeleton },
    /**
     * Exposes the story args to the template.
     */
    setup() {
      return { args };
    },
    template: `
      <div class="p-6">
        <Skeleton
          :class="args.round && 'rounded-full'"
          :style="{ width: args.width + 'px', height: args.height + 'px' }"
        />
      </div>
    `,
  }),
} satisfies Meta<SkeletonStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One skeleton, with size and shape controls. */
export const Playground: Story = {};

/**
 * The loading states skeletons are made for, beside what takes their place, on both schemes.
 */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats the examples in both schemes so they can be compared side by side.
   */
  render: () => ({
    components: { Skeleton },
    /**
     * Exposes the schemes and the loaded messages to the template.
     */
    setup() {
      const messages = [
        { from: 'elena', subject: 'Re: Friday design review', date: 'Oct 3' },
        { from: 'billing', subject: 'Invoice NF-2026-031', date: 'Oct 2' },
      ];
      return { schemes: ['dark', 'paper'], messages };
    },
    template: `
      <div class="grid md:grid-cols-2">
        <section
          v-for="scheme in schemes"
          :key="scheme"
          :class="scheme"
          class="flex min-w-0 flex-col gap-4 p-6 md:p-10"
        >
          <h2 class="text-title capitalize">{{ scheme }}</h2>

          <h3 class="font-medium">A list, loading and loaded</h3>
          <div class="rounded-md border border-border">
            <div role="status" aria-label="Loading messages">
              <div v-for="index in 2" :key="index" class="flex flex-col gap-2 border-b border-border px-4 py-3">
                <div class="flex justify-between gap-6"><Skeleton class="h-3.5 w-1/3" /><Skeleton class="h-3 w-10" /></div>
                <Skeleton class="h-3 w-4/5" />
              </div>
            </div>
            <div
              v-for="message in messages"
              :key="message.from"
              class="border-b border-border px-4 py-2 text-control last:border-b-0"
            >
              <div class="flex justify-between gap-6"><b class="font-medium">{{ message.from }}</b><span class="text-caption text-muted-foreground">{{ message.date }}</span></div>
              {{ message.subject }}
            </div>
          </div>

          <h3 class="font-medium">A person</h3>
          <div role="status" aria-label="Loading person" class="flex items-center gap-3">
            <Skeleton class="size-10 rounded-full" />
            <div class="flex flex-1 flex-col gap-2"><Skeleton class="h-3.5 w-1/3" /><Skeleton class="h-3 w-1/2" /></div>
          </div>

          <h3 class="font-medium">Rows of a table</h3>
          <div role="status" aria-label="Loading table" class="flex flex-col gap-2">
            <Skeleton v-for="index in 3" :key="index" class="h-12 w-full" />
          </div>

          <h3 class="font-medium">On a card</h3>
          <div role="status" aria-label="Loading card" class="flex flex-col gap-3 rounded-md border border-border bg-card p-4">
            <Skeleton class="h-5 w-1/2" />
            <Skeleton class="h-24 w-full" />
          </div>
        </section>
      </div>
    `,
  }),
};
