<script setup lang="ts" generic="TData = unknown">
import { useMediaQuery } from '@vueuse/core'
import type { ReferenceElement } from 'reka-ui'
import {
  computed,
  type HTMLAttributes,
  nextTick,
  onMounted,
  onScopeDispose,
  provide,
  ref,
  shallowRef,
  useId,
  useSlots,
  watch
} from 'vue'

import { useScheme } from '../../lib/scheme'
import { cn } from '../../lib/utils'
import { calendarNoticeClasses, calendarRootClasses } from './CalendarRoot'
import CalendarSurface from './CalendarSurface.vue'
import type { CalendarSurfaceView } from './CalendarSurfaceBody'
import CalendarToolbar from './CalendarToolbar.vue'
import CalendarViewport from './CalendarViewport.vue'
import { calendarContextKey, type CalendarContext } from './composables/context'
import { dateKey, formatRange } from './core/dates'
import { CALENDAR_DRAFT_ID, createIntent, resolvePermissions, timedDraft } from './core/edit'
import { eventDateLabel } from './core/format'
import { eventRange, intersects } from './core/layout'
import {
  calendarMessages,
  DEFAULT_CALENDAR_LOCALE,
  type CalendarMessageOverrides
} from './core/messages'
import type {
  BuiltInCalendarView,
  CalendarBusinessHours,
  CalendarChangeSource,
  CalendarDate,
  CalendarDayIntent,
  CalendarEditable,
  CalendarEvent,
  CalendarEventChange,
  CalendarEventDraft,
  CalendarEventIntent,
  CalendarRangeIntent,
  CalendarRootExposed,
  CalendarSurfaceMode,
  CalendarTimedKind,
  CalendarView,
  CalendarViewDefinition,
  CalendarViewScope,
  DateRange
} from './core/model'
import { DEFAULT_CALENDAR_VIEWS, monthView, resolveCalendarViews } from './core/views'

const props = withDefaults(
  defineProps<{
    events: readonly CalendarEvent<TData>[],
    /** Views offered by the toolbar: built-in ids and custom definitions, in menu order. */
    views?: readonly (CalendarViewDefinition | BuiltInCalendarView)[],
    locale?: string,
    messages?: CalendarMessageOverrides,
    /** The first day of the week; Sunday is 0. */
    weekStartsOn?: number,
    /** Weekdays left out of every view that does not set its own; Sunday is 0. */
    hiddenDays?: readonly number[],
    /** What users may change. Entries with `editable: false` stay read-only. */
    editable?: CalendarEditable<TData>,
    /** Lets users click or drag over empty space to create an entry. */
    selectable?: boolean,
    /** Where entry details and the editor open. `none` leaves them to the host. */
    surface?: CalendarSurfaceMode,
    /** The view opened by a click on a date; `false` keeps the current view. */
    dayView?: CalendarView | false,
    /** Attributes, classes or styles for each entry element. */
    eventAttrs?: (event: CalendarEvent<TData>) => Record<string, unknown> | undefined,
    /** The kind of timed entries created from the grid. */
    createKind?: CalendarTimedKind,
    /** Length of an entry created with a single click, in minutes. */
    createMinutes?: number,
    /** Minutes between time grid lines. */
    slotMinutes?: number,
    /** Minutes that dragging, resizing and keyboard moves snap to. */
    snapMinutes?: number,
    /** First visible hour of time grids. */
    dayStartHour?: number,
    /** Hour at which time grids end, up to 24. */
    dayEndHour?: number,
    /** `HH:mm` time scrolled into view when a time grid has no visible entry. */
    scrollTime?: string,
    businessHours?: CalendarBusinessHours,
    /** Entry rows per week in the month grid before the "+n more" control. */
    maxMonthLanes?: number,
    /**
     * Single-key shortcuts while focus is in the calendar: T today, J and K next and previous,
     * C create, and each view's own key.
     */
    shortcuts?: boolean,
    /** How timed entries look in time grids. */
    eventVariant?: 'filled' | 'soft',
    class?: HTMLAttributes['class']
  }>(),
  {
    views: () => DEFAULT_CALENDAR_VIEWS,
    locale: DEFAULT_CALENDAR_LOCALE,
    weekStartsOn: 1,
    hiddenDays: () => [],
    editable: false,
    selectable: false,
    surface: 'auto',
    dayView: 'day',
    createKind: 'instant',
    createMinutes: 60,
    slotMinutes: 30,
    snapMinutes: 15,
    dayStartHour: 0,
    dayEndHour: 24,
    scrollTime: '08:00',
    maxMonthLanes: 3,
    shortcuts: true,
    eventVariant: 'filled'
  }
)
const date = defineModel<CalendarDate>('date', {
  default: () => dateKey(new Date())
})
const view = defineModel<CalendarView>('view', { default: 'month' })
const emit = defineEmits<{
  'range-change': [range: DateRange],
  'day-click': [intent: CalendarDayIntent],
  'event-click': [intent: CalendarEventIntent<TData>],
  'event-dblclick': [intent: CalendarEventIntent<TData>],
  'event-contextmenu': [intent: CalendarEventIntent<TData>],
  'range-select': [intent: CalendarRangeIntent<TData>],
  'event-create': [draft: CalendarEventDraft<TData>],
  'event-change': [change: CalendarEventChange<TData>],
  'event-delete': [event: CalendarEvent<TData>]
}>()

