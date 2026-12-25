/**
 * Stories for the draggable and the places it lands on.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import FeedTheCat from './examples/FeedTheCat.vue';
import LaunchSite from './examples/LaunchSite.vue';

/**
 * A cat to feed. It takes what it likes and sends vegetables back.
 */
const meta = {
  title: 'Components/Draggable',
  component: FeedTheCat,
  args: { count: 1, disabled: false },
  argTypes: {
    count: { control: { type: 'number', min: 1 } },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof FeedTheCat>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Payloads to load into rockets. Each rocket takes only what it can lift, cold ones need a
 * refrigerated hold, and picked payloads travel together.
 */
export const LaunchDay: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { LaunchSite },
    template: '<LaunchSite />',
  }),
};

/**
 * The smallest use: one place, and food that it takes or sends back. The cat opens its mouth through
 * `data-drop-over`, and a count beside the pointer says how many things travel together.
 */
export const Simple: Story = {};
