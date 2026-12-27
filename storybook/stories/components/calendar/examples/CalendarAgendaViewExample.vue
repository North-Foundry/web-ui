<script setup lang="ts">
import { ref } from 'vue'
import {
  CalendarAgendaView,
  addDays,
  dateKey,
  viewRange,
  type CalendarEntry
} from '@north-foundry/web-ui/calendar'

const range = viewRange(dateKey(new Date()), 'agenda')
const selection = ref('')

const events: CalendarEntry[] = [
  {
    id: 'field-workshop',
    title: 'Field research workshop',
    kind: 'all-day',
    start: addDays(range.start, -2),
    end: addDays(range.start, 3)
  }
]
</script>

<template>
  <div class="rounded border">
    <CalendarAgendaView
      :range="range"
      :events="events"
      @select="selection = $event.event.title"
    />
  </div>
  <p
    class="mt-3 text-control text-muted-foreground"
    aria-live="polite"
  >
    {{ selection ? `Selected: ${selection}` : 'Select an agenda entry.' }}
  </p>
</template>
