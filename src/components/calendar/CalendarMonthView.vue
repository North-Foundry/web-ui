<script setup lang="ts">
import { computed, ref, type HTMLAttributes } from 'vue';
import { cn } from '../../lib/utils';
import CalendarEvent from './CalendarEvent.vue';
import {
  calendarMonthCellHeadClasses,
  calendarMonthCellVariants,
  calendarMonthDateVariants,
  calendarMonthOverflowClasses,
  calendarMonthRowVariants,
  calendarMonthViewClasses,
  calendarMonthWeekdayClasses,
} from './CalendarMonthView';
import { useCalendarLocale } from './composables/context';
import { civilDate, dateKey, monthGrid } from './core/dates';
import { formatDate, formatDay } from './core/format';
import { monthSegments, orderEvents, projectSegments } from './core/layout';
import type { CalendarMessageOverrides } from './core/messages';
import type { CalendarDate, CalendarEvent as Event, CalendarEventSelection } from './core/model';
import { CalendarSlotOutlet } from './composables/slots';
import { useCalendarPointer } from './composables/useCalendarPointer';

/**
 * Every prop defaults to the enclosing `CalendarRoot`; pass them to use the view on its own.
 */
const props = defineProps<{
  date?: CalendarDate;
  today?: CalendarDate;
  weekStartsOn?: number;
  events?: readonly Event[];
  locale?: string;
  messages?: CalendarMessageOverrides;
  /** Entry rows per week before the "+n more" control. */
  maxLanes?: number;
  /** Weekdays to leave out; Sunday is 0. */
  hiddenDays?: readonly number[];
  class?: HTMLAttributes['class'];
}>();
const emit = defineEmits<{
  select: [selection: CalendarEventSelection];
  day: [day: CalendarDate];
  overflow: [day: CalendarDate, events: Event[], trigger: HTMLElement];
}>();

const { calendar, locale, labels } = useCalendarLocale(props);
const container = ref<HTMLElement>();
const { onPointerDown, onClickCapture } = useCalendarPointer(calendar, container);

const date = computed(() => props.date ?? calendar?.date.value ?? dateKey(new Date()));
const today = computed(() => props.today ?? calendar?.today.value ?? dateKey(new Date()));
const weekStartsOn = computed(() => props.weekStartsOn ?? calendar?.weekStartsOn.value ?? 1);
const events = computed(() => props.events ?? calendar?.events.value ?? []);
const maxLanes = computed(() => Math.max(1, props.maxLanes ?? calendar?.maxMonthLanes.value ?? 3));
const hiddenDays = computed(() => props.hiddenDays ?? calendar?.hiddenDays.value ?? []);

const rows = computed(() =>
  monthGrid(date.value, weekStartsOn.value).map((week) => {
    const days = week.filter((day) => !hiddenDays.value.includes(civilDate(day).getUTCDay()));
    const segments = projectSegments(
      monthSegments(events.value, week, maxLanes.value),
      week,
      days,
    );
    const overflow = days.map((day, column) => {
      const entries = segments.filter(
        ({ start, span }) => start <= column && column < start + span,
      );
      const hidden = entries.filter(({ lane }) => lane >= maxLanes.value).length;
      return {
        day,
        hidden,
        events: hidden ? entries.map(({ event }) => event).sort(orderEvents) : [],
      };
    });
    return {
      key: week[0],
      days,
      segments: segments.filter(({ lane }) => lane < maxLanes.value),
      overflow,
    };
  }),
);

/**
 * Shows the day number, with the short month name on the first of a month.
 */
function dateLabel(day: CalendarDate): string {
  if (day.endsWith('-01')) {
    return formatDate(civilDate(day), locale.value, {
      timeZone: 'UTC',
      month: 'short',
      day: 'numeric',
    });
  }
  return String(Number(day.slice(-2)));
}

/**
 * Reports a selected date to the host and the enclosing calendar.
 */
function selectDay(day: CalendarDate, event: MouseEvent): void {
  emit('day', day);
  calendar?.clickDay(day, event.currentTarget as HTMLElement);
}