defineSlots<{
  /** Replaces the toolbar and viewport with the host's own composition. */
  default?: (scope: CalendarViewScope) => unknown,
  notice?: (scope: CalendarViewScope) => unknown,
  overlay?: (scope: CalendarViewScope) => unknown,
  empty?: (scope: CalendarViewScope) => unknown,
  'toolbar-actions'?: (scope: CalendarViewScope) => unknown,
  event?: (scope: {
    event: CalendarEvent<TData>,
    variant: 'month' | 'bar' | 'timed' | 'agenda',
    day?: CalendarDate,
    title: string,
    clock?: { start: string, end: string },
    timeLabel: string,
    continuesBefore: boolean,
    continuesAfter: boolean,
    isDraft: boolean,
    isDragging: boolean
  }) => unknown,
  'event-details'?: (scope: {
    event: CalendarEvent<TData>,
    close: () => void,
    edit: () => void
  }) => unknown,
  'event-actions'?: (scope: {
    event: CalendarEvent<TData>,
    close: () => void,
    edit: () => void
  }) => unknown,
  /** Items of the details menu (⋮), built with `DropdownMenuItem`. */
  'event-menu'?: (scope: {
    event: CalendarEvent<TData>,
    close: () => void,
    edit: () => void
  }) => unknown,
  'event-editor'?: (scope: {
    mode: 'create' | 'edit',
    event?: CalendarEvent<TData>,
    draft: CalendarEventDraft<TData>,
    submit: (draft: CalendarEventDraft<TData>) => void,
    cancel: () => void,
    close: () => void
  }) => unknown,
  'day-cell'?: (scope: { date: CalendarDate, today: boolean, inMonth: boolean }) => unknown
}>()

/** Horizontal room a popover needs beside its anchor, in pixels. */
const POPOVER_SPACE = 420

type Entry = CalendarEvent<TData>
type Draft = CalendarEventDraft<TData>
type Surface =
  | { mode: 'details' | 'edit', id: string }
  | { mode: 'create', draft: Draft }
  | { mode: 'overflow', day: CalendarDate, events: Entry[] }

const slots = useSlots()
const region = ref<HTMLElement>()
const periodId = useId()
const editHintId = useId()
const now = shallowRef(new Date())
const labels = computed(() => calendarMessages(props.locale, props.messages))
const definitions = computed(() => resolveCalendarViews(props.views))
const activeView = computed(
  () =>
    definitions.value.find(({ id }) => id === view.value) ?? definitions.value[0] ?? monthView()
)
const hiddenDays = computed(() => activeView.value.hiddenDays ?? props.hiddenDays)
const viewOptions = computed(() => ({
  locale: props.locale,
  weekStartsOn: props.weekStartsOn,
  hiddenDays: hiddenDays.value
}))
const range = computed(() => activeView.value.range(date.value, viewOptions.value))
const period = computed(
  () =>
    activeView.value.title?.(date.value, range.value, viewOptions.value) ??
    formatRange(range.value, props.locale)
)
const scope = computed(() => ({ date: date.value, view: view.value, range: range.value }))

