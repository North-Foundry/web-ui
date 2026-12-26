/**
 * Stories for the movement of one element as it appears and disappears.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import type { MotionEffect } from '@north-foundry/web-ui';

import MotionPlayground from './MotionPlayground.vue';
import MotionShowcase from './MotionShowcase.vue';

const effects: MotionEffect[] = [
  'slide-start',
  'slide-end',
  'turn-start',
  'turn-end',
  'near',
  'far',
  'dither-start',
  'dither-end',
  'tube-near',
  'tube-far',
];

interface MotionStoryArgs {
  enter: MotionEffect;
  leave: MotionEffect;
}

/**
 * A record's cover that leaves its disc and comes back.
 */
const meta = {
  title: 'Components/Motion',
  args: { enter: 'dither-end', leave: 'turn-start' },
  argTypes: {
    enter: { control: 'select', options: effects, description: 'Where the element comes from.' },
    leave: { control: 'select', options: effects, description: 'Where the element goes to.' },
  },
  parameters: { layout: 'fullscreen' },
  /**
   * Passes the two effects to the cover.
   */
  render: (args) => ({
    components: { MotionPlayground },
    /**
     * Exposes the story args to the template.
     */
    setup() {
      return { args };
    },
    template: '<MotionPlayground v-bind="args" />',
  }),
} satisfies Meta<MotionStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One cover and any two effects: a new choice plays at once. */
export const Playground: Story = {};

/** Every effect with its name, played by pressing its cover. */
export const Showcase: Story = {
  parameters: { controls: { disable: true } },
  render: () => MotionShowcase,
};
