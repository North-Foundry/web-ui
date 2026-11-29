<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue';
import { cn } from '../../lib/utils';
import {
  calendarEventBodyClasses,
  calendarEventClockVariants,
  calendarEventMetaClasses,
  calendarEventResizeVariants,
  calendarEventTitleVariants,
  calendarEventVariants,
} from './CalendarEvent';
import { injectCalendar } from './composables/context';
import { CALENDAR_DRAFT_ID, sameTiming, shiftEvent } from './core/edit';
import { eventClockParts, eventDateLabel } from './core/format';
import { calendarMessages, DEFAULT_CALENDAR_LOCALE } from './core/messages';
import type { CalendarDate, CalendarEvent, CalendarEventSelection } from './core/model';
import { CalendarSlotOutlet } from './composables/slots';

const props = defineProps<{
  event: CalendarEvent;
  variant: 'month' | 'bar' | 'timed' | 'agenda';
  /** Defaults to the enclosing calendar's locale. */
  locale?: string;
  day?: CalendarDate;
  continuesBefore?: boolean;
  continuesAfter?: boolean;
  /** Overrides the "All day" label of agenda rows. */
  allDayLabel?: string;
  spanEnd?: string;
  /** Shows the end edge handle when the entry may be resized. */
  resizable?: boolean;
  /** Puts the title and start time of a short timed entry on one line. */
  compact?: boolean;
  class?: HTMLAttributes['class'];
}>();
const emit = defineEmits<{ select: [selection: CalendarEventSelection] }>();

const calendar = injectCalendar();
const locale = computed(() => props.locale ?? calendar?.locale.value ?? DEFAULT_CALENDAR_LOCALE);
const labels = computed(() => calendar?.labels.value ?? calendarMessages(locale.value));
const isDraft = computed(() => props.event.id === CALENDAR_DRAFT_ID);
const permissions = computed(() => calendar?.permissions(props.event));
const editable = computed(() => Boolean(permissions.value?.move || permissions.value?.resize));
const dragging = computed(() => calendar?.interaction.value?.eventId === props.event.id);
const title = computed(
  () => props.event.title || (isDraft.value ? labels.value.newEvent : labels.value.untitled),
);
const clock = computed(() => eventClockParts(props.event, locale.value, props.day));
const timeLabel = computed(() => {
  const parts = clock.value;
  if (!parts) {
    return props.variant === 'agenda' ? (props.allDayLabel ?? labels.value.allDay) : '';
  }
  if (props.variant === 'bar') {
    return props.continuesBefore ? '' : parts.start;
  }
  if (props.variant === 'month' || props.compact) {
    return parts.start;
  }
  const separator = props.variant === 'timed' ? '–' : ' – ';
  return parts.start === parts.end ? parts.start : `${parts.start}${separator}${parts.end}`;
});
const meta = computed(() => {
  const parts = [timeLabel.value, props.event.location].filter(Boolean).join(' · ');
  return props.spanEnd ? `${parts} → ${props.spanEnd}` : parts;
});
const accessibleLabel = computed(
  () => `${title.value} · ${eventDateLabel(props.event, locale.value)}`,
);
const tone = computed(() => ({
  '--calendar-event-color': props.event.color ?? 'var(--color-signal)',
}));
const hostAttrs = computed(() => (isDraft.value ? undefined : calendar?.eventAttrs(props.event)));
const hostRest = computed(() => {
  const { class: _class, ...rest } = hostAttrs.value ?? {};
  return rest;
});
const classes = computed(() =>
  cn(
    calendarEventVariants({
      variant: props.variant,
      appearance: calendar?.eventVariant.value,
      compact: props.compact,
      continuesBefore: props.continuesBefore,
      continuesAfter: props.continuesAfter,
      draft: isDraft.value,
      dragging: dragging.value,
    }),
    hostAttrs.value?.class as HTMLAttributes['class'],
    props.class,
  ),
);
const scope = computed(() => ({
  event: props.event,
  variant: props.variant,
  day: props.day,
  title: title.value,
  clock: clock.value,
  timeLabel: timeLabel.value,
  continuesBefore: props.continuesBefore ?? false,
  continuesAfter: props.continuesAfter ?? false,
  isDraft: isDraft.value,
  isDragging: dragging.value,
}));

