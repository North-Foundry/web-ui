<script setup lang="ts">
import { ref } from 'vue'
import {
  CalendarRoot,
  addDays,
  dateKey,
  type CalendarEntry,
  type CalendarView,
  type DateRange
} from '@north-foundry/web-ui/calendar'

const today = dateKey(new Date())
const date = ref(today)
const view = ref<CalendarView>('month')
const range = ref<DateRange>()

const events: CalendarEntry[] = [
  {
    id: 'open-studio',
    kind: 'all-day',
    title: 'Open studio',
    start: today,
    end: addDays(today, 3),
    location: 'North Foundry studio'
  },
  {
    id: 'design-review',
    kind: 'floating',
    title: 'Design review',
    start: `${today}T10:00:00`,
    end: `${today}T11:30:00`
  },
  {
    id: 'materials-call',
    kind: 'floating',
    title: 'Materials call',
    start: `${today}T10:45:00`,
    end: `${today}T12:00:00`
  },
  {
    id: 'prototype-check',
    kind: 'floating',
    title: 'Prototype check',
    start: `${today}T13:00:00`,
    end: `${today}T13:45:00`
  }
]
</script>

<template>
  <CalendarRoot
    v-model:date="date"
    v-model:view="view"
    :events="events"
    @range-change="range = $event"
  />
  <p
    v-if="range"
    class="mt-3 text-control text-muted-foreground"
    aria-live="polite"
  >
    Visible range: {{ range.start }} to {{ range.end }} (exclusive)
  </p>
</template>
