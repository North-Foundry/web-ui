<script setup lang="ts">
import { ref } from 'vue';
import {
  CalendarRoot,
  addDays,
  agendaView,
  dateKey,
  defineCalendarView,
  monthView,
  startOfWeek,
  timeGridView,
  workWeekView,
  type CalendarEntry,
  type CalendarEventChange,
  type CalendarView,
} from '@north-foundry/web-ui/calendar';
import StatusBoardView from './StatusBoardView.vue';

const monday = startOfWeek(dateKey(new Date()), 1);
const view = ref<CalendarView>('work-week');

const views = [
  workWeekView(),
  timeGridView({ id: 'three-days', days: 3 }),
  monthView(),
  agendaView({ id: 'next-two-weeks', label: 'Next 14 days', days: 14 }),
  defineCalendarView({
    id: 'board',
    label: 'Status board',
    component: StatusBoardView,
    range: (date, { weekStartsOn }) => {
      const start = startOfWeek(date, weekStartsOn);
      return { start, end: addDays(start, 14) };
    },
    move: (date, direction) => addDays(date, direction * 14),
  }),
];

/**
 * Returns a floating wall time a number of days after this week's Monday.
 */
function at(offset: number, hour: number, minute = 0): string {
  const time = [hour, minute, 0].map((part) => String(part).padStart(2, '0')).join(':');
  return `${addDays(monday, offset)}T${time}`;
}

const events = ref<CalendarEntry[]>(
  [
    { id: 'kickoff', title: 'Kickoff', status: 'CONFIRMED', day: 0, hours: [9, 10.5] },
    { id: 'supplier', title: 'Supplier call', status: 'TENTATIVE', day: 1, hours: [11, 12] },
    { id: 'prototype', title: 'Prototype review', status: 'CONFIRMED', day: 2, hours: [14, 16] },
    { id: 'retro', title: 'Retrospective', status: 'CANCELLED', day: 3, hours: [17, 18] },
  ].map(({ day, hours: [start = 0, end = 0], ...fields }) => ({
    ...fields,
    kind: 'floating',
    start: at(day, Math.floor(start), (start % 1) * 60),
    end: at(day, Math.floor(end), (end % 1) * 60),
  })),
);

/**
 * Applies a moved or resized entry.
 */
function change({ next }: CalendarEventChange): void {
  events.value = events.value.map((event) => (event.id === next.id ? next : event));
}
</script>

<template>
  <CalendarRoot
    v-model:view="view"
    :events="events"
    :views="views"
    editable
    event-variant="soft"
    :slot-minutes="15"
    :day-start-hour="7"
    :day-end-hour="21"
    :business-hours="{ start: '09:00', end: '18:00' }"
    @event-change="change"
  />
</template>
