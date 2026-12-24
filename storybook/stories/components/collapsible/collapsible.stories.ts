/**
 * Stories for the shadcn-vue collapsible on the North Foundry theme.
 */
import { BookOpen, ChevronDown } from '@lucide/vue';
import type { Meta, StoryObj } from '@storybook/vue3-vite';

import {
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  Input,
} from '@north-foundry/web-ui';

interface CollapsibleStoryArgs {
  defaultOpen: boolean;
  disabled: boolean;
}

const components = {
  BookOpen,
  Button,
  ChevronDown,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  Input,
};

/**
 * The settings of a form that most people leave alone, on the scheme picked in the Backgrounds
 * toolbar.
 */
const meta = {
  title: 'Components/Collapsible',
  args: { defaultOpen: false, disabled: false },
  argTypes: {
    defaultOpen: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  /**
   * Hides two fields behind a line of text.
   */
  render: (args) => ({
    components,
    /**
     * Exposes the story args to the template.
     */
    setup() {
      return { args };
    },
    template: `
      <div class="mx-auto w-full max-w-sm p-6">
        <Collapsible
          :key="String(args.defaultOpen)"
          :default-open="args.defaultOpen"
          :disabled="args.disabled"
        >
          <CollapsibleTrigger>Advanced settings</CollapsibleTrigger>
          <CollapsibleContent>
            <FieldGroup>
              <Field>
                <FieldLabel for="collapsible-timeout">Timeout</FieldLabel>
                <Input id="collapsible-timeout" default-value="30 seconds" />
                <FieldDescription>How long to wait for the server to answer.</FieldDescription>
              </Field>
              <Field>
                <FieldLabel for="collapsible-host">Greeting name</FieldLabel>
                <Input id="collapsible-host" placeholder="mail.example.com" />
              </Field>
            </FieldGroup>
          </CollapsibleContent>
        </Collapsible>
      </div>
    `,
  }),
} satisfies Meta<CollapsibleStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One collapsible, with its first state and whether it can be used as controls. */
export const Playground: Story = {};

/** Closed, open, disabled and opened by a button, on both schemes. */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats the examples in both schemes so they can be compared side by side.
   */
  render: () => ({
    components,
    /**
     * Exposes the scheme names to the comparison template.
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
          <Collapsible class="max-w-sm">
            <CollapsibleTrigger>Supported features (12)</CollapsibleTrigger>
            <CollapsibleContent class="text-sm">Every client draws these.</CollapsibleContent>
          </Collapsible>
          <Collapsible default-open class="max-w-sm">
            <CollapsibleTrigger>Advanced settings</CollapsibleTrigger>
            <CollapsibleContent>
              <FieldGroup>
                <Field>
                  <FieldLabel :for="'collapsible-timeout-' + scheme">Timeout</FieldLabel>
                  <Input :id="'collapsible-timeout-' + scheme" default-value="30 seconds" />
                </Field>
              </FieldGroup>
            </CollapsibleContent>
          </Collapsible>
          <Collapsible disabled class="max-w-sm">
            <CollapsibleTrigger>Delivery history</CollapsibleTrigger>
            <CollapsibleContent class="text-sm">Nothing yet.</CollapsibleContent>
          </Collapsible>
          <Collapsible v-slot="{ open }" default-open class="max-w-sm">
            <CollapsibleTrigger as-child>
              <Button variant="ghost" size="sm">
                <BookOpen data-icon="inline-start" />
                Query reference
                <ChevronDown data-icon="inline-end" :class="open && 'rotate-180'" />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent class="text-sm text-muted-foreground">
              Compare a field with a value, and join comparisons with and or or.
            </CollapsibleContent>
          </Collapsible>
        </section>
      </div>
    `,
  }),
};
