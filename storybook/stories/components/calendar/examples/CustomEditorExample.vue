<script setup lang="ts">
import { ref } from 'vue';
import {
  CalendarRoot,
  dateKey,
  type CalendarEntry,
  type CalendarEventChange,
  type CalendarEventDraft,
  type CalendarView,
} from '@north-foundry/web-ui/calendar';
import BookingForm from './BookingForm.vue';
import { type Booking, ROOM_COLORS } from './booking';

const today = dateKey(new Date());
const view = ref<CalendarView>('week');
const events = ref<CalendarEntry<Booking>[]>([
  {
    id: 'glaze',
    title: 'Glaze testing',
    kind: 'floating',
    start: `${today}T10:00:00`,
    end: `${today}T12:00:00`,
    color: ROOM_COLORS.Workshop,
    data: { room: 'Workshop', guests: 4 },
  },
]);

/**
 * Stores a new booking.
 */
function create(draft: CalendarEventDraft<Booking>): void {
  events.value = [...events.value, { ...draft, id: crypto.randomUUID() } as CalendarEntry<Booking>];
}

/**
 * Applies a moved, resized or edited booking.
 */
function change({ next }: CalendarEventChange<Booking>): void {
  events.value = events.value.map((event) => (event.id === next.id ? next : event));
}

/**
 * Removes a booking deleted from its details.
 */
function remove(entry: CalendarEntry<Booking>): void {
  events.value = events.value.filter(({ id }) => id !== entry.id);
}
</script>

<template>
  <CalendarRoot
    v-model:view="view"
    :events="events"
    :views="['week', 'day', 'month']"
    editable
    selectable
    create-kind="floating"
    surface="dialog"
    @event-create="create"
    @event-change="change"
    @event-delete="remove"
  >
    <template #event-editor="{ draft, mode, submit, cancel }">
      <BookingForm :draft="draft" :mode="mode" @submit="submit" @cancel="cancel" />
    </template>
  </CalendarRoot>
</template>
