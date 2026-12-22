/**
 * Stories for the date picker, which the Windows XP and Vista themes draw as Windows' date box and
 * month calendar.
 *
 * The panel is teleported to `body`, so these stories also check that it keeps the scheme of the
 * band its field sits in.
 */
import { CalendarDate, type DateValue } from '@internationalized/date';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';

import { DatePicker, Label } from '@north-foundry/web-ui';

interface DatePickerStoryArgs {
  locale: string;
  size: 'sm' | 'default';
  disabled: boolean;
  weekStartsOn: 0 | 1;
}

const components = { DatePicker, Label };

/**
 * One date picker with its locale, size and first weekday as controls, on the scheme picked in
 * the Backgrounds toolbar. Weekends are unavailable, to show how such days look.
 */
const meta = {
  title: 'Components/DatePicker',
  args: {
    locale: 'en-US',
    size: 'default',
    disabled: false,
    weekStartsOn: 0,
  },
  argTypes: {
    locale: { control: 'select', options: ['en-US', 'en-GB', 'it-IT', 'de-DE', 'ja-JP'] },
    size: { control: 'inline-radio', options: ['sm', 'default'] },
    disabled: { control: 'boolean' },
    weekStartsOn: { control: 'inline-radio', options: [0, 1] },
  },
  /**
   * The picker under a label, with the chosen date printed below it.
   */
  render: (args) => ({
    components,
    /**
     * Exposes the controls and the chosen date to the template.
     */
    setup() {
      const date = ref<DateValue>();
      return { args, date };
    },
    template: `
      <div class="flex min-h-120 flex-col items-start gap-2 p-6">
        <Label for="due">Due date</Label>
        <DatePicker
          id="due"
          v-model="date"
          :locale="args.locale"
          :size="args.size"
          :disabled="args.disabled"
          :week-starts-on="args.weekStartsOn"
        />
        <p class="text-sm text-muted-foreground">Chosen: {{ date?.toString() ?? 'none' }}</p>
      </div>
    `,
  }),
} satisfies Meta<DatePickerStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One picker with its locale, size and first weekday as controls. */
export const Playground: Story = {};

/** An empty field, a filled one and an open calendar, on dark and on paper. */
export const Overview: Story = {
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  /**
   * Repeats the samples in both schemes.
   */
  render: () => ({
    components,
    /**
     * Exposes the scheme names and the dates to the template.
     */
    setup() {
      return {
        schemes: ['dark', 'paper'],
        empty: ref<DateValue>(),
        chosen: ref<DateValue>(new CalendarDate(2026, 12, 21)),
        /**
         * Marks weekends as unavailable.
         */
        weekend: (date: DateValue) => [0, 6].includes(date.toDate('UTC').getUTCDay()),
      };
    },
    template: `
      <div class="grid min-h-dvh md:grid-cols-2">
        <section
          v-for="scheme in schemes"
          :key="scheme"
          :class="scheme"
          class="flex flex-col items-start gap-6 p-6 md:p-10"
        >
          <p class="label">.{{ scheme }}</p>
          <DatePicker v-model="empty" />
          <DatePicker v-model="chosen" size="sm" disabled />
          <DatePicker
            v-model="chosen"
            :is-date-unavailable="weekend"
            :open="true"
          />
        </section>
      </div>
    `,
  }),
};
