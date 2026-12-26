<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue'
import { cn } from '../../lib/utils'
import {
  calendarAgendaDateVariants,
  calendarAgendaDayClasses,
  calendarAgendaEmptyClasses,
  calendarAgendaMonthClasses,
  calendarAgendaNumberVariants,
  calendarAgendaViewClasses,
  calendarAgendaWeekdayClasses
} from './CalendarAgendaView'
import CalendarEvent from './CalendarEvent.vue'
import { useCalendarLocale } from './composables/context'
import { addDays, civilDate, dateKey, rangeDays } from './core/dates'
import { formatDate, formatDay } from './core/format'
import { eventRange, orderEvents } from './core/layout'
import type { CalendarMessageOverrides } from './core/messages'
import type {
  CalendarDate,
  CalendarEvent as Event,
  CalendarEventSelection,
  DateRange
} from './core/model'
import { CalendarSlotOutlet } from './composables/slots'

/**
 * Every prop defaults to the enclosing `CalendarRoot`; pass them to use the list on its own.
 */
const props = defineProps<{
  range?: DateRange,
  events?: readonly Event[],
  locale?: string,
  messages?: CalendarMessageOverrides,
  class?: HTMLAttributes['class']
}>()
const emit = defineEmits<{ select: [selection: CalendarEventSelection] }>()

const { calendar, locale, labels } = useCalendarLocale(props)
const range = computed(
  () =>
    props.range ??
    calendar?.range.value ?? { start: dateKey(new Date()), end: addDays(dateKey(new Date()), 1) }
)
const events = computed(() => props.events ?? calendar?.events.value ?? [])
const today = computed(() => calendar?.today.value ?? dateKey(new Date()))
const hiddenDays = computed(() => (props.range ? [] : (calendar?.hiddenDays.value ?? [])))
const showEmpty = computed(() => !calendar?.slots.overlay)
const emptyScope = computed(() => ({
  date: calendar?.date.value ?? range.value.start,
  view: calendar?.view.value ?? 'agenda',
  range: range.value
}))
const groups = computed(() => {
  const visible = new Set(rangeDays(range.value, hiddenDays.value))
  const byDate = new Map<CalendarDate, { event: Event, spanEnd?: string }[]>()
  for (const event of [...events.value].sort(orderEvents)) {
    const occupied = eventRange(event)
    let first = occupied.start > range.value.start ? occupied.start : range.value.start
    while (first < occupied.end && first < range.value.end && !visible.has(first)) {
      first = addDays(first, 1)
    }
    if (first >= range.value.end || first >= occupied.end) {
      continue
    }

    const last = addDays(occupied.end, -1)
    const spanEnd =
      last > first
        ? formatDate(civilDate(last), locale.value, {
          timeZone: 'UTC',
          day: 'numeric',
          month: 'short',
          year: last.slice(0, 4) === first.slice(0, 4) ? undefined : 'numeric'
        })
        : undefined
    const entry = { event, spanEnd }
    const entries = byDate.get(first)
    if (entries) {
      entries.push(entry)
    }
    else {
      byDate.set(first, [entry])
    }
  }
  return [...byDate.entries()].sort(([left], [right]) => left.localeCompare(right))
})
</script>

<template>
  <div
    v-if="groups.length"
    data-slot="calendar-agenda-view"
    :class="cn(calendarAgendaViewClasses, props.class)"
  >
    <section
      v-for="[day, entries] in groups"
      :key="day"
      :class="calendarAgendaDayClasses"
    >
      <h3 :class="cn(calendarAgendaDateVariants({ today: day === today }))">
        <span class="sr-only">{{ formatDay(day, locale, true) }}</span>
        <span
          :class="calendarAgendaWeekdayClasses"
          aria-hidden="true"
        >{{
          formatDate(civilDate(day), locale, { timeZone: 'UTC', weekday: 'short' })
        }}</span>
        <span
          :class="cn(calendarAgendaNumberVariants({ today: day === today }))"
          aria-hidden="true"
        >{{ Number(day.slice(-2)) }}</span>
        <span
          :class="calendarAgendaMonthClasses"
          aria-hidden="true"
        >{{
          formatDate(civilDate(day), locale, { timeZone: 'UTC', month: 'short', year: 'numeric' })
        }}</span>
      </h3>
      <ul class="grid gap-0.5">
        <li
          v-for="{ event, spanEnd } in entries"
          :key="event.id"
        >
          <CalendarEvent
            :event="event"
            :locale="locale"
            :day="day"
            :span-end="spanEnd"
            variant="agenda"
            @select="emit('select', $event)"
          />
        </li>
      </ul>
    </section>
  </div>
  <div
    v-else-if="showEmpty"
    :class="cn(calendarAgendaEmptyClasses, props.class)"
  >
    <CalendarSlotOutlet
      name="empty"
      :scope="emptyScope"
    >
      <p>{{ labels.empty }}</p>
    </CalendarSlotOutlet>
  </div>
</template>
