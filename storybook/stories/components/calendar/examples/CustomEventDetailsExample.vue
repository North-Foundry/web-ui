<script setup lang="ts">
import { Button } from '@north-foundry/web-ui/button'
import { CalendarRoot, addDays, dateKey, type CalendarEntry } from '@north-foundry/web-ui/calendar'

const today = dateKey(new Date())
const events: CalendarEntry[] = [
  {
    id: 'studio-workshop',
    kind: 'all-day',
    title: 'Field notes workshop',
    start: today,
    end: addDays(today, 1),
    description: 'Bring your notebook to the studio session.'
  }
]
</script>

<template>
  <CalendarRoot :events="events">
    <template #event-details="{ event, close }">
      <div class="mt-4 space-y-4">
        <p>{{ event.description }}</p>
        <Button
          type="button"
          variant="outline"
          @click="close"
        >
          Close details
        </Button>
      </div>
    </template>
  </CalendarRoot>
</template>
