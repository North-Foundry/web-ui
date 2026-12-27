<script setup lang="ts">
import { ref } from 'vue'
import {
  CalendarEvent,
  dateKey,
  type CalendarEntry,
  type CalendarEventSelection
} from '@north-foundry/web-ui/calendar'

const today = dateKey(new Date())
const event: CalendarEntry = {
  id: 'design-review',
  title: 'Design review',
  kind: 'instant',
  start: new Date(`${today}T10:00:00`).getTime(),
  end: new Date(`${today}T11:00:00`).getTime(),
  location: 'Studio meeting room',
  color: 'var(--signal)'
}
const announcement = ref('Select the event to see its emitted data.')

/**
 * Shows the event title and the trigger element reported by the component.
 */
function selectEvent(selection: CalendarEventSelection): void {
  announcement.value = `${selection.event.title} selected; trigger is ${selection.trigger.tagName.toLowerCase()}.`
}
</script>

<template>
  <section class="space-y-3 p-6">
    <div class="max-w-sm">
      <CalendarEvent
        :event="event"
        variant="agenda"
        locale="en-US"
        @select="selectEvent"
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