/**
 * Reports the complete entry list of a date whose rows do not all fit.
 */
function showOverflow(day: CalendarDate, entries: Event[], event: MouseEvent): void {
  const trigger = event.currentTarget as HTMLElement;
  emit('overflow', day, entries, trigger);
  calendar?.showOverflow(day, entries, trigger);
}
</script>

<template>
  <div
    ref="container"
    data-slot="calendar-month-view"
    :class="cn(calendarMonthViewClasses, props.class)"
    :style="{
      '--calendar-month-weeks': rows.length,
      '--calendar-month-lanes': maxLanes,
      '--calendar-days': rows[0]?.days.length ?? 7,
    }"
    @pointerdown="onPointerDown"
    @click.capture="onClickCapture"
  >
    <div :class="cn(calendarMonthRowVariants({ row: 'weekdays' }))">
      <span v-for="day in rows[0]?.days" :key="day" :class="calendarMonthWeekdayClasses">
        <span class="@max-xs/calendar:hidden">{{
          formatDate(civilDate(day), locale, {
            timeZone: 'UTC',
            weekday: 'short',
          })
        }}</span>
        <span class="hidden @max-xs/calendar:inline">{{
          formatDate(civilDate(day), locale, {
            timeZone: 'UTC',
            weekday: 'narrow',
          })
        }}</span>
      </span>
    </div>
    <div
      v-for="{ key, days, segments, overflow } in rows"
      :key="key"
      :class="cn(calendarMonthRowVariants({ row: 'week' }))"
    >
      <div
        v-for="(day, column) in days"
        :key="day"
        :class="cn(calendarMonthCellVariants({ today: day === today }))"
        :data-today="day === today ? '' : undefined"
        :data-outside="day.slice(0, 7) !== date.slice(0, 7) ? '' : undefined"
        :data-weekend="[0, 6].includes(civilDate(day).getUTCDay()) ? '' : undefined"
        :style="{ gridColumn: column + 1 }"
        :data-calendar-day="day"
      >
        <div :class="calendarMonthCellHeadClasses">
          <button
            type="button"
            :class="
              cn(calendarMonthDateVariants({
                outside: day.slice(0, 7) !== date.slice(0, 7),
                today: day === today,
              }))
            "
            :aria-current="day === today ? 'date' : undefined"
            :aria-label="formatDay(day, locale, true)"
            @click="selectDay(day, $event)"
          >
            {{ dateLabel(day) }}
          </button>
          <CalendarSlotOutlet
            name="day-cell"
            :scope="{
              date: day,
              today: day === today,
              inMonth: day.slice(0, 7) === date.slice(0, 7),
            }"
          />
        </div>
      </div>
      <CalendarEvent
        v-for="segment in segments"
        :key="segment.event.id"
        :event="segment.event"
        :day="days[segment.start]"
        :locale="locale"
        :variant="
          segment.event.kind === 'all-day' ||
          segment.span > 1 ||
          segment.continuesBefore ||
          segment.continuesAfter
            ? 'bar'
            : 'month'
        "
        :continues-before="segment.continuesBefore"
        :continues-after="segment.continuesAfter"
        :resizable="segment.event.kind === 'all-day' && !segment.continuesAfter"
        :style="{
          gridColumn: `${segment.start + 1} / span ${segment.span}`,
          gridRow: segment.lane + 2,
        }"
        @select="emit('select', $event)"
      />
      <button
        v-for="(entry, column) in overflow"
        v-show="entry.hidden > 0"
        :key="entry.day"
        type="button"
        :class="calendarMonthOverflowClasses"
        :style="{ gridColumn: column + 1, gridRow: maxLanes + 2 }"
        :aria-label="`+${entry.hidden} ${labels.more} · ${formatDay(entry.day, locale)}`"
        @click="showOverflow(entry.day, entry.events, $event)"
      >
        +{{ entry.hidden }} <span class="@max-2xl/calendar:hidden">{{ labels.more }}</span>
      </button>
    </div>
  </div>
</template>
