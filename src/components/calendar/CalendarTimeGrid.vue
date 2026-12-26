<script setup lang="ts">
import { ChevronDown, ChevronUp } from '@lucide/vue'
import { computed, nextTick, ref, watch, type HTMLAttributes } from 'vue'
import { cn } from '../../lib/utils'
import CalendarEvent from './CalendarEvent.vue'
import {
  calendarTimeGridAllDayCellClasses,
  calendarTimeGridAllDayClasses,
  calendarTimeGridAllDayEventsClasses,
  calendarTimeGridAllDayGutterClasses,
  calendarTimeGridClosedClasses,
  calendarTimeGridColumnsClasses,
  calendarTimeGridColumnVariants,
  calendarTimeGridDateVariants,
  calendarTimeGridHeadClasses,
  calendarTimeGridHeadingVariants,
  calendarTimeGridHourClasses,
  calendarTimeGridHoursClasses,
  calendarTimeGridMoreClasses,
  calendarTimeGridNowClasses,
  calendarTimeGridRulesClasses,
  calendarTimeGridRuleVariants,
  calendarTimeGridToggleClasses,
  calendarTimeGridVariants,
  calendarTimeGridWeekdayVariants,
  calendarTimeGridZoneClasses
} from './CalendarTimeGrid'
import { type CalendarTimeGridSettings, useCalendarLocale } from './composables/context'
import { addDays, civilDate, dateKey, rangeDays } from './core/dates'
import { formatDate, formatDay, formatHour } from './core/format'
import {
  cascadeEntries,
  eventRange,
  isMultiDayTimed,
  monthSegments,
  projectSegments,
  timedLayout
} from './core/layout'
import type { CalendarMessageOverrides } from './core/messages'
import type {
  CalendarDate,
  CalendarEvent as Event,
  CalendarEventSelection,
  DateRange
} from './core/model'
import { useCalendarPointer } from './composables/useCalendarPointer'

/**
 * Every prop defaults to the enclosing `CalendarRoot`; pass them to use the grid on its own.
 */
const props = defineProps<{
  range?: DateRange,
  events?: readonly Event[],
  locale?: string,
  messages?: CalendarMessageOverrides,
  now?: Date,
  /** Weekdays to leave out; Sunday is 0. */
  hiddenDays?: readonly number[],
  class?: HTMLAttributes['class']
}>()
const emit = defineEmits<{
  select: [selection: CalendarEventSelection],
  day: [day: CalendarDate]
}>()

/** Entries shorter than this many minutes show their title and time on one line. */
const COMPACT_MINUTES = 45
/** All-day rows shown before the row collapses behind a "show more" control. */
const ALL_DAY_LANES = 2

const STANDALONE_SETTINGS: CalendarTimeGridSettings = {
  slotMinutes: 60,
  snapMinutes: 15,
  createMinutes: 60,
  startMinutes: 0,
  endMinutes: 1440,
  scrollMinutes: 8 * 60
}

const { calendar, locale, labels } = useCalendarLocale(props)
const timeline = ref<HTMLElement>()
const body = ref<HTMLElement>()
const grid = ref<HTMLElement>()
const { onPointerDown, onClickCapture } = useCalendarPointer(calendar, body, timeline)

const range = computed(
  () =>
    props.range ??
    calendar?.range.value ?? { start: dateKey(new Date()), end: addDays(dateKey(new Date()), 1) }
)
const events = computed(() => props.events ?? calendar?.events.value ?? [])
const now = computed(() => props.now ?? calendar?.now.value ?? new Date())
const hiddenDays = computed(() => props.hiddenDays ?? calendar?.hiddenDays.value ?? [])
const settings = computed(() => calendar?.timeGrid.value ?? STANDALONE_SETTINGS)
const span = computed(() => settings.value.endMinutes - settings.value.startMinutes)

