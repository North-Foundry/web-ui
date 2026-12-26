<script setup lang="ts">
/**
 * The month calendar inside the date picker's panel, on reka-ui's calendar: the month between
 * arrow buttons, the weekday names, the days and a footer that picks today. It is the picker's
 * own part rather than a component of its own, so it does not clash with the event calendar.
 *
 * As in Windows 7's calendar, the heading zooms out: from the days to the year's twelve months,
 * then to the decade's years, with the arrows paging a month, a year or a decade. Picking a year
 * zooms back in to its months, and picking a month to its days.
 */
import type { DateValue } from '@internationalized/date'
import {
  endOfMonth,
  endOfYear,
  getLocalTimeZone,
  startOfMonth,
  startOfYear,
  today
} from '@internationalized/date'
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import type { CalendarRootProps } from 'reka-ui'
import {
  CalendarCell,
  CalendarCellTrigger,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHead,
  CalendarGridRow,
  CalendarHeadCell,
  CalendarHeader,
  CalendarRoot,
  useDateFormatter
} from 'reka-ui'
import { computed, nextTick, ref, shallowRef, useTemplateRef } from 'vue'

import { Button } from '../button'
import { datePickerCalendarClasses as classes } from './DatePicker'

type View = 'days' | 'months' | 'years'

interface Period {
  /** The period's first day, which the placeholder moves to when it is picked. */
  value: DateValue,
  label: string,
  selected: boolean,
  today: boolean,
  outside: boolean,
  disabled: boolean
}

const props = defineProps<
  Pick<
    CalendarRootProps,
    'locale' | 'minValue' | 'maxValue' | 'isDateUnavailable' | 'isDateDisabled' | 'weekStartsOn'
  > & {
    todayLabel: string
  }
>()

const model = defineModel<DateValue | undefined>()

const formatter = useDateFormatter(props.locale ?? 'en')
const zone = getLocalTimeZone()

/** Today in the user's time zone, which the footer offers. */
const now = computed(() => today(zone))

/** Today in the locale's short style, for the footer. */
const nowLabel = computed(() => formatter.custom(now.value.toDate(zone), { dateStyle: 'short' }))

const view = ref<View>('days')
const placeholder = shallowRef<DateValue>(model.value ?? now.value)
const root = useTemplateRef<{ $el: HTMLElement }>('root')

/** The decade the years view shows, as its first year. */
const decade = computed(() => Math.floor(placeholder.value.year / 10) * 10)

/** What the heading reads: the month and year, the year, or the decade. */
const heading = computed(() => {
  if (view.value === 'days') {
    return formatter.custom(placeholder.value.toDate(zone), { month: 'long', year: 'numeric' })
  }
  if (view.value === 'months') {
    return String(placeholder.value.year)
  }
  return `${decade.value}–${decade.value + 9}`
})

/** The arrows' accessible names, which say how far they page. */
const unit = computed(() => ({ days: 'month', months: 'year', years: 'decade' })[view.value])

/**
 * Whether a period from `start` to `end` lies wholly outside the allowed range.
 */
function outOfRange(start: DateValue, end: DateValue): boolean {
  return (
    (props.minValue !== undefined && end.compare(props.minValue) < 0) ||
    (props.maxValue !== undefined && start.compare(props.maxValue) > 0)
  )
}

/** The year's twelve months, as the months view lists them. */
const months = computed<Period[]>(() =>
  Array.from({ length: 12 }, (_, index) => {
    const value = startOfMonth(placeholder.value.set({ month: index + 1, day: 1 }))
    return {
      value,
      label: formatter.custom(value.toDate(zone), { month: 'short' }),
      selected: !!model.value && model.value.year === value.year && model.value.month === index + 1,
      today: now.value.year === value.year && now.value.month === index + 1,
      outside: false,
      disabled: outOfRange(value, endOfMonth(value))
    }
  })
)

/** The decade's years with one more on each side, greyed, as the years view lists them. */
const years = computed<Period[]>(() =>
  Array.from({ length: 12 }, (_, index) => {
    const year = decade.value - 1 + index
    const value = startOfYear(placeholder.value.set({ year, month: 1, day: 1 }))
    return {
      value,
      label: String(year),
      selected: model.value?.year === year,
      today: now.value.year === year,
      outside: index === 0 || index === 11,
      disabled: outOfRange(value, endOfYear(value))
    }
  })
)

/** The periods the current zoomed-out view shows. */
const periods = computed(() => (view.value === 'months' ? months.value : years.value))

/** Whether an arrow would page wholly out of the allowed range. */
const edges = computed(() => {
  const step = { days: { months: 1 }, months: { years: 1 }, years: { years: 10 } }[view.value]
  const span = (value: DateValue): [DateValue, DateValue] =>
    view.value === 'days'
      ? [startOfMonth(value), endOfMonth(value)]
      : view.value === 'months'
        ? [startOfYear(value), endOfYear(value)]
        : [
          startOfYear(value.set({ year: Math.floor(value.year / 10) * 10 })),
          endOfYear(value.set({ year: Math.floor(value.year / 10) * 10 + 9 }))
        ]
  return {
    step,
    previous: outOfRange(...span(placeholder.value.subtract(step))),
    next: outOfRange(...span(placeholder.value.add(step)))
  }
})

