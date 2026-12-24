/**
 * Stories for the shadcn-vue native select on the North Foundry theme.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';

import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  Input,
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@north-foundry/web-ui';

interface NativeSelectStoryArgs {
  size: 'default' | 'sm';
  disabled: boolean;
  invalid: boolean;
}

const parts = { NativeSelect, NativeSelectOptGroup, NativeSelectOption };
const fields = { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, Input };
const select = { Select, SelectContent, SelectItem, SelectTrigger, SelectValue };

/**
 * One native select with its states as controls, on the scheme picked in the Backgrounds toolbar.
 */
const meta = {
  title: 'Components/NativeSelect',
  args: { size: 'default', disabled: false, invalid: false },
  argTypes: {
    size: { control: 'inline-radio', options: ['default', 'sm'] },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
  },
  /**
   * Chooses how a connection is protected.
   */
  render: (args) => ({
    components: parts,
    /**
     * Exposes the story args and the chosen value to the template.
     */
    setup() {
      return { args, security: ref('starttls') };
    },
    template: `
      <div class="flex justify-center p-6">
        <NativeSelect
          v-model="security"
          aria-label="Connection security"
          :size="args.size"
          :disabled="args.disabled"
          :aria-invalid="args.invalid || undefined"
        >
          <NativeSelectOption value="starttls">STARTTLS</NativeSelectOption>
          <NativeSelectOption value="tls">TLS from the start</NativeSelectOption>
          <NativeSelectOption value="none">None</NativeSelectOption>
        </NativeSelect>
      </div>
    `,
  }),
} satisfies Meta<NativeSelectStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One native select, with its states as controls. */
export const Playground: Story = {};

/** A form with native selects beside other fields, then every state, in both schemes. */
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
      return {
        schemes: ['paper', 'dark'],
        security: ref('starttls'),
        parent: ref('support'),
        status: ref('all'),
        missing: ref(''),
      };
    },
    template: `
      <div class="grid md:grid-cols-2">
        <section v-for="scheme in schemes" :key="scheme" :class="scheme" class="flex flex-col gap-8 bg-background p-6 text-foreground md:p-10">
          <FieldGroup>
            <Field>
              <FieldLabel :for="scheme + '-host'">Host</FieldLabel>
              <Input :id="scheme + '-host'" model-value="smtp.example.com" />
            </Field>
            <Field>
              <FieldLabel :for="scheme + '-security'">Connection security</FieldLabel>
              <NativeSelect :id="scheme + '-security'" v-model="security">
                <NativeSelectOption value="starttls">STARTTLS</NativeSelectOption>
                <NativeSelectOption value="tls">TLS from the start</NativeSelectOption>
                <NativeSelectOption value="none">None</NativeSelectOption>
              </NativeSelect>
              <FieldDescription>How the password travels to the server.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel :for="scheme + '-parent'">Parent scope</FieldLabel>
              <NativeSelect :id="scheme + '-parent'" v-model="parent">
                <NativeSelectOption value="root">None (root scope)</NativeSelectOption>
                <NativeSelectOptGroup label="Company">
                  <NativeSelectOption value="support">Support</NativeSelectOption>
                  <NativeSelectOption value="billing">Billing</NativeSelectOption>
                </NativeSelectOptGroup>
                <NativeSelectOptGroup label="Testing">
                  <NativeSelectOption value="staging">Staging</NativeSelectOption>
                </NativeSelectOptGroup>
              </NativeSelect>
            </Field>
            <Field data-invalid="true">
              <FieldLabel :for="scheme + '-outbound'">Outbound server</FieldLabel>
              <NativeSelect :id="scheme + '-outbound'" v-model="missing" aria-invalid="true" :aria-describedby="scheme + '-outbound-error'">
                <NativeSelectOption value="" disabled>Choose a server</NativeSelectOption>
                <NativeSelectOption value="relay">Relay</NativeSelectOption>
              </NativeSelect>
              <FieldError :id="scheme + '-outbound-error'">Choose the server that sends the mail.</FieldError>
            </Field>
            <Field data-disabled="true">
              <FieldLabel :for="scheme + '-role'">Role</FieldLabel>
              <NativeSelect :id="scheme + '-role'" model-value="owner" disabled>
                <NativeSelectOption value="owner">Owner</NativeSelectOption>
              </NativeSelect>
            </Field>
          </FieldGroup>
          <div class="flex items-center gap-3">
            <NativeSelect v-model="status" size="sm" aria-label="Status, small">
              <NativeSelectOption value="all">All statuses</NativeSelectOption>
              <NativeSelectOption value="failed">Failed</NativeSelectOption>
            </NativeSelect>
            <NativeSelect v-model="status" aria-label="Status">
              <NativeSelectOption value="all">All statuses</NativeSelectOption>
              <NativeSelectOption value="failed">Failed</NativeSelectOption>
            </NativeSelect>
          </div>
        </section>
      </div>
    `,
  }),
};

/** The native select beside the select: the same field, with a list drawn by the system or by the theme. */
export const BesideSelect: Story = {
  parameters: { controls: { disable: true } },
  /**
   * Puts the two next to each other with the same choices.
   */
  render: () => ({
    components: { ...parts, ...fields, ...select },
    /**
     * Exposes the choices and the chosen values to the template.
     */
    setup() {
      return { roles: ['Owner', 'Administrator', 'Member'], native: ref('Member'), themed: ref('Member') };
    },
    template: `
      <div class="mx-auto grid max-w-xl gap-6 p-6 sm:grid-cols-2">
        <Field>
          <FieldLabel for="native-role">Native select</FieldLabel>
          <NativeSelect id="native-role" v-model="native">
            <NativeSelectOption v-for="role in roles" :key="role" :value="role">{{ role }}</NativeSelectOption>
          </NativeSelect>
          <FieldDescription>The system draws the list.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel for="themed-role">Select</FieldLabel>
          <Select v-model="themed">
            <SelectTrigger id="themed-role"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem v-for="role in roles" :key="role" :value="role">{{ role }}</SelectItem>
            </SelectContent>
          </Select>
          <FieldDescription>The theme draws the list.</FieldDescription>
        </Field>
      </div>
    `,
  }),
};
