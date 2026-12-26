<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue'
import { cn } from '../../lib/utils'
import {
  calendarViewportClasses,
  calendarViewportOverlayClasses,
  calendarViewportViewsClasses
} from './CalendarViewport'
import { useCalendar } from './composables/context'
import { CalendarSlotOutlet } from './composables/slots'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
const calendar = useCalendar()
const view = computed(() => calendar.activeView.value)
const scope = computed(() => ({
  date: calendar.date.value,
  view: calendar.view.value,
  range: calendar.range.value
}))
const covered = computed(() => Boolean(calendar.slots.overlay))
</script>

<template>
  <div
    data-slot="calendar-viewport"
    :class="cn(calendarViewportClasses, props.class)"
  >
    <div
      :class="calendarViewportViewsClasses"
      :inert="covered"
    >
      <component
        :is="view.component"
        :key="view.id"
        v-bind="view.props"
      />
    </div>
    <div
      v-if="covered"
      :class="calendarViewportOverlayClasses"
    >
      <CalendarSlotOutlet
        name="overlay"
        :scope="scope"
      />
    </div>
  </div>
</template>