/**
 * Moves focus, once the view has rendered, to its focusable day or to its chosen, current or
 * first period, so the keyboard keeps its place when a cell it was on goes away.
 */
async function focusView(): Promise<void> {
  await nextTick()
  const el = root.value?.$el
  const target =
    view.value === 'days'
      ? el?.querySelector<HTMLElement>('[data-slot="date-picker-day"][tabindex="0"]')
      : (el?.querySelector<HTMLElement>('[data-slot="date-picker-period"][data-selected]') ??
        el?.querySelector<HTMLElement>('[data-slot="date-picker-period"][data-today]') ??
        el?.querySelector<HTMLElement>('[data-slot="date-picker-period"]:not(:disabled)'))
  target?.focus()
}

/**
 * Zooms out from the days to the months, or from the months to the years.
 */
function zoomOut(): void {
  view.value = view.value === 'days' ? 'months' : 'years'
  void focusView()
}

/**
 * Pages back or forward by a month, a year or a decade, as the view shows.
 */
function page(direction: 1 | -1): void {
  const { step } = edges.value
  placeholder.value =
    direction === 1 ? placeholder.value.add(step) : placeholder.value.subtract(step)
}

/**
 * Opens the picked year's months, or the picked month's days.
 */
function zoomIn(period: Period): void {
  placeholder.value =
    view.value === 'years'
      ? placeholder.value.set({ year: period.value.year })
      : placeholder.value.set({ month: period.value.month })
  view.value = view.value === 'years' ? 'months' : 'days'
  void focusView()
}

/**
 * Picks the given day, or clears the choice when reka-ui deselects it.
 */
function choose(value: DateValue | DateValue[] | undefined): void {
  model.value = Array.isArray(value) ? value[0] : value
}
</script>

<template>
  <CalendarRoot
    ref="root"
    v-slot="{ grid, weekDays }"
    v-model:placeholder="placeholder"
    data-slot="date-picker-calendar"
    :data-view="view"
    :model-value="model"
    :locale="locale"
    :min-value="minValue"
    :max-value="maxValue"
    :is-date-unavailable="isDateUnavailable"
    :is-date-disabled="isDateDisabled"
    :week-starts-on="weekStartsOn"
    fixed-weeks
    initial-focus
    :class="classes.root"
    @update:model-value="choose"
  >
    <CalendarHeader
      data-slot="date-picker-header"
      :class="classes.header"
    >
      <Button
        variant="ghost"
        size="icon-sm"
        :aria-label="`Previous ${unit}`"
        :disabled="edges.previous"
        @click="page(-1)"
      >
        <ChevronLeft />
      </Button>
      <button
        type="button"
        data-slot="date-picker-heading"
        aria-live="polite"
        :disabled="view === 'years'"
        :class="classes.heading"
        @click="zoomOut"
      >
        {{ heading }}
      </button>
      <Button
        variant="ghost"
        size="icon-sm"
        :aria-label="`Next ${unit}`"
        :disabled="edges.next"
        @click="page(1)"
      >
        <ChevronRight />
      </Button>
    </CalendarHeader>

    <div
      data-slot="date-picker-body"
      :class="classes.body"
    >
      <CalendarGrid
        v-for="month in grid"
        :key="month.value.toString()"
        data-slot="date-picker-grid"
        :class="[classes.grid, view !== 'days' && 'invisible']"
      >
        <CalendarGridHead>
          <CalendarGridRow>
            <CalendarHeadCell
              v-for="day in weekDays"
              :key="day"
              data-slot="date-picker-weekday"
              :class="classes.headCell"
            >
              {{ day }}
            </CalendarHeadCell>
          </CalendarGridRow>
        </CalendarGridHead>
        <CalendarGridBody>
          <CalendarGridRow
            v-for="(week, index) in month.rows"
            :key="index"
          >
            <CalendarCell
              v-for="day in week"
              :key="day.toString()"
              :date="day"
              data-slot="date-picker-cell"
              :class="classes.cell"
            >
              <CalendarCellTrigger
                :day="day"
                :month="month.value"
                data-slot="date-picker-day"
                :class="classes.cellTrigger"
              />
            </CalendarCell>
          </CalendarGridRow>
        </CalendarGridBody>
      </CalendarGrid>

      <div
        v-if="view !== 'days'"
        :key="`${view}-${view === 'months' ? placeholder.year : decade}`"
        data-slot="date-picker-periods"
        :class="classes.periods"
      >
        <button
          v-for="period in periods"
          :key="period.label"
          type="button"
          data-slot="date-picker-period"
          :data-selected="period.selected ? '' : undefined"
          :data-today="period.today ? '' : undefined"
          :data-outside-view="period.outside ? '' : undefined"
          :disabled="period.disabled"
          :class="classes.period"
          @click="zoomIn(period)"
        >
          {{ period.label }}
        </button>
      </div>
    </div>

    <div
      data-slot="date-picker-footer"
      :class="classes.footer"
    >
      <button
        type="button"
        data-slot="date-picker-today"
        :class="classes.today"
        @click="choose(now)"
      >
        {{ todayLabel }}: {{ nowLabel }}
      </button>
    </div>
  </CalendarRoot>
</template>
