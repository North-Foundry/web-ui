/**
 * Stories for views that take each other's place.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import { Card, CardContent, type ViewStackAnimation } from '@north-foundry/web-ui';

import RecordShelf from './RecordShelf.vue';
import ViewStackShowcase from './ViewStackShowcase.vue';

interface ViewStackStoryArgs {
  animation: ViewStackAnimation;
}

/**
 * A shelf of records: a cover opens the record, and a song opens from there.
 */
const meta = {
  title: 'Components/ViewStack',
  args: { animation: 'cube' },
  argTypes: {
    animation: { control: 'inline-radio', options: ['slide', 'depth', 'cube', 'dither', 'tube'] },
  },
  /**
   * Puts the shelf in the middle of the screen.
   */
  render: (args) => ({
    components: { Card, CardContent, RecordShelf },
    /**
     * Exposes the story args to the template.
     */
    setup() {
      return { args };
    },
    template: `
      <div class="grid min-h-dvh place-items-center p-6">
        <Card class="w-full max-w-sm">
          <CardContent><RecordShelf :animation="args.animation" /></CardContent>
        </Card>
      </div>
    `,
  }),
} satisfies Meta<ViewStackStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Three levels to go down and back up, with the animation as a control. */
export const Playground: Story = { parameters: { layout: 'fullscreen' } };

/** An archive, a task in steps and a secret, each with the animation that suits it. */
export const Showcase: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  render: () => ViewStackShowcase,
};
