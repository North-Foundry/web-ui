<script setup lang="ts">
/**
 * A field that shows a date and opens a month calendar to pick one, after shadcn-vue's date
 * picker: the select's field holding a calendar icon, the date in the locale's medium style and a
 * chevron, over a popover with the calendar. Picking a day closes the panel. The Windows XP and
 * Vista themes draw the field as their date box, a combo box with a drop-down button, and the
 * calendar as their month calendar.
 *
 * Dates are `@internationalized/date` values, as in reka-ui; bind one with `v-model`, and whether
 * the panel is open with `v-model:open`. Other attributes, such as an `id` or a label, go to the
 * field.
 */
import type { DateValue } from '@internationalized/date'
import { getLocalTimeZone } from '@internationalized/date'
import { CalendarDays, ChevronDown } from '@lucide/vue'
import type { CalendarRootProps } from 'reka-ui'
import { PopoverTrigger, useDateFormatter, useLocale } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { computed, toRef } from 'vue'

import { cn } from '../../lib/utils'
import { Popover, PopoverContent } from '../popover'
import { selectTriggerClasses } from '../select/SelectTrigger'
import { datePickerTriggerClasses } from './DatePicker'
import DatePickerCalendar from './DatePickerCalendar.vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<
    Pick<
      CalendarRootProps,
      'locale' | 'minValue' | 'maxValue' | 'isDateUnavailable' | 'isDateDisabled' | 'weekStartsOn'
    > & {
      class?: HTMLAttributes['class'],
      disabled?: boolean,
      placeholder?: string,
      size?: 'sm' | 'default',
      todayLabel?: string
    }
  >(),
  {
    placeholder: 'Pick a date',
    size: 'default',
    todayLabel: 'Today'
  }
)

const model = defineModel<DateValue | undefined>()

const open = defineModel<boolean>('open', { default: false })
const locale = useLocale(toRef(props, 'locale'))
const formatter = useDateFormatter(locale.value)

/** The chosen date in the locale's medium style, or nothing while none is chosen. */
const label = computed(() =>
  model.value
    ? formatter.custom(model.value.toDate(getLocalTimeZone()), { dateStyle: 'medium' })
    : undefined
)

/**
 * Takes the day picked in the calendar and closes the panel.
 */
function pick(value: DateValue | undefined): void {
  model.value = value
  open.value = false
}
</script>

<template>
  <Popover v-model:open="open">
    <PopoverTrigger
      v-bind="$attrs"
      data-slot="date-picker-trigger"
      :data-size="size"
      :data-placeholder="label ? undefined : ''"
      :disabled="disabled"
      :class="cn(selectTriggerClasses, datePickerTriggerClasses, props.class)"
    >
      <CalendarDays data-slot="date-picker-icon" />
      <span
        data-slot="date-picker-value"
        class="flex-1 truncate"
      >{{ label ?? placeholder }}</span>
      <ChevronDown class="size-4 opacity-50" />
    </PopoverTrigger>
    <PopoverContent
      data-slot="date-picker-content"
      align="start"
      class="w-auto p-0"
    >
      <DatePickerCalendar
        :model-value="model"
        :locale="locale"
        :min-value="minValue"
        :max-value="maxValue"
        :is-date-unavailable="isDateUnavailable"
        :is-date-disabled="isDateDisabled"
        :week-starts-on="weekStartsOn"
        :today-label="todayLabel"
        @update:model-value="pick"
      />
    </PopoverContent>
  </Popover>
</template>
