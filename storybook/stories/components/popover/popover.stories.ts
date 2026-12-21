/**
 * Stories for the shadcn-vue popover, a floating panel opened from a control.
 *
 * The panel is teleported to `body`, so these stories also check that it keeps the scheme of the
 * band its trigger sits in.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import {
  Button,
  Input,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@north-foundry/web-ui';

interface PopoverStoryArgs {
  side: 'top' | 'right' | 'bottom' | 'left';
  align: 'start' | 'center' | 'end';
}

const components = { Button, Input, Label, Popover, PopoverContent, PopoverTrigger };

/**
 * The panel's content: a heading, a line of help and a small form for a frame's size.
 */
const dimensions = `
  <div class="grid gap-4">
    <div class="grid gap-1.5">
      <h4 class="font-medium leading-none">Dimensions</h4>
      <p class="text-sm text-muted-foreground">Set the size of the frame.</p>
    </div>
    <div class="grid gap-2">
      <div class="grid grid-cols-3 items-center gap-4">
        <Label :for="id + '-width'">Width</Label>
        <Input :id="id + '-width'" default-value="100%" class="col-span-2" />
      </div>
      <div class="grid grid-cols-3 items-center gap-4">
        <Label :for="id + '-height'">Height</Label>
        <Input :id="id + '-height'" default-value="25px" class="col-span-2" />
      </div>
    </div>
  </div>
`;

/**
 * One button opening a popover, its placement as controls, on the scheme picked in the
 * Backgrounds toolbar.
 */
const meta = {
  title: 'Components/Popover',
  args: {
    side: 'bottom',
    align: 'center',
  },
  argTypes: {
    side: { control: 'inline-radio', options: ['top', 'right', 'bottom', 'left'] },
    align: { control: 'inline-radio', options: ['start', 'center', 'end'] },
  },
  /**
   * Centres the button so the panel has room on every side.
   */
  render: (args) => ({
    components,
    /**
     * Exposes the controls and the fields' id prefix to the template.
     */
    setup() {
      return { args, id: 'playground' };
    },
    template: `
      <div class="grid min-h-112 place-items-center p-12">
        <Popover>
          <PopoverTrigger as-child>
            <Button variant="outline">Open popover</Button>
          </PopoverTrigger>
          <PopoverContent :side="args.side" :align="args.align">${dimensions}</PopoverContent>
        </Popover>
      </div>
    `,
  }),
} satisfies Meta<PopoverStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One popover with its placement as controls. */
export const Playground: Story = {};

/** An open popover on dark and on paper. */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats the sample in both schemes.
   */
  render: () => ({
    components,
    /**
     * Exposes the scheme names to the template.
     */
    setup() {
      return { schemes: ['dark', 'paper'] };
    },
    template: `
      <div class="grid min-h-dvh md:grid-cols-2">
        <section
          v-for="scheme in schemes"
          :key="scheme"
          :class="scheme"
          class="flex flex-col gap-6 p-6 md:p-10"
        >
          <p class="label">.{{ scheme }}</p>
          <Popover default-open>
            <PopoverTrigger as-child>
              <Button variant="outline" class="self-start">Dimensions</Button>
            </PopoverTrigger>
            <PopoverContent side="bottom" align="start">
              ${dimensions.replaceAll('id +', 'scheme +')}
            </PopoverContent>
          </Popover>
        </section>
      </div>
    `,
  }),
};