const today = computed(() => dateKey(now.value))
const currentMinute = computed(() => now.value.getHours() * 60 + now.value.getMinutes())
const hours = computed(() => {
  const first = Math.ceil(settings.value.startMinutes / 60)
  const last = Math.floor(settings.value.endMinutes / 60)
  return Array.from({ length: Math.max(0, last - first) }, (_, index) => first + index)
})
const slots = computed(() => {
  const { slotMinutes, startMinutes } = settings.value
  const count = Math.max(1, Math.round(span.value / slotMinutes))
  return Array.from({ length: count }, (_, index) => ({
    index,
    hour: (startMinutes + (index + 1) * slotMinutes) % 60 === 0
  }))
})

const allDays = computed(() => rangeDays(range.value))
const timedEvents = computed(() => events.value.filter((event) => !isMultiDayTimed(event)))
const days = computed(() =>
  rangeDays(range.value, hiddenDays.value).map((day) => ({
    day,
    entries: cascadeEntries(
      timedLayout(timedEvents.value, day).filter(({ startMinutes, endMinutes }) =>
        startMinutes === endMinutes
          ? startMinutes >= settings.value.startMinutes && startMinutes < settings.value.endMinutes
          : endMinutes > settings.value.startMinutes && startMinutes < settings.value.endMinutes
      )
    ).map((entry) => {
      const top = Math.max(entry.startMinutes, settings.value.startMinutes)
      const bottom = Math.min(entry.endMinutes, settings.value.endMinutes)
      return {
        ...entry,
        top,
        bottom,
        compact: bottom - top < COMPACT_MINUTES,
        resizable:
          entry.endMinutes <= settings.value.endMinutes &&
          eventRange(entry.event).end === addDays(day, 1)
      }
    }),
    closed: closedHours(day)
  }))
)
const allDayEvents = computed(() =>
  events.value.filter((event) => event.kind === 'all-day' || isMultiDayTimed(event))
)
const allDayLayout = computed(() =>
  projectSegments(
    monthSegments(allDayEvents.value, allDays.value),
    allDays.value,
    visibleDays.value
  )
)
const allDayLanes = computed(() => Math.max(1, ...allDayLayout.value.map(({ lane }) => lane + 1)))
const allDayExpanded = ref(false)
const allDayCollapsible = computed(() => allDayLanes.value > ALL_DAY_LANES + 1)
const allDayShownLanes = computed(() =>
  allDayCollapsible.value && !allDayExpanded.value ? ALL_DAY_LANES : allDayLanes.value
)
const allDay = computed(() =>
  allDayLayout.value.filter(({ lane }) => lane < allDayShownLanes.value)
)
const allDayHidden = computed(() => {
  if (allDayShownLanes.value === allDayLanes.value) {
    return []
  }
  return visibleDays.value.map((day, column) => ({
    day,
    count: allDayLayout.value.filter(
      ({ lane, start, span }) =>
        lane >= allDayShownLanes.value && start <= column && column < start + span
    ).length
  }))
})
const nowLabel = computed(() => {
  const time = formatDate(now.value, locale.value, { hour: 'numeric', minute: '2-digit' })
  return `${labels.value.time} · ${time}`
})
const toggleLabel = computed(() =>
  allDayExpanded.value
    ? labels.value.showLess
    : labels.value.showMore.replace('{count}', String(hiddenAllDayCount.value))
)
const hiddenAllDayCount = computed(
  () => allDayLayout.value.filter(({ lane }) => lane >= allDayShownLanes.value).length
)
const visibleDays = computed(() => rangeDays(range.value, hiddenDays.value))
const zone = computed(
  () =>
    new Intl.DateTimeFormat(locale.value, { timeZoneName: 'shortOffset' })
      .formatToParts(now.value)
      .find(({ type }) => type === 'timeZoneName')?.value ?? ''
)

watch(
  [() => range.value.start, () => range.value.end, events],
  async ([start, end], previous) => {
    const unchanged = previous?.[0] === start && previous?.[1] === end
    if ((unchanged && timeline.value?.scrollTop) || calendar?.interaction.value) {
      return
    }

    await nextTick()
    if (timeline.value && grid.value) {
      const minutes = days.value.flatMap(({ entries }) => (entries[0] ? [entries[0].top] : []))
      let first = minutes.length ? Math.min(...minutes) - 60 : settings.value.scrollMinutes
      if (days.value.some(({ day }) => day === today.value)) {
        first = currentMinute.value - 120
      }
      const offset = Math.max(first - settings.value.startMinutes, 0) / span.value
      timeline.value.scrollTop = offset * grid.value.offsetHeight
      timeline.value.scrollLeft = 0
    }
  },
  { immediate: true, flush: 'post' }
)

