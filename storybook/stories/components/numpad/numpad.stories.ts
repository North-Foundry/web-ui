/**
 * Stories for the numeric keypad: opening from a number field, beside it with a button of its own,
 * and on its own as a grid of keys.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';

import {
  Badge,
  Label,
  NumberField,
  NumberFieldContent,
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldNumpad,
  type NumberFieldNumpadError,
  type NumberFieldNumpadLabels,
  NumberFieldNumpadTrigger,
  Numpad,
  type NumpadKey,
} from '@north-foundry/web-ui';

interface NumpadStoryArgs {
  min?: number;
  max?: number;
  step: number;
  format: 'plain' | 'currency' | 'percent' | 'unit';
  openOn: 'press' | 'button';
  modal: boolean;
  replaceOnType: boolean;
  scrollable: boolean;
  disabled: boolean;
}

const components = {
  Badge,
  Label,
  NumberField,
  NumberFieldContent,
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldNumpad,
  NumberFieldNumpadTrigger,
  Numpad,
};

/** The `Intl.NumberFormat` options each format control picks. */
const formats: Record<NumpadStoryArgs['format'], Intl.NumberFormatOptions> = {
  plain: {},
  currency: { style: 'currency', currency: 'EUR' },
  percent: { style: 'percent' },
  unit: { style: 'unit', unit: 'kilogram' },
};

/** The numpad's texts in Italian. */
const italian: Partial<NumberFieldNumpadLabels> = {
  backspace: 'Cancella ultima cifra',
  cancel: 'Annulla',
  clear: 'Svuota il campo',
  close: 'Chiudi',
  corrected: (value) => `Corretto in ${value}`,
  decimal: 'Virgola',
  decrease: 'Diminuisci',
  empty: 'Vuoto',
  fraction: (digits) => (digits ? `Al massimo ${digits} decimali` : 'Solo numeri interi'),
  increase: 'Aumenta',
  max: (value) => `Massimo ${value}`,
  min: (value) => `Minimo ${value}`,
  opened: 'Tastierino numerico aperto',
  pad: 'Tastierino numerico',
  range: (min, max) => `Da ${min} a ${max}`,
  sign: 'Cambia segno',
  step: (value) => `A passi di ${value}`,
};

/**
 * One number field with a numpad, whose range, step, format and behaviour are controls.
 */
