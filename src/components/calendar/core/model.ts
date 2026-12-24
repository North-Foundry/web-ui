import type { Component } from 'vue';
import type { CalendarMessages } from './messages';

/** An ISO calendar date (YYYY-MM-DD), with no time or timezone. */
export type CalendarDate = string;

/** Dates are inclusive at the start and exclusive at the end. */
export interface DateRange {
  start: CalendarDate;
  end: CalendarDate;
}

/** The identifiers of the views that ship with the calendar. */
export type BuiltInCalendarView = 'month' | 'week' | 'day' | 'agenda';

/** A view identifier: a built-in view or the `id` of a custom view definition. */
export type CalendarView = BuiltInCalendarView | (string & {});

/** How the start and end of a timed entry are expressed. */
export type CalendarTimedKind = 'instant' | 'floating';

interface EventFields<TData> {
  id: string;
  title: string;
  description?: string;
  location?: string;
  url?: string;
  status?: string;
  categories?: string[];
  metadata?: { label: string; value: string }[];
  color?: string;
  /** Set to false to lock this entry even when the calendar is editable. */
  editable?: boolean;
  /** The host application's own payload, passed back untouched in slots and events. */
  data?: TData;
}

/** A dated entry. `TData` types the host payload carried in `data`. */
export type CalendarEvent<TData = unknown> = EventFields<TData> &
  (
    | { kind: 'all-day'; start: CalendarDate; end: CalendarDate }
    | { kind: 'instant'; start: number; end: number; timeZone?: string }
    | { kind: 'floating'; start: string; end: string; timeZone?: string }
  );

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

/** An entry that does not exist yet, such as a range selected in the grid. */
export type CalendarEventDraft<TData = unknown> = DistributiveOmit<CalendarEvent<TData>, 'id'> & {
  id?: string;
};

export interface CalendarEventSelection<TData = unknown> {
  event: CalendarEvent<TData>;
  trigger: HTMLElement;
}

/** What the user may do with an entry. */
export interface CalendarEventPermissions {
  /** Open the details surface. */
  open: boolean;
  /** Open the editor from the details surface. */
  edit: boolean;
  /** Drag the entry, or move it with Alt + arrow keys. */
  move: boolean;
  /** Drag the end edge, or resize it with Alt + Shift + arrow keys. */
  resize: boolean;
  /** Offer a delete action in the details surface. */
  delete: boolean;
}

/**
 * Editing rules for every entry: a boolean for all permissions at once, a partial set, or a
 * function deciding per entry.
 */
export type CalendarEditable<TData = unknown> =
  | boolean
  | Partial<CalendarEventPermissions>
  | ((event: CalendarEvent<TData>) => boolean | Partial<CalendarEventPermissions>);

/** Where the built-in event surface opens. `auto` uses a popover, or a sheet on narrow screens. */
export type CalendarSurfaceMode = 'auto' | 'popover' | 'dialog' | 'sheet' | 'none';

/** Hours, as `HH:mm` wall times, that are shown as available in time grids. */
export interface CalendarBusinessHours {
  /** Weekdays with business hours; Sunday is 0. Defaults to Monday to Friday. */
  days?: readonly number[];
  start: string;
  end: string;
}

/** A payload whose default calendar behaviour the host can cancel. */
export interface CalendarIntent {
  readonly defaultPrevented: boolean;
  preventDefault(): void;
}

/** A click, double click or context menu on an entry. */
export interface CalendarEventIntent<TData = unknown> extends CalendarIntent {
  event: CalendarEvent<TData>;
  trigger: HTMLElement;
  nativeEvent: MouseEvent | KeyboardEvent;
}

/** A click on a date heading or a month cell's date. */
export interface CalendarDayIntent extends CalendarIntent {
  date: CalendarDate;
  trigger: HTMLElement;
}

/** A range picked by clicking or dragging over empty grid space. */
export interface CalendarRangeIntent<TData = unknown> extends CalendarIntent {
  draft: CalendarEventDraft<TData>;
}

/** How an entry change was made. */
export type CalendarChangeSource = 'drag' | 'resize' | 'keyboard' | 'editor';

/** A proposed new version of an entry. The host applies it by updating `events`. */
export interface CalendarEventChange<TData = unknown> {
  event: CalendarEvent<TData>;
  next: CalendarEvent<TData>;
  source: CalendarChangeSource;
}

/** Settings passed to a view's range, navigation and title functions. */
export interface CalendarViewOptions {
  locale: string;
  weekStartsOn: number;
  /** The weekdays the view leaves out; Sunday is 0. */
  hiddenDays: readonly number[];
}

/** A view that the calendar can switch to, built in or supplied by the host. */
export interface CalendarViewDefinition {
  id: CalendarView;
  /** The view menu label. Defaults to the `views` message with the same id, then the id. */
  label?: string | ((messages: CalendarMessages) => string);
  /** A single-key keyboard shortcut that opens the view, such as `w`. */
  shortcut?: string;
  /** Renders the view; it reads the calendar state with `useCalendar`. */
  component: Component;
  /** Props passed to `component`. */
  props?: Record<string, unknown>;
  /** Weekdays to leave out of this view, overriding the calendar's `hiddenDays`. */
  hiddenDays?: readonly number[];
  /** Returns the visible dates for the current date. */
  range: (date: CalendarDate, options: CalendarViewOptions) => DateRange;
  /** Returns the current date after one step backwards or forwards. */
  move: (date: CalendarDate, direction: -1 | 1, options: CalendarViewOptions) => CalendarDate;
  /** Returns the toolbar heading. Defaults to the formatted visible range. */
  title?: (date: CalendarDate, range: DateRange, options: CalendarViewOptions) => string;
}

/** The methods a `CalendarRoot` template ref exposes. */
export interface CalendarRootExposed<TData = unknown> {
  /** Shows a date, and optionally another view. */
  goTo: (date: CalendarDate, view?: CalendarView) => void;
  goToday: () => void;
  /** Steps the current view one period backwards or forwards. */
  navigate: (direction: -1 | 1) => void;
  /** Opens the details of an entry, as if it had been clicked. */
  openEvent: (id: string) => void;
  /** Opens the editor for a new entry, for example from a toolbar button. */
  createEvent: (draft: CalendarEventDraft<TData>) => Promise<void>;
  /** Closes the event surface. */
  close: () => void;
}

/**
 * What the calendar's slots receive: the date it shows, the view and the days that view covers.
 */
export interface CalendarViewScope {
  date: CalendarDate;
  view: CalendarView;
  range: DateRange;
}