const preview = shallowRef<Entry>()
const draft = shallowRef<Draft>()
const panel = shallowRef<Surface>()
const interaction = shallowRef<CalendarContext['interaction']['value']>()
const announcement = ref('')
const side = shallowRef<'right' | 'left' | 'bottom'>('right')
let trigger: HTMLElement | undefined
let returnFocus = false
let clock: ReturnType<typeof setInterval> | undefined

const events = computed<readonly Entry[]>(() => {
  const visible = props.events.filter(
    (event) => event.id === preview.value?.id || intersects(eventRange(event), range.value)
  )
  const shown = preview.value
    ? visible.map((event) => (event.id === preview.value?.id ? preview.value : event))
    : visible
  return draft.value ? [...shown, { ...draft.value, id: CALENDAR_DRAFT_ID }] : shown
})

const narrow = useMediaQuery('(max-width: 640px)')
const container = computed(() => {
  if (props.surface === 'auto') {
    return narrow.value ? 'sheet' : 'popover'
  }
  return props.surface === 'none' ? 'dialog' : props.surface
})
const surfaceView = computed<CalendarSurfaceView | undefined>(() => {
  const current = panel.value
  if (!current) {
    return undefined
  }
  if (current.mode === 'create' || current.mode === 'overflow') {
    return current
  }
  const event = props.events.find(({ id }) => id === current.id)
  return event ? { mode: current.mode, event } : undefined
})
const surfaceOpen = computed({
  get: () => surfaceView.value !== undefined,
  set: (open) => {
    if (!open) {
      closeSurface()
    }
  }
})
const scheme = useScheme(region, surfaceOpen)

/**
 * A virtual element that follows the entry, draft or control the surface belongs to.
 */
const reference: ReferenceElement = {
  /**
   * Measures the anchor, or the calendar while the anchor is not rendered.
   */
  getBoundingClientRect: () =>
    (anchorElement() ?? region.value)?.getBoundingClientRect() ?? new DOMRect(),
  /**
   * Lets the positioning engine watch the anchor's scroll containers.
   */
  get contextElement() {
    return anchorElement() ?? region.value
  }
}

const timeGrid = computed(() => {
  const start = Math.min(23, Math.max(0, Math.floor(props.dayStartHour))) * 60
  const end = Math.max(start + 60, Math.min(24, Math.ceil(props.dayEndHour)) * 60)
  const [hour = 8, minute = 0] = props.scrollTime.split(':').map(Number)
  return {
    slotMinutes: Math.max(5, props.slotMinutes),
    snapMinutes: Math.max(1, props.snapMinutes),
    createMinutes: Math.max(props.snapMinutes, props.createMinutes),
    startMinutes: start,
    endMinutes: end,
    scrollMinutes: hour * 60 + minute,
    businessHours: props.businessHours
  }
})

/**
 * Returns the element the open surface is anchored to.
 */
function anchorElement(): HTMLElement | undefined {
  const current = panel.value
  if (!current || !region.value) {
    return undefined
  }
  if (current.mode === 'create') {
    return region.value.querySelector<HTMLElement>('[data-calendar-draft]') ?? undefined
  }
  if (trigger?.isConnected) {
    return trigger
  }
  if (current.mode === 'overflow') {
    return undefined
  }
  return eventElement(current.id)
}

/**
 * Finds the rendered element of an entry.
 */
function eventElement(id: string): HTMLElement | undefined {
  return (
    region.value?.querySelector<HTMLElement>(`[data-event-id="${CSS.escape(id)}"]`) ?? undefined
  )
}

/**
 * Opens the surface and remembers which control to return focus to.
 */
