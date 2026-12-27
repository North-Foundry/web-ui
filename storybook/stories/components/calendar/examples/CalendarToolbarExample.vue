<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  CalendarToolbar,
  dateKey,
  formatPeriod,
  movePeriod,
  type BuiltInCalendarView,
  type CalendarDate,
  type CalendarView
} from '@north-foundry/web-ui/calendar'

const date = ref<CalendarDate>(dateKey(new Date()))
const views: BuiltInCalendarView[] = ['month', 'week', 'day', 'agenda']
const view = ref<BuiltInCalendarView>('month')
const period = computed(() => formatPeriod(date.value, view.value, 'en-US'))
const announcement = ref('')

/**
 * Moves the current date by one period in the selected view.
 */
function move(direction: -1 | 1): void {
  date.value = movePeriod(date.value, view.value, direction)
  announcement.value = `Showing ${period.value}`
}

/**
 * Accepts the views this example can format.
 */
function selectView(next: CalendarView): void {
  const match = views.find((option) => option === next)
  if (match) {
    view.value = match
  }
}

/**
 * Returns the toolbar to the current date.
 */
function goToToday(): void {
  date.value = dateKey(new Date())
  announcement.value = 'Showing today'
}
</script>

<template>
  <section class="space-y-3 p-6">
    <CalendarToolbar
      :period="period"
      :view="view"
      locale="en-US"
      @move="move"
      @today="goToToday"
      @update:view="selectView"
    />
    <p
      class="text-control text-muted-foreground"
      aria-live="polite"
    >
      {{ announcement || `Current view: ${view}` }}
    </p>
  </section>
</template>
