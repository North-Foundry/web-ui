/**
 * Stories for the number field, which the Windows XP and Vista themes draw as Windows' up-down
 * control.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';

import {
  Label,
  NumberField,
  NumberFieldContent,
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldInput,
} from '@north-foundry/web-ui';

interface NumberFieldStoryArgs {
  min: number;
  max: number;
  step: number;
  format: 'plain' | 'currency' | 'percent' | 'unit';
  variant: 'default' | 'joined';
  stepsOnly: boolean;
  disabled: boolean;
}

const components = {
  Label,
  NumberField,
  NumberFieldContent,
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldInput,
};

/** The `Intl.NumberFormat` options each format control picks. */
const formats: Record<NumberFieldStoryArgs['format'], Intl.NumberFormatOptions> = {
  plain: {},
  currency: { style: 'currency', currency: 'EUR' },
  percent: { style: 'percent' },
  unit: { style: 'unit', unit: 'kilogram' },
};

/**
 * One number field with its range, step and format as controls, on the scheme picked in the
 * Backgrounds toolbar.
 */
const meta = {
  title: 'Components/NumberField',
  args: {
    min: 0,
    max: 20,
    step: 1,
    format: 'plain',
    variant: 'default',
    stepsOnly: false,
    disabled: false,
  },
  argTypes: {
    min: { control: 'number' },
    max: { control: 'number' },
    step: { control: 'number' },
    format: { control: 'inline-radio', options: Object.keys(formats) },
    variant: { control: 'inline-radio', options: ['default', 'joined'] },
    stepsOnly: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  /**
   * The field under a label, with the bound value printed below it.
   */
  render: (args) => ({
    components,
    /**
     * Exposes the controls, the formats and the value to the template.
     */
    setup() {
      const value = ref<number | null>(4);
      return { args, formats, value };
    },
    template: `
      <div class="flex flex-col items-start gap-2 p-6">
        <NumberField
          id="quantity"
          v-model="value"
          class="w-48"
          :min="args.min"
          :max="args.max"
          :step="args.step"
          :format-options="formats[args.format]"
          :variant="args.variant"
          :steps-only="args.stepsOnly"
          :disabled="args.disabled"
        >
          <Label for="quantity">Quantity</Label>
          <NumberFieldContent>
            <NumberFieldDecrement />
            <NumberFieldInput />
            <NumberFieldIncrement />
          </NumberFieldContent>
        </NumberField>
        <p class="text-sm text-muted-foreground">Value: {{ value ?? 'empty' }}</p>
      </div>
    `,
  }),
} satisfies Meta<NumberFieldStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One field with its range, step and format as controls. */
export const Playground: Story = {};

/** Plain, currency, percent, at its limit, disabled and joined fields, on dark and on paper. */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats the samples in both schemes.
   */
  render: () => ({
    components,
    /**
     * Exposes the scheme names and the samples to the template.
     */
    setup() {
      return {
        schemes: ['dark', 'paper'],
        samples: [
          { label: 'Copies', value: 2, min: 1, max: 99 },
          {
            label: 'Price',
            value: 12.5,
            step: 0.5,
            format: { style: 'currency', currency: 'EUR' },
          },
          { label: 'Opacity', value: 0.8, step: 0.05, max: 1, format: { style: 'percent' } },
          { label: 'At its maximum', value: 10, max: 10 },
          { label: 'Disabled', value: 3, disabled: true },
          {
            label: 'Joined, by steps only',
            value: 100,
            min: 70,
            max: 150,
            step: 10,
            format: { style: 'unit', unit: 'percent' },
            stepsOnly: true,
            variant: 'joined',
          },
          { label: 'Joined at its maximum', value: 10, max: 10, variant: 'joined' },
          { label: 'Joined and disabled', value: 3, disabled: true, variant: 'joined' },
        ],
      };
    },
    template: `
      <div class="grid min-h-dvh md:grid-cols-2">
        <section
          v-for="scheme in schemes"
          :key="scheme"
          :class="scheme"
          class="flex flex-col items-start gap-5 p-6 md:p-10"
        >
          <p class="label">.{{ scheme }}</p>
          <NumberField
            v-for="sample in samples"
            :key="sample.label"
            class="w-48"
            :default-value="sample.value"
            :min="sample.min ?? 0"
            :max="sample.max"
            :step="sample.step ?? 1"
            :format-options="sample.format"
            :disabled="sample.disabled"
            :variant="sample.variant"
            :steps-only="sample.stepsOnly"
          >
            <Label>{{ sample.label }}</Label>
            <NumberFieldContent>
              <NumberFieldDecrement />
              <NumberFieldInput />
              <NumberFieldIncrement />
            </NumberFieldContent>
          </NumberField>
        </section>
      </div>
    `,
  }),
};
