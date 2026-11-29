/**
 * Stories for the input group on the North Foundry theme.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import InputGroupButtonsExample from './examples/InputGroupButtonsExample.vue';
import inputGroupButtonsSource from './examples/InputGroupButtonsExample.vue?raw';
import InputGroupComposerExample from './examples/InputGroupComposerExample.vue';
import inputGroupComposerSource from './examples/InputGroupComposerExample.vue?raw';
import InputGroupPassiveAddonsExample from './examples/InputGroupPassiveAddonsExample.vue';
import inputGroupPassiveAddonsSource from './examples/InputGroupPassiveAddonsExample.vue?raw';
import InputGroupSearchExample from './examples/InputGroupSearchExample.vue';
import inputGroupSearchSource from './examples/InputGroupSearchExample.vue?raw';
import InputGroupStatesExample from './examples/InputGroupStatesExample.vue';
import inputGroupStatesSource from './examples/InputGroupStatesExample.vue?raw';

/**
 * Input groups shown as they are used. The group is one field: it draws the border, the surface
 * and every state, while passive addons stay part of it and buttons keep their own states.
 */
const meta = {
  title: 'Components/InputGroup',
  parameters: {
    docs: { codePanel: true },
  },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * Builds the Code panel parameters that show an example's complete source.
 */
function sourceOf(code: string): Story['parameters'] {
  return { docs: { source: { code, language: 'html', type: 'code' } } };
}

/**
 * A search input with a leading icon and a trailing result count. Hovering anywhere on the field
 * strengthens its border; focusing the input rings the whole group.
 */
export const Search: Story = {
  parameters: sourceOf(inputGroupSearchSource),
  /**
   * Renders the search field.
   */
  render: () => ({
    components: { InputGroupSearchExample },
    template: '<div class="w-md max-w-full"><InputGroupSearchExample /></div>',
  }),
};

/**
 * Passive addons: a leading icon, a unit suffix, and a prefix with a suffix. They have no states of
 * their own, and clicking them focuses the input.
 */
export const PassiveAddons: Story = {
  parameters: sourceOf(inputGroupPassiveAddonsSource),
  /**
   * Renders the three passive compositions.
   */
  render: () => ({
    components: { InputGroupPassiveAddonsExample },
    template: '<div class="w-md max-w-full"><InputGroupPassiveAddonsExample /></div>',
  }),
};

/**
 * Interactive addons: a toggle, and a clear button beside an explicit submit button. Each button
 * keeps its own hover and focus ring, and only the field's own focus rings the whole group. Group
 * buttons default to `type="button"`, so only the one marked `type="submit"` submits the form.
 */
export const Buttons: Story = {
  parameters: sourceOf(inputGroupButtonsSource),
  /**
   * Renders the password and search fields.
   */
  render: () => ({
    components: { InputGroupButtonsExample },
    template: '<div class="w-md max-w-full"><InputGroupButtonsExample /></div>',
  }),
};

/**
 * Disabled, invalid and read-only fields. Disabling the input dims the whole group once and stops
 * its hover; buttons need their own `disabled`. `aria-invalid` on the input turns the group's
 * border destructive, through hover and focus, and a message linked with `aria-describedby`
 * states the error in words. A read-only field keeps hover, focus and selection.
 */
export const States: Story = {
  parameters: sourceOf(inputGroupStatesSource),
  /**
   * Renders the three states.
   */
  render: () => ({
    components: { InputGroupStatesExample },
    template: '<div class="w-md max-w-full"><InputGroupStatesExample /></div>',
  }),
};

/**
 * Every composition and state on the dark and paper schemes side by side.
 */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', docs: { codePanel: false } },
  /**
   * Repeats the examples inside each scheme class.
   */
  render: () => ({
    components: {
      InputGroupButtonsExample,
      InputGroupPassiveAddonsExample,
      InputGroupSearchExample,
      InputGroupStatesExample,
    },
    /**
     * Exposes the two scheme names to the comparison template.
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
          class="flex flex-col gap-8 p-6 md:p-10"
        >
          <p class="label">.{{ scheme }}</p>
          <InputGroupSearchExample />
          <InputGroupPassiveAddonsExample />
          <InputGroupButtonsExample />
          <InputGroupStatesExample />
        </section>
      </div>
    `,
  }),
};

/**
 * A growing textarea with a toolbar row and a send button below it.
 */
export const Composer: Story = {
  parameters: {
    layout: 'fullscreen',
    ...sourceOf(inputGroupComposerSource),
  },
  /**
   * Renders the standalone chat composer shown in the Code panel.
   */
  render: () => ({
    components: { InputGroupComposerExample },
    template: '<InputGroupComposerExample />',
  }),
};
