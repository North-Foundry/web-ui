<script setup lang="ts">
import { computed, ref } from 'vue'
import { X } from '@lucide/vue'
import { Button } from '@north-foundry/web-ui/button'
import {
  CalendarEventDetails,
  CalendarRoot,
  CalendarToolbar,
  CalendarViewport,
  addDays,
  dateKey,
  type CalendarDayIntent,
  type CalendarEntry,
  type CalendarEventIntent,
  type CalendarRangeIntent,
  type CalendarView
} from '@north-foundry/web-ui/calendar'

const today = dateKey(new Date())
const view = ref<CalendarView>('month')
const selectedId = ref<string>()
const notice = ref('Click an event, a date or an empty day.')
const events = ref<CalendarEntry[]>([
  {
    id: 'audit',
    title: 'Safety audit',
    kind: 'all-day',
    start: today,
    end: addDays(today, 1),
    description: 'The calendar reports the click; the host decides what to show.'
  }
])
const selected = computed(() => events.value.find(({ id }) => id === selectedId.value))

/**
 * Shows the clicked entry in the side panel instead of the built-in surface.
 */
function openPanel({ event }: CalendarEventIntent): void {
  selectedId.value = event.id
}

/**
 * Keeps the month view open when a date is clicked.
 */
function keepMonth(intent: CalendarDayIntent): void {
  intent.preventDefault()
  notice.value = `Date clicked: ${intent.date}. The default switch to the day view was cancelled.`
}

/**
 * Reports a selected range; the host could open its own creation flow here.
 */
function selectRange({ draft }: CalendarRangeIntent): void {
  notice.value = `Range selected: ${String(draft.start)} to ${String(draft.end)} (exclusive).`
}
</script>

<template>
  <CalendarRoot
    v-model:view="view"
    :events="events"
    surface="none"
    selectable
    @event-click="openPanel"
    @day-click="keepMonth"
    @range-select="selectRange"
  >
    <CalendarToolbar />
    <p
      class="border-b px-4 py-2 text-control text-muted-foreground"
      aria-live="polite"
    >
      {{ notice }}
    </p>
    <div class="flex min-h-0 flex-1">
      <CalendarViewport class="min-w-0" />
      <aside
        v-if="selected"
        class="w-80 shrink-0 border-l p-4"
        aria-label="Event panel"
      >
        <div class="flex items-start justify-between gap-2">
          <h3 class="text-heading font-semibold">{{ selected.title }}</h3>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close panel"
            @click="selectedId = undefined"
          >
            <X aria-hidden="true" />
          </Button>
        </div>
        <CalendarEventDetails :event="selected" />
      </aside>
    </div>
  </CalendarRoot>
</template>