const meta = {
  title: 'Components/Numpad',
  args: {
    min: 0,
    max: 500,
    step: 0.5,
    format: 'currency',
    openOn: 'press',
    modal: false,
    replaceOnType: true,
    scrollable: false,
    disabled: false,
  },
  argTypes: {
    min: { control: 'number' },
    max: { control: 'number' },
    step: { control: 'number' },
    format: { control: 'inline-radio', options: Object.keys(formats) },
    openOn: { control: 'inline-radio', options: ['press', 'button'] },
    modal: { control: 'boolean' },
    replaceOnType: { control: 'boolean' },
    scrollable: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  /**
   * The field under a label, with the button beside it where that is what opens the numpad.
   */
  render: (args) => ({
    components,
    /**
     * Exposes the controls, the formats and the value to the template.
     */
    setup() {
      const value = ref<number | null>(12.5);
      return { args, formats, value };
    },
    template: `
      <div class="flex flex-col items-start gap-2 p-6">
        <NumberField
          id="amount"
          v-model="value"
          class="w-56"
          locale="en-IE"
          :min="args.min"
          :max="args.max"
          :step="args.step"
          :format-options="formats[args.format]"
          :disabled="args.disabled"
        >
          <Label for="amount">Amount</Label>
          <div class="flex gap-2">
            <NumberFieldContent class="flex-1">
              <NumberFieldDecrement />
              <NumberFieldInput />
              <NumberFieldIncrement />
            </NumberFieldContent>
            <NumberFieldNumpadTrigger v-if="args.openOn === 'button'" />
          </div>
          <NumberFieldNumpad
            :open-on="args.openOn"
            :modal="args.modal"
            :replace-on-type="args.replaceOnType"
            :scrollable="args.scrollable"
          />
        </NumberField>
        <p class="text-sm text-muted-foreground">Value: {{ value ?? 'empty' }}</p>
      </div>
    `,
  }),
} satisfies Meta<NumpadStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A price from 0 to 500 in steps of 0.50, with everything else as controls. */
export const Playground: Story = {};

/** The numpad opens from a button beside the field, which keeps the device's own keyboard. */
export const FromButton: Story = { args: { openOn: 'button' } };

/** The numpad opens in a dialog, with the number repeated over larger keys. */
export const InDialog: Story = { args: { modal: true } };

/** Digits are added to the number already there instead of replacing it. */
export const KeepsNumber: Story = {
  args: { replaceOnType: false, format: 'plain', step: 0.1, max: 9999 },
};

/**
 * The page says why OK did not take a number, such as 3 or 90.3: in the panel, through the `error`
 * slot, or beside the label, with what the `error` event hands over.
 */
export const Errors: Story = {
  parameters: { layout: 'padded', controls: { disable: true } },
  /**
   * A donation in steps of 0.50, once for each way to show an error.
   */
  render: () => ({
    components,
    /**
     * Exposes the format, the hints, the values and the second field's error to the template.
     */
    setup() {
      const hints = {
        max: 'We cannot take this much.',
        min: 'Please give a little more.',
        step: 'We have no coins under 50 cents.',
      };
      const error = ref<NumberFieldNumpadError>();
      const first = ref<number | null>(12.5);
      const second = ref<number | null>(12.5);
      return { error, first, format: formats.currency, hints, second };
    },
    template: `
      <div class="flex flex-wrap gap-10 p-6">
        <NumberField
          id="slot-error"
          v-model="first"
          class="w-64"
          locale="en-IE"
          :min="5"
          :max="500"
          :step="0.5"
          :format-options="format"
        >
          <Label for="slot-error">In the panel</Label>
          <NumberFieldContent>
            <NumberFieldDecrement />
            <NumberFieldInput />
            <NumberFieldIncrement />
          </NumberFieldContent>
          <NumberFieldNumpad>
            <template #error="{ message, rule }">
              <div class="flex flex-col items-start gap-1.5 text-sm">
                <Badge variant="destructive">{{ message }}</Badge>
                {{ hints[rule] }}
              </div>
            </template>
          </NumberFieldNumpad>
        </NumberField>
        <NumberField
          id="event-error"
          v-model="second"
          class="w-64"
          locale="en-IE"
          :min="5"
          :max="500"
          :step="0.5"
          :format-options="format"
        >
          <div class="flex items-baseline justify-between gap-2">
            <Label for="event-error">By the label</Label>
            <span class="text-xs text-destructive">{{ error?.message }}</span>
          </div>
          <NumberFieldContent>
            <NumberFieldDecrement />
            <NumberFieldInput />
            <NumberFieldIncrement />
          </NumberFieldContent>
          <NumberFieldNumpad @error="error = $event" />
        </NumberField>
      </div>
    `,
  }),
};

/** The same field in Italian, with the texts handed over in `labels`. */
export const Italian: Story = {
  parameters: { controls: { disable: true } },
  /**
   * A temperature, which can go below zero and so has the key for the sign.
   */
  render: () => ({
    components,
    /**
     * Exposes the texts, the format and the value to the template.
     */
    setup() {
      const value = ref<number | null>(21.5);
      const format: Intl.NumberFormatOptions = { style: 'unit', unit: 'celsius' };
      return { format, italian, value };
    },
    template: `
      <NumberField
        id="temperature"
        v-model="value"
        class="w-56 p-6"
        locale="it-IT"
        :min="-20"
        :max="40"
        :step="0.1"
        :format-options="format"
      >
        <Label for="temperature">Temperatura</Label>
        <NumberFieldContent>
          <NumberFieldDecrement aria-label="Diminuisci" />
          <NumberFieldInput />
          <NumberFieldIncrement aria-label="Aumenta" />
        </NumberFieldContent>
        <NumberFieldNumpad :labels="italian" />
      </NumberField>
    `,
  }),
};

/** The keys on their own, always in sight, writing in a text the page keeps. */
export const Standalone: Story = {
  parameters: { controls: { disable: true } },
  /**
   * A till's quantity: each key changes a plain number.
   */
  render: () => ({
    components,
    /**
     * Keeps the number and changes it as the keys ask.
     */
    setup() {
      const quantity = ref('1');

      /**
       * Applies a key to the quantity.
       */
      function press(key: NumpadKey): void {
        const count = Number(quantity.value);
        const changes: Partial<Record<NumpadKey, string>> = {
          backspace: quantity.value.slice(0, -1) || '0',
          clear: '0',
          decrease: String(Math.max(count - 1, 0)),
          increase: String(count + 1),
        };
        quantity.value = changes[key] ?? String(Number(quantity.value + key));
      }

      return { press, quantity };
    },
    template: `
      <div class="flex w-56 flex-col gap-2 p-6">
        <output class="text-right text-title tabular-nums">{{ quantity }}</output>
        <Numpad @press="press" />
      </div>
    `,
  }),
};

/** An open field and every arrangement of the last row, on dark and on paper. */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats the samples in both schemes.
   */
  render: () => ({
    components,
    /**
     * Exposes the scheme names and the format to the template.
     */
    setup() {
      return { schemes: ['dark', 'paper'], format: formats.currency };
    },
    template: `
      <div class="grid min-h-dvh md:grid-cols-2">
        <section
          v-for="scheme in schemes"
          :key="scheme"
          :class="scheme"
          class="flex flex-col items-start gap-6 bg-background p-6 text-foreground md:p-10"
        >
          <p class="label">.{{ scheme }}</p>
          <NumberField
            class="w-56"
            locale="en-IE"
            :default-value="12.5"
            :min="0"
            :max="500"
            :step="0.5"
            :format-options="format"
          >
            <Label>Price</Label>
            <div class="flex gap-2">
              <NumberFieldContent class="flex-1">
                <NumberFieldDecrement />
                <NumberFieldInput />
                <NumberFieldIncrement />
              </NumberFieldContent>
              <NumberFieldNumpadTrigger />
            </div>
            <NumberFieldNumpad />
          </NumberField>
          <div class="flex flex-wrap gap-6">
            <Numpad class="w-52" decimal="." signed :idle-keys="['increase']" />
            <Numpad class="w-52" />
          </div>
        </section>
      </div>
    `,
  }),
};
