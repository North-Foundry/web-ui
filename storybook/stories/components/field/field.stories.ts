/**
 * Stories for the field family: field sets, field groups and fields, on every theme.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import FieldChoiceCardsExample from './examples/FieldChoiceCardsExample.vue';
import fieldChoiceCardsSource from './examples/FieldChoiceCardsExample.vue?raw';
import FieldChoicesExample from './examples/FieldChoicesExample.vue';
import fieldChoicesSource from './examples/FieldChoicesExample.vue?raw';
import FieldResponsiveExample from './examples/FieldResponsiveExample.vue';
import fieldResponsiveSource from './examples/FieldResponsiveExample.vue?raw';
import FieldSetFormExample from './examples/FieldSetFormExample.vue';
import fieldSetFormSource from './examples/FieldSetFormExample.vue?raw';
import FieldStatesExample from './examples/FieldStatesExample.vue';
import fieldStatesSource from './examples/FieldStatesExample.vue?raw';

/**
 * Fields shown as they are used. A field set groups fields under a legend; on North Foundry it is
 * an open column, and the Windows XP theme draws it as a group box with the legend set into its
 * edge.
 */
const meta = {
  title: 'Components/Field',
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
 * A form of two field sets, each with a legend and a description, separated by a rule, with text
 * fields, a drop-down, a check box and a textarea.
 */
export const FieldSetForm: Story = {
  parameters: sourceOf(fieldSetFormSource),
  /**
   * Renders the address form.
   */
  render: () => ({
    components: { FieldSetFormExample },
    template: '<div class="w-md max-w-full"><FieldSetFormExample /></div>',
  }),
};

/**
 * Check boxes and switches beside their labels. A legend with the `label` variant captions a short
 * group, and `data-slot="checkbox-group"` packs its rows tighter.
 */
export const Choices: Story = {
  parameters: sourceOf(fieldChoicesSource),
  /**
   * Renders the newsletter and notification sets.
   */
  render: () => ({
    components: { FieldChoicesExample },
    template: '<div class="w-md max-w-full"><FieldChoicesExample /></div>',
  }),
};

/**
 * A field label wrapped around a whole field becomes a choice card, highlighted once its radio is
 * checked.
 */
export const ChoiceCards: Story = {
  parameters: sourceOf(fieldChoiceCardsSource),
  /**
   * Renders the print quality cards.
   */
  render: () => ({
    components: { FieldChoiceCardsExample },
    template: '<div class="w-md max-w-full"><FieldChoiceCardsExample /></div>',
  }),
};

/**
 * Invalid and disabled fields. `data-invalid` colours the field's text and `FieldError` states the
 * error, from its slot or from a list of `errors`. A disabled field set disables every control
 * inside, and `data-disabled` dims the labels with them.
 */
export const States: Story = {
  parameters: sourceOf(fieldStatesSource),
  /**
   * Renders the invalid and disabled sets.
   */
  render: () => ({
    components: { FieldStatesExample },
    template: '<div class="w-md max-w-full"><FieldStatesExample /></div>',
  }),
};

/**
 * Responsive fields put their label above the control in a narrow group and beside it once the
 * group is wide enough, with plain and captioned separators between them.
 */
export const Responsive: Story = {
  parameters: sourceOf(fieldResponsiveSource),
  /**
   * Renders the profile set.
   */
  render: () => ({
    components: { FieldResponsiveExample },
    template: '<div class="w-2xl max-w-full"><FieldResponsiveExample /></div>',
  }),
};

/**
 * Every composition on the dark and paper schemes side by side.
 */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', docs: { codePanel: false } },
  /**
   * Repeats the examples inside each scheme class.
   */
  render: () => ({
    components: {
      FieldChoiceCardsExample,
      FieldChoicesExample,
      FieldSetFormExample,
      FieldStatesExample,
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
          class="flex flex-col gap-10 bg-background p-6 text-foreground md:p-10"
        >
          <p class="label">.{{ scheme }}</p>
          <FieldSetFormExample />
          <FieldChoicesExample />
          <FieldChoiceCardsExample />
          <FieldStatesExample />
        </section>
      </div>
    `,
  }),
};
