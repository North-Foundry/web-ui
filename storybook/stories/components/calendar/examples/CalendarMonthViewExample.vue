<script setup lang="ts">
import { ref } from 'vue'
import {
  CalendarMonthView,
  addDays,
  dateKey,
  type CalendarDate,
  type CalendarEntry,
  type CalendarEventSelection
} from '@north-foundry/web-ui/calendar'

const today = dateKey(new Date())
const date = addDays(today, 4)
const announcement = ref('Choose a date or event.')

const events: CalendarEntry[] = [
  {
    id: 'studio-closure',
    title: 'Studio closed',
    kind: 'all-day',
    start: addDays(today, 2),
    end: addDays(today, 5)
  },
  ...['Design review', 'Materials call', 'Prototype check', 'Team sync'].map(
    (title, index): CalendarEntry => ({
      id: `meeting-${index}`,
      title,
      kind: 'instant',
      start: new Date(`${addDays(today, 4)}T${10 + index}:00:00`).getTime(),
      end: new Date(`${addDays(today, 4)}T${10 + index}:45:00`).getTime()
    })
  )
]

/**
 * Reports which date the user chose from the month grid.
 */
function selectDay(day: CalendarDate): void {
  announcement.value = `Selected ${day}`
}

/**
 * Announces the selected event without opening a dialog.
 */
function selectEvent(selection: CalendarEventSelection): void {
  announcement.value = `Selected event: ${selection.event.title}`
}

/**
 * Shows all entries for the selected date when its overflow control is pressed.
 */
function showOverflow(day: CalendarDate, entries: CalendarEntry[]): void {
  announcement.value = `Events on ${day}: ${entries.map(({ title }) => title).join(', ')}`
}
</script>

<template>
  <section class="space-y-3 p-4">
    <div class="overflow-hidden rounded border">
      <CalendarMonthView
        :date="date"
        :today="today"
        :week-starts-on="1"
        :events="events"
        locale="en-US"
        @day="selectDay"
        @select="selectEvent"
        @overflow="showOverflow"
      />
    </div>
    <p
      class="text-control text-muted-foreground"
      aria-live="polite"
    >
      {{ announcement }}
    </p>
  </section>
</template>
