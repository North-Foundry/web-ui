/**
 * Stories for the shadcn-vue slider on the North Foundry theme.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref, watch } from 'vue';

import { Label, Slider } from '@north-foundry/web-ui';

interface SliderStoryArgs {
  value: number;
  min: number;
  max: number;
  step: number;
  disabled: boolean;
  orientation: 'horizontal' | 'vertical';
  indicator: 'pointer' | 'box';
}

/**
 * One slider with its bounds, step, orientation and disabled state as controls, on the scheme
 * picked in the Backgrounds toolbar.
 */
const meta = {
  title: 'Components/Slider',
  args: {
    value: 40,
    min: 0,
    max: 100,
    step: 1,
    disabled: false,
    orientation: 'horizontal',
    indicator: 'pointer',
  },
  argTypes: {
    value: { control: { type: 'number' } },
    min: { control: { type: 'number' } },
    max: { control: { type: 'number' } },
    step: { control: { type: 'number', min: 1 } },
    disabled: { control: 'boolean' },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    indicator: { control: 'inline-radio', options: ['pointer', 'box'] },
  },
  /**
   * Frames the slider with a label and its live value.
   */
  render: (args) => ({
    components: { Label, Slider },
    /**
     * Provides a real v-model and syncs changes made through the Storybook controls.
     */
    setup() {
      const value = ref([args.value]);
      watch(() => args.value, (nextValue) => {
        value.value = [nextValue];
      });
      return { args, value };
    },
    template: `
      <div class="mx-auto grid min-h-72 w-full max-w-md place-items-center p-6 sm:p-8">
        <div class="grid w-full justify-items-start gap-3" :class="args.orientation === 'vertical' && 'h-56'">
          <Label id="slider-playground-label">Volume</Label>
          <Slider
            v-model="value"
            aria-labelledby="slider-playground-label"
            :min="args.min"
            :max="args.max"
            :step="args.step"
            :disabled="args.disabled"
            :orientation="args.orientation"
            :indicator="args.indicator"
          />
          <p class="text-sm text-muted-foreground">Current value: {{ value[0] }}</p>
        </div>
      </div>
    `,
  }),
} satisfies Meta<SliderStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A single-value slider with bounds, step, orientation, indicator and disabled controls. */
export const Playground: Story = {
  parameters: { layout: 'fullscreen' },
};

/** Single value, range, steps, disabled and vertical sliders on dark and paper. */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats each slider form in both schemes.
   */
  render: () => ({
    components: { Label, Slider },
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

          <div class="grid max-w-sm gap-3">
            <Label :id="'slider-single-' + scheme">Single value</Label>
            <Slider :default-value="[40]" :aria-labelledby="'slider-single-' + scheme" />
          </div>

          <div class="grid max-w-sm gap-3">
            <Label :id="'slider-range-' + scheme">Range</Label>
            <Slider :default-value="[20, 70]" :min-steps-between-thumbs="5" :aria-labelledby="'slider-range-' + scheme" />
          </div>

          <div class="grid max-w-sm gap-3">
            <Label :id="'slider-steps-' + scheme">Steps of 25</Label>
            <Slider :default-value="[50]" :step="25" :aria-labelledby="'slider-steps-' + scheme" />
          </div>

          <div class="grid max-w-sm gap-3">
            <Label :id="'slider-disabled-' + scheme">Disabled</Label>
            <Slider :default-value="[60]" disabled :aria-labelledby="'slider-disabled-' + scheme" />
          </div>

          <div class="grid justify-items-start gap-3">
            <Label :id="'slider-vertical-' + scheme">Vertical</Label>
            <div class="flex h-44 gap-8">
              <Slider :default-value="[30]" orientation="vertical" :aria-labelledby="'slider-vertical-' + scheme" />
              <Slider :default-value="[25, 75]" orientation="vertical" :aria-labelledby="'slider-vertical-' + scheme" />
            </div>
          </div>
        </section>
      </div>
    `,
  }),
};

/**
 * XP.css's cowbell: a short vertical slider with three settings and the box indicator, which the
 * Windows XP theme draws as a plain rectangle.
 */
export const Cowbell: Story = {
  args: {
    value: 2,
    min: 1,
    max: 3,
    step: 1,
    orientation: 'vertical',
    indicator: 'box',
  },
  /**
   * Labels the slider as XP.css's example does.
   */
  render: (args) => ({
    components: { Label, Slider },
    /**
     * Provides a real v-model and syncs changes made through the Storybook controls.
     */
    setup() {
      const value = ref([args.value]);
      watch(() => args.value, (nextValue) => {
        value.value = [nextValue];
      });
      return { args, value };
    },
    template: `
      <div class="grid h-40 justify-items-start gap-3">
        <Label id="slider-cowbell-label">Cowbell</Label>
        <Slider
          v-model="value"
          aria-labelledby="slider-cowbell-label"
          :min="args.min"
          :max="args.max"
          :step="args.step"
          :orientation="args.orientation"
          :indicator="args.indicator"
        />
      </div>
    `,
  }),
};
