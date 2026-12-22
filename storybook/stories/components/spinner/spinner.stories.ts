/**
 * Stories for the spinner, the busy indicator the Windows Vista theme draws as Windows 7's busy
 * ring.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { Button, Spinner, type SpinnerVariants } from '@north-foundry/web-ui';

interface SpinnerStoryArgs {
  size: NonNullable<SpinnerVariants['size']>;
  label: string;
}

/**
 * One spinner with its size and label as controls, on the scheme picked in the Backgrounds
 * toolbar.
 */
const meta = {
  title: 'Components/Spinner',
  args: {
    size: 'md',
    label: 'Loading',
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['xs', 'sm', 'md', 'lg'] },
    label: { control: 'text' },
  },
  /**
   * Shows the spinner beside a line of text, as it sits in a page.
   */
  render: (args) => ({
    components: { Spinner },
    /**
     * Exposes the controls to the template.
     */
    setup() {
      return { args };
    },
    template: `
      <div class="flex items-center gap-2 text-control">
        <Spinner :size="args.size" :label="args.label" />
        <span aria-hidden="true">{{ args.label }}…</span>
      </div>
    `,
  }),
} satisfies Meta<SpinnerStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One spinner with its size and label as controls. */
export const Playground: Story = {};

/** Every size, inside buttons and enlarged, on dark and paper. */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats the samples in both schemes.
   */
  render: () => ({
    components: { Button, Spinner },
    /**
     * Exposes the scheme names and the size steps to the template.
     */
    setup() {
      return { schemes: ['dark', 'paper'], sizes: ['xs', 'sm', 'md', 'lg'] };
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
          <div class="flex items-end gap-6">
            <div v-for="size in sizes" :key="size" class="grid justify-items-center gap-2">
              <Spinner :size="size" />
              <span class="label">{{ size }}</span>
            </div>
          </div>
          <div class="flex flex-wrap gap-3">
            <Button disabled>
              <Spinner label="Saving" />
              Saving…
            </Button>
            <Button variant="outline" disabled>
              <Spinner label="Searching" />
              Searching…
            </Button>
          </div>
          <div class="flex items-center gap-6">
            <Spinner class="size-12" />
            <Spinner class="size-24" />
          </div>
        </section>
      </div>
    `,
  }),
};
