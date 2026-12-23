/**
 * Stories for the shadcn-vue accordion: questions that open one at a time, and settings whose
 * sections open on their own.
 *
 * Each theme draws it after a list of its own, from Explorer's task groups to the phone's expander,
 * so the overview is the page to compare them.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Checkbox,
  Label,
} from '@north-foundry/web-ui';

interface AccordionStoryArgs {
  type: 'single' | 'multiple';
  collapsible: boolean;
  disabled: boolean;
}

const components = {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Checkbox,
  Label,
};

/** The questions and their answers. */
const questions = [
  {
    value: 'shipping',
    title: 'When will my prints ship?',
    text: 'Orders leave the studio within three working days. You get a tracking link by email.',
  },
  {
    value: 'returns',
    title: 'Can I send something back?',
    text: 'Yes, within thirty days, as long as the print is unframed and in its tube.',
  },
  {
    value: 'paper',
    title: 'Which paper do you use, and does it last as long as the inks printed on it?',
    text: 'A cotton paper of 310 grams, free of acid. Kept out of the sun, both outlive us.',
  },
];

/** The questions as items of an accordion. */
const items = `
  <AccordionItem v-for="item in questions" :key="item.value" :value="item.value">
    <AccordionTrigger>{{ item.title }}</AccordionTrigger>
    <AccordionContent>{{ item.text }}</AccordionContent>
  </AccordionItem>
`;

/** Settings: two sections open together, with controls inside, and one that cannot be opened. */
const settings = `
  <Accordion type="multiple" :default-value="['sound', 'display']">
    <AccordionItem value="sound">
      <AccordionTrigger>Sound</AccordionTrigger>
      <AccordionContent class="flex flex-col gap-2">
        <div class="flex items-center gap-2">
          <Checkbox :id="scheme + '-startup'" :default-value="true" />
          <Label :for="scheme + '-startup'">Play a sound at startup</Label>
        </div>
        <div class="flex items-center gap-2">
          <Checkbox :id="scheme + '-alerts'" />
          <Label :for="scheme + '-alerts'">Mute alerts</Label>
        </div>
      </AccordionContent>
    </AccordionItem>
    <AccordionItem value="display">
      <AccordionTrigger>Display</AccordionTrigger>
      <AccordionContent>1024 by 768, 16 bit colour.</AccordionContent>
    </AccordionItem>
    <AccordionItem value="network" disabled>
      <AccordionTrigger>Network</AccordionTrigger>
      <AccordionContent>Not connected.</AccordionContent>
    </AccordionItem>
  </Accordion>
`;

/**
 * One accordion, whose way of opening is set from the controls.
 */
const meta = {
  title: 'Components/Accordion',
  args: { type: 'single', collapsible: true, disabled: false },
  argTypes: { type: { control: 'inline-radio', options: ['single', 'multiple'] } },
  /**
   * Starts afresh when the type changes, since one open section and a list of them do not mix.
   */
  render: (args) => ({
    components,
    /**
     * Exposes the controls' values and the questions to the template.
     */
    setup() {
      return { args, questions };
    },
    template: `
      <div class="w-96 max-w-full">
        <Accordion
          v-bind="args"
          :key="args.type"
          :default-value="args.type === 'single' ? 'shipping' : ['shipping']"
        >
          ${items}
        </Accordion>
      </div>
    `,
  }),
} satisfies Meta<AccordionStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Three questions, the first one open. */
export const Playground: Story = {};

/** Questions that open one at a time and settings that open together, on both schemes. */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats the examples in both schemes, so the two can be compared.
   */
  render: () => ({
    components,
    /**
     * Exposes the questions and the schemes to the template.
     */
    setup() {
      return { questions, schemes: ['dark', 'paper'] };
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
          <Accordion type="single" collapsible default-value="shipping" class="max-w-md">
            ${items}
          </Accordion>
          <div class="max-w-md">${settings}</div>
        </section>
      </div>
    `,
  }),
};
