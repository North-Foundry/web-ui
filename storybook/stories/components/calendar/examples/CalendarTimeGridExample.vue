<script setup lang="ts">
import { ref } from 'vue'
import {
  CalendarTimeGrid,
  dateKey,
  viewRange,
  type CalendarEntry,
  type CalendarEventSelection
} from '@north-foundry/web-ui/calendar'

const now = new Date()
const today = dateKey(now)
// Use 'day' instead of 'week' to render one column.
const range = viewRange(today, 'week')
const message = ref('Select an event or a day header.')

const events: CalendarEntry[] = [
  {
    id: 'design-review',
    title: 'Design review',
    kind: 'floating',
    start: `${today}T09:00:00`,
    end: `${today}T10:30:00`
  },
  {
    id: 'research-sync',
    title: 'Research sync',
    kind: 'floating',
    start: `${today}T09:45:00`,
    end: `${today}T11:00:00`
  }
]

/**
 * Reports which event was selected in the grid.
 */
function select({ event }: CalendarEventSelection): void {
  message.value = `Selected: ${event.title}`
}
</script>

<template>
  <div class="overflow-hidden rounded border">
    <CalendarTimeGrid
      :range="range"
      :events="events"
      :now="now"
      @select="select"
      @day="message = `Selected day: ${$event}`"
    />
  </div>
  <p
    class="mt-3 text-control text-muted-foreground"
    aria-live="polite"
  >
    {{ message }}
  </p>
</template>