/**
 * Reports a click to the host and the enclosing calendar.
 */
function onClick(event: MouseEvent): void {
  if (isDraft.value) {
    return;
  }
  const trigger = event.currentTarget as HTMLElement;
  emit('select', { event: props.event, trigger });
  calendar?.clickEvent(props.event, trigger, event);
}

/**
 * Reports a double click to the enclosing calendar.
 */
function onDoubleClick(event: MouseEvent): void {
  if (!isDraft.value) {
    calendar?.doubleClickEvent(props.event, event.currentTarget as HTMLElement, event);
  }
}

/**
 * Reports a context menu request to the enclosing calendar, which lets the host replace it.
 */
function onContextMenu(event: MouseEvent): void {
  if (!isDraft.value) {
    calendar?.contextMenuEvent(props.event, event.currentTarget as HTMLElement, event);
  }
}

/**
 * Moves the entry with Alt and the arrow keys, or changes its end with Alt, Shift and the arrows.
 * Time grid entries step by the snap length vertically and by a day horizontally; other
 * presentations step by days, and by weeks vertically in the month grid.
 */
function onKeyDown(event: KeyboardEvent): void {
  const directions: Record<string, -1 | 1> = {
    ArrowUp: -1,
    ArrowLeft: -1,
    ArrowDown: 1,
    ArrowRight: 1,
  };
  const direction = directions[event.key];
  if (!calendar || !direction || !event.altKey || event.ctrlKey || event.metaKey) {
    return;
  }
  const allowed = event.shiftKey ? permissions.value?.resize : permissions.value?.move;
  if (!allowed) {
    return;
  }
  event.preventDefault();
  const vertical = event.key === 'ArrowUp' || event.key === 'ArrowDown';
  const snap = calendar.timeGrid.value.snapMinutes;
  let amount: { days?: number; minutes?: number } = { days: direction };
  if (props.variant === 'timed' && vertical) {
    amount = { minutes: direction * snap };
  } else if (props.variant !== 'timed' && props.variant !== 'agenda' && vertical) {
    amount = { days: direction * 7 };
  }
  const next = shiftEvent(props.event, amount, event.shiftKey ? 'end' : 'both');
  const collapsed = next.end === next.start && props.event.end !== props.event.start;
  if (collapsed || sameTiming(next, props.event)) {
    return;
  }
  calendar.change(props.event, next, 'keyboard');
  calendar.focusEvent(props.event.id);
}
</script>

<template>
  <button
    type="button"
    data-slot="calendar-event"
    :data-variant="variant"
    v-bind="hostRest"
    :class="classes"
    :style="tone"
    :title="accessibleLabel"
    :aria-label="accessibleLabel"
    :aria-describedby="editable && calendar ? calendar.editHintId : undefined"
    :tabindex="isDraft ? -1 : undefined"
    :data-event-id="isDraft ? undefined : event.id"
    :data-calendar-draft="isDraft ? '' : undefined"
    :data-kind="event.kind"
    :data-status="event.status"
    @click="onClick"
    @dblclick="onDoubleClick"
    @contextmenu="onContextMenu"
    @keydown="onKeyDown"
  >
    <CalendarSlotOutlet name="event" :scope="scope">
      <span v-if="variant === 'agenda'" :class="calendarEventBodyClasses">
        <span :class="cn(calendarEventTitleVariants({ variant }))">{{ title }}</span>
        <span :class="calendarEventMetaClasses">{{ meta }}</span>
      </span>
      <template v-else>
        <span :class="cn(calendarEventTitleVariants({ variant, compact }))">{{ title }}</span>
        <span v-if="timeLabel" :class="cn(calendarEventClockVariants({ variant, compact }))">{{
          timeLabel
        }}</span>
      </template>
    </CalendarSlotOutlet>
    <span
      v-if="resizable && permissions?.resize && !isDraft"
      :class="cn(calendarEventResizeVariants({ variant }))"
      data-calendar-resize
      aria-hidden="true"
    ></span>
  </button>
</template>
