/**
 * Stories for the toggle group: joined buttons that stay down once pressed, to choose one option or
 * several.
 *
 * The chosen button must stand out from the others in every theme, so the overview is the page to
 * compare how each of them holds it down.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Bold, Italic, Monitor, Moon, Sun, Underline } from '@lucide/vue';
import { ref } from 'vue';

import { ToggleGroup, ToggleGroupItem } from '@north-foundry/web-ui';

interface ToggleGroupStoryArgs {
  orientation: 'horizontal' | 'vertical';
  size: 'xs' | 'sm' | 'default' | 'lg';
  type: 'single' | 'multiple';
  disabled: boolean;
}

const components = {
  Bold,
  Italic,
  Monitor,
  Moon,
  Sun,
  ToggleGroup,
  ToggleGroupItem,
  Underline,
};

/**
 * One group for each step of the control scale, with one item chosen.
 */
const sizes = `
  <div class="flex flex-wrap items-center gap-3">
    <ToggleGroup
      v-for="size in ['xs', 'sm', 'default', 'lg']"
      :key="size"
      type="single"
      default-value="all"
      :size="size"
      :aria-label="'Messages, ' + size"
    >
      <ToggleGroupItem value="all">All</ToggleGroupItem>
      <ToggleGroupItem value="unread">Unread</ToggleGroupItem>
    </ToggleGroup>
  </div>
`;

/**
 * Icons with any number chosen, icons beside text, and one item out of use.
 */
const icons = `
  <div class="flex flex-wrap items-center gap-3">
    <ToggleGroup type="multiple" size="icon" :default-value="['bold', 'italic']" aria-label="Style">
      <ToggleGroupItem value="bold" aria-label="Bold"><Bold /></ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label="Italic"><Italic /></ToggleGroupItem>
      <ToggleGroupItem value="underline" aria-label="Underline"><Underline /></ToggleGroupItem>
    </ToggleGroup>
    <ToggleGroup type="single" default-value="dark" aria-label="Appearance">
      <ToggleGroupItem value="light"><Sun />Light</ToggleGroupItem>
      <ToggleGroupItem value="dark"><Moon />Dark</ToggleGroupItem>
      <ToggleGroupItem value="system" disabled><Monitor />System</ToggleGroupItem>
    </ToggleGroup>
  </div>
`;

/**
 * A whole group out of use, and one that runs down the page.
 */
const states = `
  <div class="flex flex-wrap items-start gap-3">
    <ToggleGroup type="single" default-value="week" disabled aria-label="Period, disabled">
      <ToggleGroupItem value="day">Day</ToggleGroupItem>
      <ToggleGroupItem value="week">Week</ToggleGroupItem>
      <ToggleGroupItem value="month">Month</ToggleGroupItem>
    </ToggleGroup>
    <ToggleGroup type="single" default-value="week" orientation="vertical" aria-label="Period">
      <ToggleGroupItem value="day">Day</ToggleGroupItem>
      <ToggleGroupItem value="week">Week</ToggleGroupItem>
      <ToggleGroupItem value="month">Month</ToggleGroupItem>
    </ToggleGroup>
  </div>
`;

/**
 * Three items, with the group's options as controls.
 */
const meta = {
  title: 'Components/ToggleGroup',
  args: {
    type: 'single',
    orientation: 'horizontal',
    size: 'default',
    disabled: false,
  },
  argTypes: {
    type: { control: 'inline-radio', options: ['single', 'multiple'] },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    size: { control: 'inline-radio', options: ['xs', 'sm', 'default', 'lg'] },
    disabled: { control: 'boolean' },
  },
  /**
   * Renders one group from the controls, started again when its type changes.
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
      <ToggleGroup
        :key="args.type + args.orientation"
        :type="args.type"
        :orientation="args.orientation"
        :size="args.size"
        :disabled="args.disabled"
        aria-label="Period"
      >
        <ToggleGroupItem value="day">Day</ToggleGroupItem>
        <ToggleGroupItem value="week">Week</ToggleGroupItem>
        <ToggleGroupItem value="month">Month</ToggleGroupItem>
      </ToggleGroup>
    `,
  }),
} satisfies Meta<ToggleGroupStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * One group with its options as controls.
 */
export const Playground: Story = {};

/**
 * A filter that always keeps one option: pressing the chosen one again changes nothing.
 */
export const AlwaysOne: Story = {
  parameters: { controls: { disable: true } },
  /**
   * Renders the filter and the value it holds.
   */
  render: () => ({
    components,
    /**
     * Keeps the last option when the group asks to clear it.
     */
    setup() {
      const filter = ref('all');

      /**
       * Takes a new option and ignores an empty one.
       */
      function choose(value: unknown): void {
        if (typeof value === 'string' && value) {
          filter.value = value;
        }
      }

      return { choose, filter };
    },
    template: `
      <ToggleGroup
        type="single"
        size="sm"
        :model-value="filter"
        aria-label="Messages"
        @update:model-value="choose"
      >
        <ToggleGroupItem value="all">All</ToggleGroupItem>
        <ToggleGroupItem value="unread">Unread</ToggleGroupItem>
      </ToggleGroup>
    `,
  }),
};

/**
 * Every composition on the dark and paper schemes side by side.
 */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats the compositions inside each scheme class.
   */
  render: () => ({
    components,
    /**
     * Exposes the two scheme names to the comparison template.
     */
    setup() {
      return { schemes: ['dark', 'paper'] };
    },
    template: `
      <div class="grid min-h-dvh md:grid-cols-2">
        <section
          v-for="id in schemes"
          :key="id"
          :class="id"
          class="flex flex-col gap-6 bg-background p-6 text-foreground"
        >
          <p class="label">.{{ id }}</p>
          ${sizes}
          ${icons}
          ${states}
        </section>
      </div>
    `,
  }),
};
