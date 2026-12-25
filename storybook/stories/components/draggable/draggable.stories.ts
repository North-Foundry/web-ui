/**
 * Stories for the draggable and the places it lands on.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import LaunchSite from './examples/LaunchSite.vue';
import TaskBoard from './examples/TaskBoard.vue';

/**
 * Tasks to drag between the columns of a board, one of which takes only two.
 */
const meta = {
  title: 'Components/Draggable',
  component: TaskBoard,
  args: { disabled: false },
  argTypes: {
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof TaskBoard>;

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
 * A task board: tasks to drag between columns, one of which has a limit and sends back what exceeds
 * it. Each task's menu does the same without a mouse.
 */
export const Simple: Story = {};