function openSurface(next: Surface, from?: HTMLElement): void {
  if (!panel.value || !trigger?.isConnected) {
    trigger = from
  }
  if (next.mode !== 'create') {
    draft.value = undefined
  }
  returnFocus = true
  panel.value = next
  side.value = surfaceSide()
}

/**
 * Opens the popover beside its anchor where it fits, or below a wide anchor.
 */
function surfaceSide(): 'right' | 'left' | 'bottom' {
  const rect = anchorElement()?.getBoundingClientRect()
  if (!rect) {
    return 'right'
  }
  if (window.innerWidth - rect.right >= POPOVER_SPACE) {
    return 'right'
  }
  return rect.left >= POPOVER_SPACE ? 'left' : 'bottom'
}

/**
 * Closes the surface and removes any draft it was editing.
 */
function closeSurface(): void {
  panel.value = undefined
  draft.value = undefined
}

/**
 * Restores focus to the control that opened the surface, or to the calendar. The surface may
 * report its closing more than once, so focus is returned only once per opening.
 */
function restoreFocus(event: Event): void {
  event.preventDefault()
  if (!returnFocus) {
    return
  }
  returnFocus = false
  const current = trigger?.isConnected ? trigger : undefined;
  (current ?? region.value)?.focus()
  trigger = undefined
}

/**
 * Announces a change to assistive technology.
 */
function announce(next: Entry): void {
  announcement.value = labels.value.changed
    .replace('{title}', next.title || labels.value.untitled)
    .replace('{when}', eventDateLabel(next, props.locale))
}

/**
 * Switches to a date and, optionally, to another view.
 */
function goTo(target: CalendarDate, targetView?: CalendarView): void {
  date.value = target
  if (targetView !== undefined) {
    view.value = targetView
  }
}

/**
 * Uses the actual current date even if the background tab delayed its clock interval.
 */
function goToday(): void {
  now.value = new Date()
  date.value = dateKey(now.value)
}

/**
 * Runs the calendar's single-key shortcuts, ignoring keys typed into fields or with modifiers.
 */
function onShortcut(event: KeyboardEvent): void {
  const target = event.target as HTMLElement
  const typing = target.closest(
    'input, textarea, select, [contenteditable]:not([contenteditable="false"])'
  )
  if (!props.shortcuts || event.defaultPrevented || typing) {
    return
  }
  if (event.altKey || event.ctrlKey || event.metaKey || event.key.length !== 1) {
    return
  }
  const key = event.key.toLowerCase()
  const shortcutView = definitions.value.find(({ shortcut }) => shortcut?.toLowerCase() === key)
  if (key === 't') {
    goToday()
  }
  else if (key === 'j' || key === 'n') {
    navigate(1)
  }
  else if (key === 'k' || key === 'p') {
    navigate(-1)
  }
  else if (key === 'c' && props.selectable && props.surface !== 'none') {
    void createEvent(defaultDraft())
  }
  else if (shortcutView) {
    goTo(date.value, shortcutView.id)
  }
  else {
    return
  }
  event.preventDefault()
}

/**
 * Returns a new entry at the next full hour of the current date.
 */
function defaultDraft(): Draft {
  const today = dateKey(now.value)
  const day = range.value.start <= today && today < range.value.end ? today : date.value
  const start = Math.min(23, now.value.getHours() + 1) * 60
  return timedDraft(day, start, start + props.createMinutes, props.createKind)
}

/**
 * Steps the current view one period backwards or forwards.
 */
function navigate(direction: -1 | 1): void {
  date.value = activeView.value.move(date.value, direction, viewOptions.value)
}

/**
 * Opens the details of an entry by id, as if it had been clicked.
 */
function openEvent(id: string): void {
  const event = props.events.find((entry) => entry.id === id)
  if (event && props.surface !== 'none') {
    openSurface({ mode: 'details', id }, eventElement(id))
  }
}

/**
 * Opens the editor for a new entry, for example from a toolbar button.
 */
async function createEvent(next: Draft): Promise<void> {
  draft.value = next
  await nextTick()
  openSurface({ mode: 'create', draft: next })
}

