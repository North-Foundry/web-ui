<script setup lang="ts">
import { ref } from 'vue'
import { Copy, DoorOpen, Lock } from '@lucide/vue'
import { Avatar, DropdownMenuItem } from '@north-foundry/web-ui'
import { Badge } from '@north-foundry/web-ui/badge'
import {
  CalendarRoot,
  dateKey,
  shiftEvent,
  type CalendarEntry,
  type CalendarEventChange,
  type CalendarView
} from '@north-foundry/web-ui/calendar'

/** The host's own payload, typed through every slot and event. */
interface Booking {
  owner: string,
  room: string,
  priority: 'normal' | 'high'
}

const me = 'Ada Lovelace'
const today = dateKey(new Date())
const view = ref<CalendarView>('day')

/**
 * Returns a floating wall time on today's date.
 */
function at(time: string): string {
  return `${today}T${time}:00`
}

const events = ref<CalendarEntry<Booking>[]>([
  {
    id: 'crit',
    title: 'Portfolio crit',
    kind: 'floating',
    start: at('10:00'),
    end: at('11:30'),
    data: { owner: me, room: 'North room', priority: 'high' }
  },
  {
    id: 'kiln',
    title: 'Kiln firing',
    kind: 'floating',
    start: at('13:00'),
    end: at('16:00'),
    color: 'var(--destructive)',
    data: { owner: 'Grace Hopper', room: 'Workshop', priority: 'normal' }
  },
  {
    id: 'sketch',
    title: 'Sketch club',
    kind: 'floating',
    start: at('17:00'),
    end: at('18:00'),
    color: 'var(--annotation)',
    data: { owner: me, room: 'Library', priority: 'normal' }
  }
])

/**
 * Applies a moved or resized booking.
 */
function change({ next }: CalendarEventChange<Booking>): void {
  events.value = events.value.map((event) => (event.id === next.id ? next : event))
}

/**
 * Copies a booking's room to the clipboard.
 */
function copyRoom(event: CalendarEntry<Booking>): void {
  void navigator.clipboard?.writeText(event.data?.room ?? '')
}

/**
 * Adds a copy of a booking one hour later.
 */
function duplicate(event: CalendarEntry<Booking>, close: () => void): void {
  const copy = shiftEvent(event, { minutes: 60 })
  events.value = [
    ...events.value,
    { ...copy, id: crypto.randomUUID(), title: `${event.title} (copy)` }
  ]
  close()
}
</script>

<template>
  <CalendarRoot
    v-model:view="view"
    :events="events"
    :views="['day', 'week']"
    :editable="(event) => event.data?.owner === me"
    :event-attrs="(event) => ({ 'data-priority': event.data?.priority })"
    :day-start-hour="8"
    :day-end-hour="20"
    @event-change="change"
  >
    <template #event="{ event, timeLabel, variant }">
      <span class="flex min-w-0 items-center gap-1.5">
        <Lock
          v-if="event.data?.owner !== me"
          class="size-3 shrink-0 opacity-80"
          aria-hidden="true"
        />
        <span class="truncate font-medium">{{ event.title }}</span>
      </span>
      <span
        v-if="variant === 'timed'"
        class="truncate opacity-85"
      >
        {{ timeLabel }} · {{ event.data?.room }}
      </span>
    </template>

    <template #event-menu="{ event, close }">
      <DropdownMenuItem @select="duplicate(event, close)">
        <Copy aria-hidden="true" /> Duplicate
      </DropdownMenuItem>
      <DropdownMenuItem @select="copyRoom(event)">
        <DoorOpen aria-hidden="true" /> Copy room name
      </DropdownMenuItem>
    </template>

    <template #event-details="{ event }">
      <div class="mt-4 flex items-center gap-3">
        <Avatar
          :name="event.data?.owner ?? ''"
          size="md"
        />
        <div class="min-w-0">
          <p class="text-control font-medium">{{ event.data?.owner }}</p>
          <p class="text-control text-muted-foreground">{{ event.data?.room }}</p>
        </div>
        <Badge
          v-if="event.data?.priority === 'high'"
          variant="destructive"
          class="ms-auto"
        >
          High priority
        </Badge>
      </div>
      <p
        v-if="event.data?.owner !== me"
        class="mt-4 text-control text-muted-foreground"
      >
        Only {{ event.data?.owner }} can move this booking.
      </p>
    </template>
  </CalendarRoot>
</template>

<style scoped>
:deep([data-priority='high']) {
  outline: 1px solid var(--destructive);
  outline-offset: -1px;
}
</style>
