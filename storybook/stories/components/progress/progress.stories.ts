/**
 * Stories for the shadcn-vue progress bar.
 */
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { onBeforeUnmount, onMounted, ref } from 'vue';

import { Button, Label, Progress, type ProgressStatus } from '@north-foundry/web-ui';

interface ProgressStoryArgs {
  value: number;
  max: number;
  indeterminate: boolean;
  status: ProgressStatus;
}

/**
 * One bar with its value, maximum, status and an unknown amount as controls, on the scheme picked
 * in the Backgrounds toolbar.
 */
const meta = {
  title: 'Components/Progress',
  args: {
    value: 45,
    max: 100,
    indeterminate: false,
    status: 'normal',
  },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    max: { control: { type: 'number', min: 1 } },
    indeterminate: { control: 'boolean' },
    status: { control: 'inline-radio', options: ['normal', 'paused', 'error'] },
  },
  /**
   * Labels the bar with its percentage, or with a waiting message while the amount is unknown.
   */
  render: (args) => ({
    components: { Label, Progress },
    /**
     * Exposes the controls to the template.
     */
    setup() {
      return { args };
    },
    template: `
      <div class="mx-auto grid min-h-64 w-full max-w-sm content-center gap-2 p-6 sm:p-8">
        <Label id="progress-label">
          {{ args.indeterminate ? 'Connecting…' : 'Copying files' }}
        </Label>
        <Progress
          aria-labelledby="progress-label"
          :model-value="args.indeterminate ? null : Math.min(args.value, args.max)"
          :max="args.max"
          :status="args.status"
        />
      </div>
    `,
  }),
} satisfies Meta<ProgressStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One bar with its value, maximum, status and indeterminate state as controls. */
export const Playground: Story = {
  parameters: { layout: 'fullscreen' },
};

/** Empty, partly filled, complete, paused, failed and indeterminate bars on dark and paper. */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats the sample bars in both schemes.
   */
  render: () => ({
    components: { Label, Progress },
    /**
     * Exposes the scheme names and the sample states to the template.
     */
    setup() {
      const states: { label: string; value: number | null; status?: ProgressStatus }[] = [
        { label: 'Empty', value: 0 },
        { label: 'A third', value: 33 },
        { label: 'Nearly done', value: 87 },
        { label: 'Complete', value: 100 },
        { label: 'Paused', value: 60, status: 'paused' },
        { label: 'Error', value: 60, status: 'error' },
        { label: 'Indeterminate', value: null },
      ];
      return { schemes: ['dark', 'paper'], states };
    },
    template: `
      <div class="grid min-h-dvh md:grid-cols-2">
        <section
          v-for="scheme in schemes"
          :key="scheme"
          :class="scheme"
          class="flex flex-col gap-6 p-6 md:p-10"
        >
          <p class="label">.{{ scheme }}</p>
          <div
            v-for="state in states"
            :key="state.label"
            class="grid max-w-sm gap-2"
          >
            <Label :id="scheme + state.label">{{ state.label }}</Label>
            <Progress
              :aria-labelledby="scheme + state.label"
              :model-value="state.value"
              :status="state.status"
            />
          </div>
        </section>
      </div>
    `,
  }),
};

/** A copy that fills the bar over a few seconds and can be started again. */
export const Running: Story = {
  parameters: { controls: { disable: true } },
  /**
   * Advances the bar on a timer until it is complete.
   */
  render: () => ({
    components: { Button, Label, Progress },
    /**
     * Owns the timer and stops it when the story unmounts.
     */
    setup() {
      const value = ref(0);
      let timer: ReturnType<typeof setInterval> | undefined;

      /**
       * Starts the copy over from zero.
       */
      const start = (): void => {
        clearInterval(timer);
        value.value = 0;
        timer = setInterval(() => {
          value.value = Math.min(value.value + 4, 100);
          if (value.value === 100) {
            clearInterval(timer);
          }
        }, 200);
      };

      onMounted(start);
      onBeforeUnmount(() => clearInterval(timer));
      return { value, start };
    },
    template: `
      <div class="grid w-80 gap-3">
        <Label id="running-label">Copying files… {{ value }}%</Label>
        <Progress aria-labelledby="running-label" :model-value="value" />
        <Button class="justify-self-end" variant="outline" @click="start">Restart</Button>
      </div>
    `,
  }),
};