/**
 * Returns the parts of a day outside business hours, in minutes after midnight.
 */
function closedHours(day: CalendarDate): { start: number, end: number }[] {
  const hours = settings.value.businessHours
  if (!hours) {
    return []
  }
  const { startMinutes, endMinutes } = settings.value
  const weekdays = hours.days ?? [1, 2, 3, 4, 5]
  if (!weekdays.includes(civilDate(day).getUTCDay())) {
    return [{ start: startMinutes, end: endMinutes }]
  }
  const [openHour = 0, openMinute = 0] = hours.start.split(':').map(Number)
  const [closeHour = 24, closeMinute = 0] = hours.end.split(':').map(Number)
  const open = openHour * 60 + openMinute
  const close = closeHour * 60 + closeMinute
  return [
    { start: startMinutes, end: Math.min(open, endMinutes) },
    { start: Math.max(close, startMinutes), end: endMinutes }
  ].filter(({ start, end }) => end > start)
}

/**
 * Converts a minute after midnight to a percentage of the visible hours.
 */
function position(minutes: number): string {
  return `${((minutes - settings.value.startMinutes) / span.value) * 100}%`
}

/**
 * Converts a number of minutes to a percentage of the visible hours.
 */
function extent(minutes: number): string {
  return `${(minutes / span.value) * 100}%`
}

/**
 * Positions a timed entry in its column, leaving `--calendar-column-end` free on the end side.
 */
function placement(entry: {
  top: number,
  bottom: number,
  left: number,
  width: number,
  layer: number
}): Record<string, string | number> {
  return {
    top: position(entry.top),
    height: `max(18px, ${extent(entry.bottom - entry.top)} - 1px)`,
    left: `calc((100% - var(--calendar-column-end)) * ${entry.left} + 1px)`,
    width: `max(1px, (100% - var(--calendar-column-end)) * ${entry.width} - 3px)`,
    zIndex: entry.layer
  }
}

/**
 * Reports a selected date heading to the host and the enclosing calendar.
 */
function selectDay(day: CalendarDate, event: MouseEvent): void {
  emit('day', day)
  calendar?.clickDay(day, event.currentTarget as HTMLElement)
}
</script>

