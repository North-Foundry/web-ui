<script setup lang="ts">
import { ChevronDown, ChevronLeft, ChevronRight } from '@lucide/vue'
import { computed, type HTMLAttributes } from 'vue'
import { cn } from '../../lib/utils'
import { Button } from '../button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from '../dropdown-menu'
import {
  calendarPeriodClasses,
  calendarShortcutClasses,
  calendarToolbarClasses,
  calendarToolbarEndClasses,
  calendarToolbarStartClasses,
  calendarViewTriggerClasses
} from './CalendarToolbar'
import { useCalendarLocale } from './composables/context'
import type { CalendarMessageOverrides } from './core/messages'
import type { CalendarView } from './core/model'

/**
 * Every prop defaults to the enclosing `CalendarRoot`, which also handles the actions; pass them
 * and listen to the events to drive the toolbar on its own.
 */
const props = defineProps<{
  period?: string,
  periodId?: string,
  view?: CalendarView,
  /** The views offered in the menu, with optional single-key shortcuts. */
  views?: readonly { id: CalendarView, label: string, shortcut?: string }[],
  locale?: string,
  messages?: CalendarMessageOverrides,
  class?: HTMLAttributes['class']
}>()
const emit = defineEmits<{
  move: [direction: -1 | 1],
  today: [],
  'update:view': [view: CalendarView]
}>()

const { calendar, labels } = useCalendarLocale(props)
const period = computed(() => props.period ?? calendar?.period.value ?? '')
const periodId = computed(() => props.periodId ?? calendar?.periodId)
const view = computed(() => props.view ?? calendar?.view.value ?? 'month')
const options = computed(
  () =>
    props.views ??
    calendar?.views.value.map((definition) => ({
      id: definition.id,
      label: calendar.labelFor(definition),
      shortcut: definition.shortcut
    })) ??
    (['month', 'week', 'day', 'agenda'] as const).map((id) => ({
      id,
      label: labels.value.views[id],
      shortcut: id[0]
    }))
)
const currentLabel = computed(
  () => options.value.find(({ id }) => id === view.value)?.label ?? view.value
)

/**
 * Adds a keyboard shortcut to a control's tooltip.
 */
function hint(label: string, key: string): string {
  return calendar ? `${label} (${key})` : label
}

/**
 * Steps one period backwards or forwards.
 */
function move(direction: -1 | 1): void {
  emit('move', direction)
  calendar?.navigate(direction)
}

/**
 * Returns to the current date.
 */
function showToday(): void {
  emit('today')
  calendar?.goToday()
}

/**
 * Switches to a view offered by the menu.
 */
function selectView(value: unknown): void {
  const option = options.value.find(({ id }) => id === value)
  if (option) {
    emit('update:view', option.id)
    calendar?.goTo(calendar.date.value, option.id)
  }
}
</script>

<template>
  <header
    data-slot="calendar-toolbar"
    :class="cn(calendarToolbarClasses, props.class)"
  >
    <div :class="calendarToolbarStartClasses">
      <Button
        type="button"
        variant="outline"
        size="sm"
        :title="hint(labels.today, 'T')"
        @click="showToday"
      >
        {{ labels.today }}
      </Button>
      <div class="flex items-center gap-0.5">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          :aria-label="labels.previous"
          :title="hint(labels.previous, 'K')"
          @click="move(-1)"
        >
          <ChevronLeft aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          :aria-label="labels.next"
          :title="hint(labels.next, 'J')"
          @click="move(1)"
        >
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>
      <h2
        :id="periodId"
        :class="calendarPeriodClasses"
        aria-live="polite"
      >
        {{ period }}
      </h2>
    </div>
    <div :class="calendarToolbarEndClasses">
      <slot />
      <DropdownMenu v-if="options.length > 1">
        <DropdownMenuTrigger as-child>
          <Button
            type="button"
            variant="outline"
            size="sm"
            :class="calendarViewTriggerClasses"
            :aria-label="`${labels.view}: ${currentLabel}`"
          >
            {{ currentLabel }}
            <ChevronDown
              class="text-muted-foreground"
              aria-hidden="true"
            />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          class="min-w-44"
        >
          <DropdownMenuRadioGroup
            :model-value="view"
            @update:model-value="selectView"
          >
            <DropdownMenuRadioItem
              v-for="option in options"
              :key="option.id"
              :value="option.id"
            >
              {{ option.label }}
              <kbd
                v-if="option.shortcut && calendar"
                :class="calendarShortcutClasses"
              >{{
                option.shortcut.toUpperCase()
              }}</kbd>
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  </header>
</template>
