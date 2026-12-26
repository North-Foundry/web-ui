<script setup lang="ts">
import { computed, ref, useId, watch, type HTMLAttributes } from 'vue'
import { cn } from '../../lib/utils'
import {
  calendarEventEditorActionsClasses,
  calendarEventEditorClasses,
  calendarEventEditorErrorClasses,
  calendarEventEditorFieldClasses,
  calendarEventEditorRowClasses,
  calendarEventEditorWhenClasses
} from './CalendarEventEditor'
import { Button } from '../button'
import { Input } from '../input'
import { Label } from '../label'
import { Textarea } from '../textarea'
import { injectCalendar } from './composables/context'
import { boundaryInputValue, hasValidRange, withBoundaryInput } from './core/edit'
import { eventDateLabel } from './core/format'
import {
  calendarMessages,
  DEFAULT_CALENDAR_LOCALE,
  type CalendarMessageOverrides
} from './core/messages'
import type { CalendarEventDraft } from './core/model'

/**
 * A basic form for an entry's title, time, location and description. Replace it through the
 * `event-editor` slot of `CalendarRoot`, or render it in your own surface.
 */
const props = defineProps<{
  draft: CalendarEventDraft,
  /** Starts with only the title and the time, as a quick create form; "More options" expands it. */
  quick?: boolean,
  locale?: string,
  messages?: CalendarMessageOverrides,
  class?: HTMLAttributes['class']
}>()
const emit = defineEmits<{
  submit: [draft: CalendarEventDraft],
  cancel: []
}>()

const calendar = injectCalendar()
const labels = computed(() =>
  props.messages || !calendar
    ? calendarMessages(props.locale ?? DEFAULT_CALENDAR_LOCALE, props.messages)
    : calendar.labels.value
)
const id = useId()
const value = ref<CalendarEventDraft>({ ...props.draft })
const inputType = computed(() => (value.value.kind === 'all-day' ? 'date' : 'datetime-local'))
const valid = computed(() => hasValidRange(value.value))
const expanded = ref(!props.quick)
const when = computed(() =>
  eventDateLabel({ ...value.value, id: '' }, props.locale ?? calendar?.locale.value ?? 'en-US')
)

watch(
  () => props.draft,
  (draft) => {
    value.value = { ...draft }
  }
)

/**
 * Applies a native date or datetime value to one boundary of the entry.
 */
function setBoundary(edge: 'start' | 'end', input: string | number): void {
  value.value = withBoundaryInput(value.value, edge, String(input))
}

/**
 * Updates a text field of the entry.
 */
function setText(field: 'title' | 'location' | 'description', input: string | number): void {
  value.value = { ...value.value, [field]: String(input) }
}

/**
 * Sends the edited entry when its range is valid.
 */
function submit(): void {
  if (valid.value) {
    emit('submit', { ...value.value, title: value.value.title.trim() })
  }
}
</script>

<template>
  <form
    data-slot="calendar-event-editor"
    :class="cn(calendarEventEditorClasses, props.class)"
    novalidate
    @submit.prevent="submit"
  >
    <div :class="calendarEventEditorFieldClasses">
      <Label
        :for="`${id}-title`"
        :class="{ 'sr-only': !expanded }"
      >{{ labels.title }}</Label>
      <Input
        :id="`${id}-title`"
        :model-value="value.title"
        :placeholder="expanded ? labels.untitled : labels.title"
        autocomplete="off"
        @update:model-value="setText('title', $event)"
      />
    </div>
    <p
      v-if="!expanded"
      :class="calendarEventEditorWhenClasses"
    >
      {{ when }}
    </p>
    <template v-else>
      <div :class="calendarEventEditorRowClasses">
        <div :class="calendarEventEditorFieldClasses">
          <Label :for="`${id}-start`">{{ labels.starts }}</Label>
          <Input
            :id="`${id}-start`"
            :type="inputType"
            :model-value="boundaryInputValue(value, 'start')"
            @update:model-value="setBoundary('start', $event)"
          />
        </div>
        <div :class="calendarEventEditorFieldClasses">
          <Label :for="`${id}-end`">{{ labels.ends }}</Label>
          <Input
            :id="`${id}-end`"
            :type="inputType"
            :model-value="boundaryInputValue(value, 'end')"
            :aria-invalid="!valid || undefined"
            :aria-describedby="valid ? undefined : `${id}-error`"
            @update:model-value="setBoundary('end', $event)"
          />
        </div>
      </div>
      <p
        v-if="!valid"
        :id="`${id}-error`"
        :class="calendarEventEditorErrorClasses"
      >
        {{ labels.invalidRange }}
      </p>
      <div :class="calendarEventEditorFieldClasses">
        <Label :for="`${id}-location`">{{ labels.location }}</Label>
        <Input
          :id="`${id}-location`"
          :model-value="value.location ?? ''"
          @update:model-value="setText('location', $event)"
        />
      </div>
      <div :class="calendarEventEditorFieldClasses">
        <Label :for="`${id}-description`">{{ labels.description }}</Label>
        <Textarea
          :id="`${id}-description`"
          :model-value="value.description ?? ''"
          rows="3"
          @update:model-value="setText('description', $event)"
        />
      </div>
    </template>
    <div :class="calendarEventEditorActionsClasses">
      <Button
        v-if="!expanded"
        type="button"
        variant="ghost"
        class="me-auto"
        @click="expanded = true"
      >
        {{ labels.moreOptions }}
      </Button>
      <Button
        v-else
        type="button"
        variant="ghost"
        @click="emit('cancel')"
      >
        {{ labels.cancel }}
      </Button>
      <Button
        type="submit"
        :disabled="!valid"
      >
        {{ labels.save }}
      </Button>
    </div>
  </form>
</template>