<template>
  <div
    ref="timeline"
    data-slot="calendar-time-grid"
    :class="cn(calendarTimeGridVariants({ single: days.length === 1 }), props.class)"
    :style="{
      '--calendar-timeline-days': days.length,
      '--calendar-timeline-hours': hours.length,
      '--calendar-timeline-slots': slots.length,
      '--calendar-timeline-slot-ratio': settings.slotMinutes / 60,
    }"
    tabindex="0"
    :aria-label="labels.time"
    @pointerdown="onPointerDown"
    @click.capture="onClickCapture"
  >
    <div ref="body">
      <div :class="calendarTimeGridHeadClasses">
        <div :class="calendarTimeGridColumnsClasses">
          <div
            :class="calendarTimeGridZoneClasses"
            :title="labels.time"
          >
            {{ zone }}
          </div>
          <component
            :is="days.length > 1 ? 'button' : 'div'"
            v-for="{ day } in days"
            :key="day"
            :type="days.length > 1 ? 'button' : undefined"
            :class="cn(calendarTimeGridHeadingVariants({ single: days.length === 1 }))"
            :aria-label="formatDay(day, locale, true)"
            :aria-current="day === today ? 'date' : undefined"
            @click="days.length > 1 && selectDay(day, $event)"
          >
            <span
              :class="cn(calendarTimeGridWeekdayVariants({ today: day === today }))"
              aria-hidden="true"
            >{{
              formatDate(civilDate(day), locale, {
                timeZone: 'UTC',
                weekday: 'short',
              })
            }}</span>
            <span
              :class="
                cn(
                  calendarTimeGridDateVariants({
                    today: day === today,
                    interactive: days.length > 1,
                  }),
                )
              "
              aria-hidden="true"
            >{{ Number(day.slice(-2)) }}</span>
          </component>
        </div>

        <div :class="cn(calendarTimeGridColumnsClasses, calendarTimeGridAllDayClasses)">
          <div :class="calendarTimeGridAllDayGutterClasses">
            <span>{{ labels.allDay }}</span>
            <button
              v-if="allDayCollapsible"
              type="button"
              :class="calendarTimeGridToggleClasses"
              :aria-expanded="allDayExpanded"
              :aria-label="toggleLabel"
              :title="toggleLabel"
              @click="allDayExpanded = !allDayExpanded"
            >
              <ChevronUp
                v-if="allDayExpanded"
                class="size-3.5"
                aria-hidden="true"
              />
              <ChevronDown
                v-else
                class="size-3.5"
                aria-hidden="true"
              />
            </button>
          </div>
          <div :class="calendarTimeGridAllDayEventsClasses">
            <span
              v-for="(day, column) in visibleDays"
              :key="day"
              :class="calendarTimeGridAllDayCellClasses"
              :style="{
                gridColumn: column + 1,
                gridRow: `1 / span ${allDayShownLanes + (allDayHidden.length ? 1 : 0)}`,
              }"
              :data-calendar-day="day"
            />
            <CalendarEvent
              v-for="segment in allDay"
              :key="segment.event.id"
              :event="segment.event"
              :locale="locale"
              :continues-before="segment.continuesBefore"
              :continues-after="segment.continuesAfter"
              :resizable="!segment.continuesAfter"
              :style="{
                gridColumn: `${segment.start + 1} / span ${segment.span}`,
                gridRow: segment.lane + 1,
              }"
              variant="bar"
              @select="emit('select', $event)"
            />
            <template
              v-for="(entry, column) in allDayHidden"
              :key="entry.day"
            >
              <button
                v-if="entry.count"
                type="button"
                :class="calendarTimeGridMoreClasses"
                :style="{ gridColumn: column + 1, gridRow: allDayShownLanes + 1 }"
                @click="allDayExpanded = true"
              >
                +{{ entry.count }} {{ labels.more }}
              </button>
            </template>
          </div>
        </div>
      </div>

      <div
        ref="grid"
        :class="calendarTimeGridColumnsClasses"
      >
        <div
          :class="calendarTimeGridHoursClasses"
          aria-hidden="true"
        >
          <span
            v-for="(hour, index) in hours"
            :key="hour"
            :class="calendarTimeGridHourClasses"
          >{{
            index === 0 ? '' : formatHour(hour, locale)
          }}</span>
        </div>
        <div
          v-for="{ day, entries, closed } in days"
          :key="day"
          :class="cn(calendarTimeGridColumnVariants({ today: day === today }))"
          :aria-label="formatDay(day, locale)"
          :data-today="day === today ? '' : undefined"
          :data-weekend="[0, 6].includes(civilDate(day).getUTCDay()) ? '' : undefined"
          :data-calendar-day="day"
          data-calendar-timed
        >
          <div
            aria-hidden="true"
            :class="calendarTimeGridRulesClasses"
          >
            <span
              v-for="slot in slots"
              :key="slot.index"
              :class="cn(calendarTimeGridRuleVariants({ hour: slot.hour }))"
            />
          </div>
          <span
            v-for="block in closed"
            :key="block.start"
            :class="calendarTimeGridClosedClasses"
            :style="{ top: position(block.start), height: extent(block.end - block.start) }"
            aria-hidden="true"
          />
          <CalendarEvent
            v-for="entry in entries"
            :key="entry.event.id"
            :event="entry.event"
            :locale="locale"
            :day="day"
            :resizable="entry.resizable"
            :compact="entry.compact"
            :style="placement(entry)"
            variant="timed"
            @select="emit('select', $event)"
          />
          <span
            v-if="
              day === today &&
                currentMinute >= settings.startMinutes &&
                currentMinute < settings.endMinutes
            "
            :class="calendarTimeGridNowClasses"
            :style="{ top: position(currentMinute) }"
            :title="nowLabel"
            aria-hidden="true"
          />
        </div>
      </div>
    </div>
  </div>
</template>
