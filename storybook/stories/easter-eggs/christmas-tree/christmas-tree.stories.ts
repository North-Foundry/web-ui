import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { useArgs } from 'storybook/preview-api';
import { ChristmasTree, christmasTreeDefaults, type ChristmasTreeProps } from '@north-foundry/web-ui/christmas-tree';

const meta = {
  title: 'Easter Eggs/Christmas Tree',
  component: ChristmasTree,
  parameters: { layout: 'fullscreen' },
  args: { ...christmasTreeDefaults },
  argTypes: {
    duration: { name: 'Loop duration (seconds)', control: { type: 'range', min: 1, max: 20, step: 0.5 } },
    frameRate: { name: 'Frame rate', control: { type: 'range', min: 4, max: 60, step: 1 } },
    paused: { name: 'Paused', control: 'boolean' },
    size: { name: 'Maximum width (px)', control: { type: 'range', min: 160, max: 800, step: 8 } },
    ditherOrder: { name: 'Bayer matrix order', control: 'inline-radio', options: [1, 2, 3, 4] },
    shimmer: { name: 'Shimmer intensity', control: { type: 'range', min: 0, max: 2, step: 0.05 } },
    snowflakes: { name: 'Snowflake count', control: { type: 'range', min: 0, max: 200, step: 1 } },
  },
} satisfies Meta<typeof ChristmasTree>;

export default meta;

export const Animated: StoryObj<typeof meta> = {
  /**
   * Mirrors changes from the preview's playback button back to the Controls panel.
   */
  render: (args: ChristmasTreeProps) => {
    const [, updateArgs] = useArgs<ChristmasTreeProps>();

    return {
      components: { ChristmasTree },
      /**
       * Makes Storybook's reactive arguments available to the preview.
       */
      setup() {
        return { args, updateArgs };
      },
      template: `
        <main class="flex min-h-svh flex-col items-center justify-center bg-background p-4">
          <ChristmasTree
            v-bind="args"
            style="width: min(100%, max(13rem, (100svh - 5.5rem) * 13 / 14))"
            @update:paused="updateArgs({ paused: $event })"
          />
        </main>
      `,
    };
  },
};
