<script setup lang="ts">
import { CalendarEventDetails, dateKey, type CalendarEntry } from '@north-foundry/web-ui/calendar';

const today = dateKey(new Date());

const event: CalendarEntry = {
  id: 'harbor-walk',
  title: 'Harbor walk and sketching',
  kind: 'floating',
  start: `${today}T16:30:00`,
  end: `${today}T18:00:00`,
  description: 'Sketch outdoors after a short walk along the harbor.',
  location: 'Old Harbor, pier entrance',
  status: 'CONFIRMED',
  categories: ['Outdoors', 'Art'],
  metadata: [{ label: 'Bring', value: 'Sketchbook and pencils' }],
};
</script>

<template>
  <article class="max-w-lg rounded-md border bg-card p-5">
    <h2 class="text-lg font-semibold">{{ event.title }}</h2>
    <CalendarEventDetails :event="event" />
  </article>
</template>
