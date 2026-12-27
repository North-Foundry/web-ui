<script setup lang="ts">
import { computed } from 'vue'
import { CalendarEvent, eventDateLabel, useCalendar } from '@north-foundry/web-ui/calendar'

/**
 * A custom view: the visible entries grouped by status. It reads everything from the calendar
 * context, and `CalendarEvent` keeps the calendar's click, details and editing behaviour.
 */
const calendar = useCalendar()
const columns = computed(() =>
  ['TENTATIVE', 'CONFIRMED', 'CANCELLED'].map((status) => ({
    status,
    label: calendar.labels.value.statuses[status] ?? status,
    events: calendar.events.value.filter((event) => (event.status ?? 'TENTATIVE') === status)
  }))
)
</script>

<template>
  <div class="grid flex-1 gap-3 p-4 sm:grid-cols-3">
    <section
      v-for="column in columns"
      :key="column.status"
      class="rounded border bg-muted/40 p-2"
    >
      <h3 class="px-1 pb-2 text-control font-semibold">
        {{ column.label }} <span class="text-muted-foreground">{{ column.events.length }}</span>
      </h3>
      <ul class="grid gap-1">
        <li
          v-for="event in column.events"
          :key="event.id"
        >
          <CalendarEvent
            :event="event"
            variant="agenda"
          />
          <p class="px-2 pb-1 text-micro text-muted-foreground">
            {{ eventDateLabel(event, calendar.locale.value) }}
          </p>
        </li>
      </ul>
    </section>
  </div>
</template>
