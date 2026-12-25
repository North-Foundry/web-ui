/**
 * Stories for the draggable and the places it lands on.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import Files from './examples/Files.vue';
import LaunchSite from './examples/LaunchSite.vue';

/**
 * Files to drag into a folder that takes them and an archive that sends them back.
 */
const meta = {
  title: 'Components/Draggable',
  component: Files,
  args: { count: 1, disabled: false },
  argTypes: {
    count: { control: { type: 'number', min: 1 } },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof Files>;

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
 * The smallest use: files, a folder that takes them and an archive that sends them back. A count
 * beside the pointer says how many things travel together.
 */
export const Simple: Story = {};