/**
 * Applies an edited draft: creates the new entry or reports the changed one.
 */
function submit(next: CalendarEventDraft): void {
  const current = panel.value
  if (current?.mode === 'create') {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion -- only `vue-tsc` sees the generic type
    emit('event-create', next as Draft)
  }
  else if (current?.mode === 'edit') {
    const event = props.events.find(({ id }) => id === current.id)
    if (event) {
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion -- only `vue-tsc` sees the generic type
      const updated = { ...next, id: event.id } as Entry
      emit('event-change', { event, next: updated, source: 'editor' })
      announce(updated)
    }
  }
  closeSurface()
}

/**
 * Leaves the editor: back to the details of an existing entry, or closed for a new one.
 */
function cancelEdit(): void {
  const current = panel.value
  if (current?.mode === 'edit') {
    panel.value = { mode: 'details', id: current.id }
  }
  else {
    closeSurface()
  }
}

/**
 * Reports a deletion of the entry shown in the surface.
 */
function remove(): void {
  const current = surfaceView.value
  if (current?.mode === 'details' || current?.mode === 'edit') {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion -- only `vue-tsc` sees the generic type
    emit('event-delete', current.event as Entry)
  }
  closeSurface()
}

/**
 * Switches the surface from the details to the editor.
 */
function edit(): void {
  const current = panel.value
  if (current?.mode === 'details') {
    panel.value = { mode: 'edit', id: current.id }
  }
}

/**
 * Returns the menu label of a view: its own label, a message with its id, or the id.
 */
function labelFor(definition: CalendarViewDefinition): string {
  if (typeof definition.label === 'function') {
    return definition.label(labels.value)
  }
  return definition.label ?? labels.value.views[definition.id] ?? definition.id
}

/**
 * Reports a date click and, unless cancelled, opens that date in the day view.
 */
function clickDay(day: CalendarDate, from: HTMLElement): void {
  const intent = createIntent({ date: day, trigger: from })
  emit('day-click', intent)
  if (!intent.defaultPrevented && props.dayView !== false) {
    const target = props.dayView
    goTo(day, definitions.value.some(({ id }) => id === target) ? target : undefined)
  }
}

/**
 * Reports an entry click and, unless cancelled, opens its details.
 */
function clickEvent(event: Entry, from: HTMLElement, nativeEvent: MouseEvent): void {
  const intent = createIntent({ event, trigger: from, nativeEvent })
  emit('event-click', intent)
  if (intent.defaultPrevented || props.surface === 'none') {
    closeSurface()
  }
  else if (resolvePermissions(event, props.editable).open) {
    openSurface({ mode: 'details', id: event.id }, from)
  }
}

/**
 * Reports a double click on an entry.
 */
function doubleClickEvent(event: Entry, from: HTMLElement, nativeEvent: MouseEvent): void {
  emit('event-dblclick', createIntent({ event, trigger: from, nativeEvent }))
}

/**
 * Reports a context menu request; cancelling it also suppresses the browser's menu.
 */
function contextMenuEvent(event: Entry, from: HTMLElement, nativeEvent: MouseEvent): void {
  const intent = createIntent({ event, trigger: from, nativeEvent })
  emit('event-contextmenu', intent)
  if (intent.defaultPrevented) {
    nativeEvent.preventDefault()
  }
}

/**
 * Lists every entry of a crowded month date, or opens the date when the host owns the surface.
 */
function showOverflow(day: CalendarDate, entries: Entry[], from: HTMLElement): void {
  if (props.surface === 'none') {
    goTo(day, props.dayView === false ? undefined : props.dayView)
  }
  else {
    openSurface({ mode: 'overflow', day, events: entries }, from)
  }
}

/**
 * Reports a selected range and, unless cancelled, opens the editor for a new entry.
 */
function selectRange(next: Draft): void {
  const intent = createIntent({ draft: next })
  emit('range-select', intent)
  if (intent.defaultPrevented || props.surface === 'none') {
    draft.value = undefined
  }
  else {
    void createEvent(next)
  }
}

