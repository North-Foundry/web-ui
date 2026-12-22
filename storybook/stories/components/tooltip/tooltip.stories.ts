/**
 * Stories for the shadcn-vue tooltip, which the Windows XP and Vista themes draw as Windows' own.
 *
 * The label is teleported to `body`, so these stories also check that it keeps the scheme of the
 * band its trigger sits in.
 */
import { Bold, Italic, Underline } from '@lucide/vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import {
  Button,
  Icon,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@north-foundry/web-ui';

interface TooltipStoryArgs {
  label: string;
  side: 'top' | 'right' | 'bottom' | 'left';
  align: 'start' | 'center' | 'end';
}

const components = { Button, Icon, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger };

/**
 * One button with a tooltip, its text and placement as controls, on the scheme picked in the
 * Backgrounds toolbar.
 */
const meta = {
  title: 'Components/Tooltip',
  args: {
    label: 'Save the document',
    side: 'top',
    align: 'center',
  },
  argTypes: {
    label: { control: 'text' },
    side: { control: 'inline-radio', options: ['top', 'right', 'bottom', 'left'] },
    align: { control: 'inline-radio', options: ['start', 'center', 'end'] },
  },
  /**
   * Centres the button so the tooltip has room on every side.
   */
  render: (args) => ({
    components,
    /**
     * Exposes the controls to the template.
     */
    setup() {
      return { args };
    },
    template: `
      <div class="grid min-h-64 place-items-center p-12">
        <Tooltip>
          <TooltipTrigger as-child>
            <Button variant="outline">Save</Button>
          </TooltipTrigger>
          <TooltipContent :side="args.side" :align="args.align">{{ args.label }}</TooltipContent>
        </Tooltip>
      </div>
    `,
  }),
} satisfies Meta<TooltipStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One tooltip with its text and placement as controls. */
export const Playground: Story = {};

/** An open tooltip on dark and on paper, beside a toolbar whose buttons share one delay. */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats the samples in both schemes.
   */
  render: () => ({
    components,
    /**
     * Exposes the scheme names and the toolbar's buttons to the template.
     */
    setup() {
      return {
        schemes: ['dark', 'paper'],
        tools: [
          { label: 'Bold (Ctrl+B)', icon: Bold },
          { label: 'Italic (Ctrl+I)', icon: Italic },
          { label: 'Underline (Ctrl+U)', icon: Underline },
        ],
      };
    },
    template: `
      <div class="grid min-h-dvh md:grid-cols-2">
        <section
          v-for="scheme in schemes"
          :key="scheme"
          :class="scheme"
          class="flex flex-col gap-16 p-6 md:p-10"
        >
          <p class="label">.{{ scheme }}</p>
          <Tooltip default-open>
            <TooltipTrigger as-child>
              <Button variant="outline" class="self-start">Open file</Button>
            </TooltipTrigger>
            <TooltipContent side="right">Opens a document from your computer</TooltipContent>
          </Tooltip>
          <TooltipProvider :delay-duration="500">
            <div class="flex gap-1">
              <Tooltip v-for="tool in tools" :key="tool.label">
                <TooltipTrigger as-child>
                  <Button variant="ghost" size="icon-sm" :aria-label="tool.label">
                    <Icon :icon="tool.icon" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">{{ tool.label }}</TooltipContent>
              </Tooltip>
            </div>
          </TooltipProvider>
        </section>
      </div>
    `,
  }),
};
