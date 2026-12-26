<script setup lang="ts">
import { CalendarDays, Clock3, ExternalLink } from '@lucide/vue'
import { computed, type HTMLAttributes } from 'vue'
import { cn } from '../../lib/utils'
import {
  calendarEventDetailsClasses,
  calendarEventDetailsDateClasses,
  calendarEventDetailsDescriptionClasses,
  calendarEventDetailsFieldClasses,
  calendarEventDetailsLinkClasses
} from './CalendarEventDetails'
import { useCalendarLocale } from './composables/context'
import { eventDateLabel } from './core/format'
import type { CalendarMessageOverrides } from './core/messages'
import type { CalendarEvent } from './core/model'

/**
 * The locale and messages default to the enclosing `CalendarRoot`.
 */
const props = defineProps<{
  event: CalendarEvent,
  locale?: string,
  messages?: CalendarMessageOverrides,
  class?: HTMLAttributes['class']
}>()
const { locale, labels } = useCalendarLocale(props)
const details = computed(() => {
  const event = props.event
  const statuses: Record<string, string> = labels.value.statuses
  const status = event.status
  return [
    { label: labels.value.location, value: event.location },
    {
      label: labels.value.status,
      value: status && (Object.hasOwn(statuses, status) ? statuses[status] : status)
    },
    { label: labels.value.categories, value: event.categories?.join(', ') },
    {
      label: labels.value.timeZone,
      value: event.kind === 'all-day' ? undefined : event.timeZone
    },
    ...(event.metadata ?? [])
  ].filter(({ label, value }) => label && value)
})

const safeUrl = computed(() => {
  try {
    const url = new URL(props.event.url ?? '')
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password
      ? url.href
      : undefined
  }
  catch {
    return undefined
  }
})
</script>

<template>
  <div
    data-slot="calendar-event-details"
    :class="cn(calendarEventDetailsClasses, props.class)"
  >
    <p :class="calendarEventDetailsDateClasses">
      <CalendarDays
        v-if="event.kind === 'all-day'"
        class="size-4 shrink-0"
        aria-hidden="true"
      />
      <Clock3
        v-else
        class="size-4 shrink-0"
        aria-hidden="true"
      />
      <span>
        {{ eventDateLabel(event, locale) }}
        <span
          v-if="event.kind === 'all-day'"
          class="block"
        >{{ labels.allDay }}</span>
      </span>
    </p>

    <p
      v-if="event.description"
      :class="calendarEventDetailsDescriptionClasses"
    >
      {{ event.description }}
    </p>
    <dl v-if="details.length">
      <div
        v-for="({ label, value }, index) in details"
        :key="index"
        :class="calendarEventDetailsFieldClasses"
      >
        <dt>{{ label }}</dt>
        <dd>{{ value }}</dd>
      </div>
    </dl>
    <a
      v-if="safeUrl"
      :class="calendarEventDetailsLinkClasses"
      :href="safeUrl"
      target="_blank"
      rel="noopener noreferrer"
    >
      <ExternalLink
        class="size-4"
        aria-hidden="true"
      /> {{ labels.website }}
    </a>
  </div>
</template>
