/**
 * Stories for the shadcn-vue separator, across a block and between the items of a row.
 *
 * Each theme draws the line its own way, from a dotted rule to an engraved groove, so the overview
 * is the page to compare them.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Bold, Italic, Underline } from '@lucide/vue';

import { Button, Separator } from '@north-foundry/web-ui';

interface SeparatorStoryArgs {
  orientation: 'horizontal' | 'vertical';
  decorative: boolean;
}

const components = { Bold, Button, Italic, Separator, Underline };

/** A heading over a row of links: one line across, two between the links. */
const links = `
  <div class="w-full max-w-sm text-sm">
    <p class="font-medium">North Foundry UI</p>
    <p class="text-muted-foreground">Components for every machine.</p>
    <Separator class="my-4" />
    <div class="flex h-5 items-center gap-4">
      <span>Docs</span>
      <Separator orientation="vertical" />
      <span>Themes</span>
      <Separator orientation="vertical" />
      <span>Source</span>
    </div>
  </div>
`;

/** Settings one above the other, with a line between each and the next. */
const list = `
  <dl class="w-full max-w-sm text-sm">
    <template v-for="([name, value], index) in settings" :key="name">
      <Separator v-if="index > 0" class="my-2" />
      <div class="flex justify-between gap-4">
        <dt>{{ name }}</dt>
        <dd class="text-muted-foreground">{{ value }}</dd>
      </div>
    </template>
  </dl>
`;

/** A toolbar whose vertical line, taking the row's height, sets two groups of buttons apart. */
const toolbar = `
  <div role="toolbar" aria-label="Text style" class="flex w-fit gap-2">
    <Button variant="outline" size="icon" aria-label="Bold"><Bold /></Button>
    <Button variant="outline" size="icon" aria-label="Italic"><Italic /></Button>
    <Button variant="outline" size="icon" aria-label="Underline"><Underline /></Button>
    <Separator orientation="vertical" class="mx-1" :decorative="false" />
    <Button variant="outline">Clear</Button>
  </div>
`;

/** The rows of the settings list. */
const settings = [
  ['Display', '1024 by 768'],
  ['Colours', '16 bit'],
  ['Sound', 'On'],
];

/**
 * One separator, whose direction and role are set from the controls.
 */
const meta = {
  title: 'Components/Separator',
  args: { orientation: 'horizontal', decorative: true },
  argTypes: { orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] } },
  /**
   * Sets the separator between two words, stacked or side by side as its direction asks.
   */
  render: (args) => ({
    components,
    /**
     * Exposes the controls' values to the template.
     */
    setup() {
      return { args };
    },
    template: `
      <div
        class="flex w-64 gap-4 text-sm"
        :class="args.orientation === 'horizontal' ? 'flex-col' : 'flex-row justify-center'"
      >
        <span>Before</span>
        <Separator v-bind="args" />
        <span>After</span>
      </div>
    `,
  }),
} satisfies Meta<SeparatorStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One line between two words. */
export const Playground: Story = {};

/** Lines under a heading, between links, in a list and in a toolbar, on both schemes. */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats the examples in both schemes, so the two can be compared.
   */
  render: () => ({
    components,
    /**
     * Exposes the list's rows and the schemes to the template.
     */
    setup() {
      return { settings, schemes: ['dark', 'paper'] };
    },
    template: `
      <div class="grid min-h-screen md:grid-cols-2">
        <section
          v-for="scheme in schemes"
          :key="scheme"
          :class="scheme"
          class="flex flex-col gap-10 bg-background p-10 text-foreground"
        >
          <p class="label">.{{ scheme }}</p>
          ${links}
          ${list}
          ${toolbar}
        </section>
      </div>
    `,
  }),
};