/**
 * Reports an entry moved or resized in the grid.
 */
function change(event: Entry, next: Entry, source: CalendarChangeSource): void {
  emit('event-change', { event, next, source })
  announce(next)
}

/**
 * Focuses an entry once it has been rendered at its new position.
 */
function focusEvent(id: string): void {
  void nextTick(() => eventElement(id)?.focus())
}

const context: CalendarContext<TData> = {
  locale: computed(() => props.locale),
  labels,
  weekStartsOn: computed(() => props.weekStartsOn),
  date,
  view,
  views: definitions,
  activeView,
  range,
  period,
  periodId,
  editHintId,
  hiddenDays,
  events,
  now,
  today: computed(() => dateKey(now.value)),
  timeGrid,
  maxMonthLanes: computed(() => Math.max(1, Math.floor(props.maxMonthLanes))),
  selectable: computed(() => props.selectable),
  createKind: computed(() => props.createKind),
  eventVariant: computed(() => props.eventVariant),
  interaction,
  surfaceOpen: computed(() => surfaceOpen.value),
  slots,
  labelFor,
  /**
   * Resolves what the user may do with an entry.
   */
  permissions: (event) => resolvePermissions(event, props.editable),
  /**
   * Returns the host's attributes for an entry element.
   */
  eventAttrs: (event) => props.eventAttrs?.(event),
  /**
   * Finds a supplied entry by id.
   */
  findEvent: (id) => props.events.find((event) => event.id === id),
  navigate,
  goToday,
  goTo,
  clickDay,
  clickEvent,
  doubleClickEvent,
  contextMenuEvent,
  showOverflow,
  /**
   * Shows a dragged entry at its new time.
   */
  preview: (next) => {
    preview.value = next
  },
  /**
   * Shows the placeholder of a range being selected.
   */
  previewDraft: (next) => {
    draft.value = next
  },
  selectRange,
  change,
  focusEvent
}
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion -- only `vue-tsc` sees the generic type
provide(calendarContextKey, context as unknown as CalendarContext)

onMounted(() => {
  clock = setInterval(() => (now.value = new Date()), 30_000)
})
onScopeDispose(() => clearInterval(clock))
watch([date, view], closeSurface)
watch(surfaceView, (current) => {
  if (!current && panel.value) {
    closeSurface()
  }
})
watch(
  range,
  (next, previous) => {
    if (next.start !== previous?.start || next.end !== previous?.end) {
      emit('range-change', { ...next })
    }
  },
  { immediate: true }
)

const exposed: CalendarRootExposed<TData> = {
  goTo,
  goToday,
  navigate,
  openEvent,
  createEvent,
  close: closeSurface
}
defineExpose(exposed)
</script>

<template>
  <section
    ref="region"
    data-slot="calendar"
    :class="cn(calendarRootClasses, props.class)"
    tabindex="-1"
    :aria-labelledby="periodId"
    :data-interaction="interaction?.type"
    @keydown="onShortcut"
  >
    <slot v-bind="scope">
      <CalendarToolbar>
        <slot
          name="toolbar-actions"
          v-bind="scope"
        />
      </CalendarToolbar>
      <div
        v-if="$slots.notice"
        :class="calendarNoticeClasses"
      >
        <slot
          name="notice"
          v-bind="scope"
        />
      </div>
      <CalendarViewport />
    </slot>

    <p
      :id="editHintId"
      hidden
    >
      {{ labels.editHint }}
    </p>
    <p
      class="sr-only"
      aria-live="polite"
    >
      {{ announcement }}
    </p>

    <CalendarSurface
      v-if="$props.surface !== 'none'"
      v-model:open="surfaceOpen"
      :view="surfaceView"
      :container="container"
      :reference="reference"
      :side="side"
      :scheme="scheme"
      @close="closeSurface"
      @edit="edit"
      @remove="remove"
      @submit="submit"
      @cancel="cancelEdit"
      @close-auto-focus="restoreFocus"
    />
  </section>
</template>
