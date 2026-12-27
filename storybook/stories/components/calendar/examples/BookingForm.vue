<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@north-foundry/web-ui/button'
import { eventDateLabel, type CalendarEventDraft } from '@north-foundry/web-ui/calendar'
import { Input } from '@north-foundry/web-ui/input'
import { Label } from '@north-foundry/web-ui/label'
import { RadioGroup, RadioGroupItem } from '@north-foundry/web-ui/radio-group'
import { type Booking, ROOM_COLORS, ROOMS } from './booking'

/**
 * The host app's own booking form, rendered by the calendar's `event-editor` slot.
 */
const props = defineProps<{
  draft: CalendarEventDraft<Booking>,
  mode: 'create' | 'edit'
}>()
const emit = defineEmits<{
  submit: [draft: CalendarEventDraft<Booking>],
  cancel: []
}>()

const title = ref(props.draft.title)
const room = ref<Booking['room']>(props.draft.data?.room ?? 'North room')
const guests = ref(props.draft.data?.guests ?? 1)

/**
 * Sends the draft with the booking fields and the room colour.
 */
function submit(): void {
  emit('submit', {
    ...props.draft,
    title: title.value.trim() || 'Booking',
    color: ROOM_COLORS[room.value],
    data: { room: room.value, guests: Number(guests.value) }
  })
}

/**
 * Narrows the radio group's value to a room.
 */
function selectRoom(value: unknown): void {
  const match = ROOMS.find((option) => option === value)
  if (match) {
    room.value = match
  }
}
</script>

<template>
  <form
    class="mt-4 grid gap-4"
    @submit.prevent="submit"
  >
    <p class="text-control text-muted-foreground">{{ eventDateLabel({ ...draft, id: '' }, 'en-US') }}</p>
    <div class="grid gap-1.5">
      <Label for="booking-title">Booking name</Label>
      <Input
        id="booking-title"
        v-model="title"
        autocomplete="off"
      />
    </div>
    <fieldset class="grid gap-2">
      <legend class="mb-2 text-control font-medium">Room</legend>
      <RadioGroup
        :model-value="room"
        @update:model-value="selectRoom"
      >
        <label
          v-for="option in ROOMS"
          :key="option"
          class="flex items-center gap-2 text-control"
        >
          <RadioGroupItem :value="option" /> {{ option }}
        </label>
      </RadioGroup>
    </fieldset>
    <div class="grid gap-1.5">
      <Label for="booking-guests">Guests</Label>
      <Input
        id="booking-guests"
        v-model="guests"
        type="number"
        min="1"
      />
    </div>
    <div class="flex justify-end gap-2">
      <Button
        type="button"
        variant="ghost"
        @click="emit('cancel')"
      >
        Cancel
      </Button>
      <Button type="submit">{{ mode === 'create' ? 'Book room' : 'Save booking' }}</Button>
    </div>
  </form>
</template>
