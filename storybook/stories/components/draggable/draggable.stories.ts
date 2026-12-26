/**
 * Stories for the draggable and the places it lands on.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import type { SoftLanding } from '@north-foundry/web-ui';

import LaunchSite from './examples/LaunchSite.vue';
import TaskBoard from './examples/TaskBoard.vue';

/**
 * Tasks to drag between the columns of a board, one of which takes only two.
 */
const meta = {
  title: 'Components/Draggable',
  component: TaskBoard,
  args: { disabled: false, softLanding: true },
  argTypes: {
    disabled: { control: 'boolean' },
    softLanding: { control: 'boolean' },
  },
} satisfies Meta<typeof TaskBoard>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Payloads to load into rockets. Each rocket takes only what it can lift, cold ones need a
 * refrigerated hold, and picked payloads travel together. A payload changes size on its way, so here
 * the effect of the landing shows.
 */
export const LaunchDay: StoryObj<Required<SoftLanding>> = {
  args: { effect: 'fade', duration: 160 },
  argTypes: {
    effect: { control: 'inline-radio', options: ['fade', 'morph', 'none'] },
    duration: { control: { type: 'range', min: 0, max: 1000, step: 20 } },
  },
  parameters: { controls: { include: ['effect', 'duration'] } },
  render: (args) => ({
    components: { LaunchSite },
    setup: () => ({ args }),
    template: '<LaunchSite :soft-landing="{ effect: args.effect, duration: args.duration }" />',
  }),
};

/**
 * A task board: tasks to drag between columns, one of which has a limit and sends back what exceeds
 * it. Each task's menu does the same without a mouse.
 */
export const Simple: Story = {};
