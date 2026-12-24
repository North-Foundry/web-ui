/**
 * Stories for the choice card on the North Foundry theme.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';

import {
  Badge,
  ChoiceCard,
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  Input,
  RadioGroup,
} from '@north-foundry/web-ui';

interface ChoiceCardStoryArgs {
  title: string;
  description: string;
  disabled: boolean;
}

const parts = { ChoiceCard, RadioGroup };
const fields = { Badge, Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet, Input };

/**
 * Two choice cards, the first with its text and state as controls, on the scheme picked in the
 * Backgrounds toolbar.
 */
const meta = {
  title: 'Components/ChoiceCard',
  args: {
    title: 'Mirror',
    description: 'Shares Web folders, flags, and deletions.',
    disabled: false,
  },
  argTypes: {
    title: { control: 'text' },
    description: { control: 'text' },
    disabled: { control: 'boolean' },
  },
  /**
   * Chooses how a mail account keeps its folders.
   */
  render: (args) => ({
    components: parts,
    /**
     * Exposes the story args and the chosen value to the template.
     */
    setup() {
      return { args, mode: ref('mirror') };
    },
    template: `
      <RadioGroup v-model="mode" aria-label="Account mode" class="w-md max-w-full">
        <ChoiceCard value="mirror" :title="args.title" :description="args.description" :disabled="args.disabled" />
        <ChoiceCard
          value="independent"
          title="Independent"
          description="Keeps folders, flags, and deletions local to this account, with its own Smart Folders."
        />
      </RadioGroup>
    `,
  }),
} satisfies Meta<ChoiceCardStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Two choices, with the first one's text and state as controls. */
export const Playground: Story = {};

/** A form that ends with a choice, then a disabled option and one with more content, in both schemes. */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats the form and the states in both schemes.
   */
  render: () => ({
    components: { ...parts, ...fields },
    /**
     * Exposes the schemes and the chosen values to the template.
     */
    setup() {
      return { schemes: ['paper', 'dark'], mode: ref('mirror'), plan: ref('studio') };
    },
    template: `
      <div class="grid md:grid-cols-2">
        <section v-for="scheme in schemes" :key="scheme" :class="scheme" class="bg-background p-6 text-foreground md:p-10">
          <FieldGroup>
            <Field>
              <FieldLabel :for="scheme + '-name'">Name</FieldLabel>
              <Input :id="scheme + '-name'" model-value="Laptop" />
              <FieldDescription>Describes where you use this account.</FieldDescription>
            </Field>
            <FieldSet>
              <FieldLegend variant="label">Account mode</FieldLegend>
              <RadioGroup v-model="mode" aria-label="Account mode">
                <ChoiceCard value="mirror" title="Mirror" description="Shares Web folders, flags, and deletions." />
                <ChoiceCard
                  value="independent"
                  title="Independent"
                  description="Keeps folders, flags, and deletions local to this account, with its own Smart Folders."
                />
              </RadioGroup>
            </FieldSet>
            <FieldSet>
              <FieldLegend variant="label">Print quality</FieldLegend>
              <RadioGroup v-model="plan" aria-label="Print quality">
                <ChoiceCard value="draft" title="Draft" />
                <ChoiceCard value="studio" title="Studio" description="Colour-managed prints on matte paper.">
                  <Badge variant="secondary">Recommended</Badge>
                </ChoiceCard>
                <ChoiceCard value="archive" title="Archive" description="Out of paper until Monday." disabled />
              </RadioGroup>
            </FieldSet>
          </FieldGroup>
        </section>
      </div>
    `,
  }),
};

/** Short choices side by side; on a phone they stack. */
export const SideBySide: Story = {
  parameters: { controls: { disable: true } },
  /**
   * Lays the group out in two columns.
   */
  render: () => ({
    components: parts,
    /**
     * Exposes the chosen value to the template.
     */
    setup() {
      return { delivery: ref('pickup') };
    },
    template: `
      <RadioGroup v-model="delivery" aria-label="Delivery" class="w-xl max-w-full sm:grid-cols-2">
        <ChoiceCard value="pickup" title="Pick up" description="Ready at the workshop tomorrow." />
        <ChoiceCard value="courier" title="Courier" description="At your door in three days." />
      </RadioGroup>
    `,
  }),
};
