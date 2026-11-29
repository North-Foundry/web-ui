import {
  computed,
  inject,
  type ComputedRef,
  type InjectionKey,
  type Ref,
  type ShallowRef,
  type Slots,
} from 'vue';
import {
  calendarMessages,
  DEFAULT_CALENDAR_LOCALE,
  type CalendarMessageOverrides,
  type CalendarMessages,
} from '../core/messages';
import type {
  CalendarBusinessHours,
  CalendarChangeSource,
  CalendarDate,
  CalendarEvent,
  CalendarEventDraft,
  CalendarEventPermissions,
  CalendarTimedKind,
  CalendarView,
  CalendarViewDefinition,
  DateRange,
} from '../core/model';

/** Time grid settings shared by every time grid view. */
export interface CalendarTimeGridSettings {
  /** Minutes between grid lines. */
  slotMinutes: number;
  /** Minutes that dragging and resizing snap to. */
  snapMinutes: number;
  /** Length of an entry created with a single click. */
  createMinutes: number;
  /** First visible minute after midnight. */
  startMinutes: number;
  /** Last visible minute after midnight. */
  endMinutes: number;
  /** Wall time scrolled into view when no entry is visible. */
  scrollMinutes: number;
  businessHours?: CalendarBusinessHours;
}

/** A pointer or keyboard gesture in progress, used for styling and to suppress clicks. */
export interface CalendarInteraction {
  type: 'move' | 'resize' | 'select';
  eventId?: string;
}

/**
 * The state and actions a `CalendarRoot` shares with its views, events and any component the host
 * renders inside it. Read it with `useCalendar`.
 */
export interface CalendarContext<TData = unknown> {
  locale: ComputedRef<string>;
  labels: ComputedRef<CalendarMessages>;
  weekStartsOn: ComputedRef<number>;
  date: Ref<CalendarDate>;
  view: Ref<CalendarView>;
  views: ComputedRef<readonly CalendarViewDefinition[]>;
  activeView: ComputedRef<CalendarViewDefinition>;
  /** The visible dates of the active view. */
  range: ComputedRef<DateRange>;
  /** The toolbar heading of the active view. */
  period: ComputedRef<string>;
  periodId: string;
  /** The id of the hidden description of the keyboard editing controls. */
  editHintId: string;
  /** Weekdays the active view leaves out; Sunday is 0. */
  hiddenDays: ComputedRef<readonly number[]>;
  /** Visible entries, with any drag preview and draft applied. */
  events: ComputedRef<readonly CalendarEvent<TData>[]>;
  now: ShallowRef<Date>;
  today: ComputedRef<CalendarDate>;
  timeGrid: ComputedRef<CalendarTimeGridSettings>;
  maxMonthLanes: ComputedRef<number>;
  selectable: ComputedRef<boolean>;
  createKind: ComputedRef<CalendarTimedKind>;
  /** How timed entries look in time grids. */
  eventVariant: ComputedRef<'filled' | 'soft'>;
  interaction: ShallowRef<CalendarInteraction | undefined>;
  /** True while the built-in surface is open; a pointer press then only dismisses it. */
  surfaceOpen: ComputedRef<boolean>;
  /** The host's slots, rendered by nested parts of the calendar. */
  slots: Slots;
  labelFor: (view: CalendarViewDefinition) => string;
  permissions: (event: CalendarEvent<TData>) => CalendarEventPermissions;
  eventAttrs: (event: CalendarEvent<TData>) => Record<string, unknown> | undefined;
  findEvent: (id: string) => CalendarEvent<TData> | undefined;
  navigate: (direction: -1 | 1) => void;
  goToday: () => void;
  goTo: (date: CalendarDate, view?: CalendarView) => void;
  clickDay: (date: CalendarDate, trigger: HTMLElement) => void;
  clickEvent: (event: CalendarEvent<TData>, trigger: HTMLElement, nativeEvent: MouseEvent) => void;
  doubleClickEvent: (
    event: CalendarEvent<TData>,
    trigger: HTMLElement,
    nativeEvent: MouseEvent,
  ) => void;
  contextMenuEvent: (
    event: CalendarEvent<TData>,
    trigger: HTMLElement,
    nativeEvent: MouseEvent,
  ) => void;
  showOverflow: (date: CalendarDate, events: CalendarEvent<TData>[], trigger: HTMLElement) => void;
  /** Shows an entry at a new time while it is dragged; `undefined` clears the preview. */
  preview: (next: CalendarEvent<TData> | undefined) => void;
  /** Shows the placeholder of a range being selected; `undefined` clears it. */
  previewDraft: (draft: CalendarEventDraft<TData> | undefined) => void;
  /** Reports a selected range and, unless cancelled, opens the editor for it. */
  selectRange: (draft: CalendarEventDraft<TData>) => void;
  /** Reports a changed entry to the host. */
  change: (
    event: CalendarEvent<TData>,
    next: CalendarEvent<TData>,
    source: CalendarChangeSource,
  ) => void;
  /** Moves keyboard focus to an entry after it was re-rendered. */
  focusEvent: (id: string) => void;
}

export const calendarContextKey: InjectionKey<CalendarContext> = Symbol('nf-calendar');

/**
 * Returns the context of the enclosing `CalendarRoot`. Use it in custom views and in components
 * rendered by the calendar's slots.
 */
export function useCalendar<TData = unknown>(): CalendarContext<TData> {
  const context = inject(calendarContextKey, null);
  if (!context) {
    throw new Error('useCalendar() must be called inside a CalendarRoot');
  }
  return context as unknown as CalendarContext<TData>;
}

/**
 * Returns the enclosing calendar context, or `undefined` for a part rendered on its own.
 */
export function injectCalendar(): CalendarContext | undefined {
  return inject(calendarContextKey, null) ?? undefined;
}

/**
 * Resolves a part's locale and messages: its own props first, then the enclosing calendar's.
 */
export function useCalendarLocale(props: {
  locale?: string;
  messages?: CalendarMessageOverrides;
}): {
  calendar: CalendarContext | undefined;
  locale: ComputedRef<string>;
  labels: ComputedRef<CalendarMessages>;
} {
  const calendar = injectCalendar();
  const locale = computed(() => props.locale ?? calendar?.locale.value ?? DEFAULT_CALENDAR_LOCALE);
  const labels = computed(() =>
    props.messages || !calendar
      ? calendarMessages(locale.value, props.messages)
      : calendar.labels.value,
  );
  return { calendar, locale, labels };
}
