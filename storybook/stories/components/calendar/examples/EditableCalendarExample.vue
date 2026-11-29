<script setup lang="ts">
import { ref } from 'vue';
import { Plus } from '@lucide/vue';
import { Button } from '@north-foundry/web-ui/button';
import {
  CalendarRoot,
  addDays,
  dateKey,
  startOfWeek,
  timedDraft,
  type CalendarEntry,
  type CalendarEventChange,
  type CalendarEventDraft,
  type CalendarRootExposed,
  type CalendarView,
} from '@north-foundry/web-ui/calendar';

const today = dateKey(new Date());
const monday = startOfWeek(today, 1);
const view = ref<CalendarView>('week');
const calendar = ref<CalendarRootExposed>();
const log = ref('Drag an event, resize its lower edge, or drag over empty space to create one.');

/**
 * Returns a browser-local instant a number of days after this week's Monday.
 */
function at(day: number, time: string): number {
  return new Date(`${addDays(monday, day)}T${time}:00`).getTime();
}

/**
 * Builds a timed sample entry for this week.
 */
function meeting(
  id: string,
  title: string,
  day: number,
  start: string,
  end: string,
  fields: Partial<CalendarEntry> = {},
): CalendarEntry {
  const entry = { id, title, kind: 'instant', start: at(day, start), end: at(day, end) };
  return { ...entry, ...fields } as CalendarEntry;
}

/**
 * Builds an all-day sample entry for this week; `days` is its length.
 */
function allDay(
  id: string,
  title: string,
  day: number,
  days = 1,
  fields: Partial<CalendarEntry> = {},
): CalendarEntry {
  const start = addDays(monday, day);
  const entry = { id, title, kind: 'all-day', start, end: addDays(start, days) };
  return { ...entry, ...fields } as CalendarEntry;
}

const events = ref<CalendarEntry[]>([
  ...[0, 1, 2, 3, 4].map((day) => meeting(`standup-${day}`, 'Standup', day, '09:30', '09:45')),
  meeting('review', 'Design review', 0, '11:00', '12:30', {
    location: 'Studio',
    color: 'var(--annotation)',
  }),
  meeting('one-on-one', '1:1 with Priya', 0, '11:30', '12:00'),
  meeting('lunch', 'Team lunch', 0, '13:00', '14:00', { color: 'var(--link)' }),
  meeting('workshop', 'Client workshop', 1, '10:00', '13:00', { location: 'North room' }),
  meeting('call', 'Supplier call', 1, '10:30', '11:30', { color: 'var(--destructive)' }),
  meeting('prep', 'Demo prep', 1, '12:00', '12:30', { color: 'var(--annotation)' }),
  meeting('focus', 'Focus time', 2, '14:00', '17:00', { color: 'var(--annotation)' }),
  meeting('interview', 'Interview', 2, '15:00', '16:00', { color: 'var(--destructive)' }),
  { id: 'offsite', title: 'Team offsite', kind: 'instant', start: at(3, '09:00'), end: at(4, '17:00') },
  meeting('lunch-sam', 'Lunch with Sam', 5, '12:30', '13:30', { color: 'var(--link)' }),
  meeting('gym', 'Gym', 5, '18:00', '19:00', { color: 'var(--annotation)' }),
  allDay('release', 'Release week', 0, 5, { color: 'var(--annotation)' }),
  allDay('launch', 'Marketing launch', 2),
  allDay('birthday', "Lena's birthday", 2, 1, { color: 'var(--link)' }),
  allDay('closed', 'Studio closed', 2, 1, { color: 'var(--destructive)' }),
  allDay('holiday', 'Public holiday', 6, 1, { editable: false, color: 'var(--destructive)' }),
]);

/**
 * Stores a new entry from the built-in editor.
 */
function create(draft: CalendarEventDraft): void {
  const id = crypto.randomUUID();
  events.value = [...events.value, { ...draft, id } as CalendarEntry];
  log.value = `Created "${draft.title || 'untitled'}".`;
}

/**
 * Applies a moved, resized or edited entry.
 */
function change({ next, source }: CalendarEventChange): void {
  events.value = events.value.map((event) => (event.id === next.id ? next : event));
  log.value = `Updated "${next.title}" (${source}).`;
}

/**
 * Removes an entry deleted from its details.
 */
function remove(entry: CalendarEntry): void {
  events.value = events.value.filter(({ id }) => id !== entry.id);
  log.value = `Deleted "${entry.title}".`;
}
</script>

<template>
  <CalendarRoot
    ref="calendar"
    v-model:view="view"
    :events="events"
    editable
    selectable
    :snap-minutes="15"
    @event-create="create"
    @event-change="change"
    @event-delete="remove"
  >
    <template #toolbar-actions>
      <Button
        type="button"
        class="h-9"
        @click="calendar?.createEvent(timedDraft(today, 14 * 60, 15 * 60, 'instant'))"
      >
        <Plus aria-hidden="true" /> New event
      </Button>
    </template>
  </CalendarRoot>
  <p class="mt-3 text-sm text-muted-foreground" aria-live="polite">{{ log }}</p>
</template>
