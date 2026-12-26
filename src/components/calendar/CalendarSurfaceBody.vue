<script setup lang="ts">
import { EllipsisVertical, Pencil, Trash2, X } from '@lucide/vue'
import { computed, type Component } from 'vue'
import { Button } from '../button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '../dropdown-menu'
import CalendarEvent from './CalendarEvent.vue'
import CalendarEventDetails from './CalendarEventDetails.vue'
import CalendarEventEditor from './CalendarEventEditor.vue'
import { useCalendar } from './composables/context'
import { eventDateLabel, formatDay } from './core/format'
import {
  calendarSurfaceBarClasses,
  calendarSurfaceHeaderClasses,
  calendarSurfaceMarkClasses,
  calendarSurfaceOverflowClasses,
  calendarSurfaceTitleClasses,
  type CalendarSurfaceView
} from './CalendarSurfaceBody'
import type { CalendarEventDraft } from './core/model'
import { CalendarSlotOutlet, hasCalendarSlot } from './composables/slots'

const props = defineProps<{
  view: CalendarSurfaceView,
  /** Renders the heading, such as a dialog title. */
  titleAs: Component | string,
  /** Renders the description, such as a dialog description. */
  descriptionAs: Component | string,
  titleId?: string
}>()
const emit = defineEmits<{
  close: [],
  edit: [],
  remove: [],
  submit: [draft: CalendarEventDraft],
  cancel: []
}>()

const calendar = useCalendar()
const hasMenu = hasCalendarSlot('event-menu')
const labels = computed(() => calendar.labels.value)
const locale = computed(() => calendar.locale.value)
const event = computed(() =>
  props.view.mode === 'details' || props.view.mode === 'edit' ? props.view.event : undefined
)
const permissions = computed(() => (event.value ? calendar.permissions(event.value) : undefined))
const editorDraft = computed<CalendarEventDraft | undefined>(() => {
  if (props.view.mode === 'create') {
    return props.view.draft
  }
  return props.view.mode === 'edit' ? props.view.event : undefined
})
const title = computed(() => {
  if (props.view.mode === 'overflow') {
    return formatDay(props.view.day, locale.value, true)
  }
  if (props.view.mode === 'create') {
    return labels.value.newEvent
  }
  return props.view.event.title || labels.value.untitled
})
const description = computed(() => {
  if (props.view.mode === 'overflow') {
    return calendar.period.value
  }
  return eventDateLabel(
    props.view.mode === 'create' ? { ...props.view.draft, id: '' } : props.view.event,
    locale.value
  )
})
const color = computed(() => {
  if (props.view.mode === 'overflow') {
    return undefined
  }
  return (props.view.mode === 'create' ? props.view.draft : props.view.event).color
})

/**
 * Closes the surface; passed to the host's slots.
 */
function close(): void {
  emit('close')
}

/**
 * Switches the surface to the editor; passed to the host's slots.
 */
function edit(): void {
  emit('edit')
}

/**
 * Sends edited values; passed to the host's editor slot.
 */
function submit(draft: CalendarEventDraft): void {
  emit('submit', draft)
}

/**
 * Leaves the editor; passed to the host's editor slot.
 */
function cancel(): void {
  emit('cancel')
}
</script>

<template>
  <div :class="calendarSurfaceBarClasses">
    <template v-if="view.mode === 'details' && event">
      <CalendarSlotOutlet
        name="event-actions"
        :scope="{ event, close, edit }"
      />
      <Button
        v-if="permissions?.edit"
        type="button"
        variant="ghost"
        size="icon-sm"
        :aria-label="labels.edit"
        :title="labels.edit"
        @click="edit"
      >
        <Pencil aria-hidden="true" />
      </Button>
      <Button
        v-if="permissions?.delete"
        type="button"
        variant="ghost"
        size="icon-sm"
        :aria-label="labels.delete"
        :title="labels.delete"
        @click="emit('remove')"
      >
        <Trash2 aria-hidden="true" />
      </Button>
      <DropdownMenu v-if="hasMenu">
        <DropdownMenuTrigger as-child>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            :aria-label="labels.actions"
            :title="labels.actions"
          >
            <EllipsisVertical aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          class="min-w-44"
        >
          <CalendarSlotOutlet
            name="event-menu"
            :scope="{ event, close, edit }"
          />
        </DropdownMenuContent>
      </DropdownMenu>
    </template>
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      :aria-label="labels.close"
      :title="labels.close"
      @click="close"
    >
      <X aria-hidden="true" />
    </Button>
  </div>
  <header :class="calendarSurfaceHeaderClasses">
    <span
      v-if="view.mode !== 'overflow'"
      :class="calendarSurfaceMarkClasses"
      :style="{ '--calendar-event-color': color ?? 'var(--color-signal)' }"
      aria-hidden="true"
    />
    <component
      :is="titleAs"
      :id="titleId"
      :class="calendarSurfaceTitleClasses"
    >
      {{ title }}
    </component>
  </header>
  <component
    :is="descriptionAs"
    class="sr-only"
  >
    {{ description }}
  </component>

  <div data-slot="calendar-surface-body">
    <CalendarSlotOutlet
      v-if="view.mode === 'details'"
      name="event-details"
      :scope="{ event: view.event, close, edit }"
    >
      <CalendarEventDetails :event="view.event" />
    </CalendarSlotOutlet>

    <CalendarSlotOutlet
      v-else-if="editorDraft"
      :key="view.mode === 'edit' ? view.event.id : 'create'"
      name="event-editor"
      :scope="{
        mode: view.mode,
        event,
        draft: editorDraft,
        submit,
        cancel,
        close,
      }"
    >
      <CalendarEventEditor
        :draft="editorDraft"
        :quick="view.mode === 'create'"
        @submit="submit"
        @cancel="cancel"
      />
    </CalendarSlotOutlet>

    <ul
      v-else-if="view.mode === 'overflow'"
      :class="calendarSurfaceOverflowClasses"
    >
      <li
        v-for="entry in view.events"
        :key="entry.id"
      >
        <CalendarEvent
          :event="entry"
          :day="view.day"
          variant="agenda"
        />
      </li>
    </ul>
  </div>
</template>
