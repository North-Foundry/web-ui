import { addDays, dateKey, localDate } from './dates';
import type {
  CalendarDate,
  CalendarEditable,
  CalendarEvent,
  CalendarEventDraft,
  CalendarEventPermissions,
  CalendarIntent,
  CalendarTimedKind,
} from './model';

/** The id of the placeholder entry shown while a new entry is being selected or created. */
export const CALENDAR_DRAFT_ID = 'nf-calendar-draft';

const READ_ONLY: CalendarEventPermissions = {
  open: true,
  edit: false,
  move: false,
  resize: false,
  delete: false,
};

const FULL_ACCESS: CalendarEventPermissions = {
  open: true,
  edit: true,
  move: true,
  resize: true,
  delete: true,
};

/**
 * Wraps a payload with `preventDefault`, so a listener can cancel the calendar's default action.
 */
export function createIntent<T extends object>(payload: T): T & CalendarIntent {
  let prevented = false;
  return Object.defineProperties(payload as T & CalendarIntent, {
    defaultPrevented: {
      enumerable: true,
      /**
       * Reads whether a listener has cancelled the default action so far.
       */
      get: () => prevented,
    },
    preventDefault: {
      /**
       * Cancels the calendar's default response to this intent.
       */
      value: () => {
        prevented = true;
      },
    },
  });
}

/**
 * Resolves what the user may do with an entry; an entry with `editable: false` stays read-only.
 */
export function resolvePermissions<TData>(
  event: CalendarEvent<TData>,
  editable: CalendarEditable<TData> | undefined,
): CalendarEventPermissions {
  if (event.editable === false || event.id === CALENDAR_DRAFT_ID) {
    return { ...READ_ONLY, open: event.id !== CALENDAR_DRAFT_ID };
  }
  const rule = typeof editable === 'function' ? editable(event) : editable;
  if (rule === true || (rule === undefined && event.editable === true)) {
    return FULL_ACCESS;
  }
  if (!rule) {
    return READ_ONLY;
  }
  return { ...READ_ONLY, ...rule };
}

/**
 * Rounds a number of minutes to the nearest multiple of a step.
 */
export function snapMinutes(minutes: number, step: number): number {
  return step > 0 ? Math.round(minutes / step) * step : minutes;
}

/**
 * Moves an entry, or only its end, by whole days and wall-clock minutes. Day steps keep the time
 * of day across daylight saving changes. The end never moves before the start.
 */
export function shiftEvent<E extends CalendarEvent | CalendarEventDraft>(
  event: E,
  amount: { days?: number; minutes?: number },
  edge: 'both' | 'end' = 'both',
): E {
  const days = amount.days ?? 0;
  const minutes = amount.minutes ?? 0;
  if (event.kind === 'all-day') {
    const start = edge === 'both' ? addDays(event.start, days) : event.start;
    const end = addDays(event.end, days);
    return { ...event, start, end: end > start ? end : addDays(start, 1) };
  }
  if (event.kind === 'floating') {
    const start = edge === 'both' ? shiftFloating(event.start, days, minutes) : event.start;
    const end = shiftFloating(event.end, days, minutes);
    return { ...event, start, end: end >= start ? end : start };
  }
  const start = edge === 'both' ? shiftInstant(event.start, days, minutes) : event.start;
  const end = shiftInstant(event.end, days, minutes);
  return { ...event, start, end: Math.max(start, end) };
}

/**
 * Builds a timed draft on a day between two minutes after midnight.
 */
export function timedDraft<TData>(
  day: CalendarDate,
  startMinutes: number,
  endMinutes: number,
  kind: CalendarTimedKind,
  title = '',
): CalendarEventDraft<TData> {
  if (kind === 'floating') {
    return {
      kind,
      title,
      start: floatingAt(day, startMinutes),
      end: floatingAt(day, endMinutes),
    };
  }
  return {
    kind,
    title,
    start: instantAt(day, startMinutes),
    end: instantAt(day, endMinutes),
  };
}

/**
 * Builds an all-day draft covering a half-open range of dates.
 */
export function allDayDraft<TData>(
  start: CalendarDate,
  end: CalendarDate,
  title = '',
): CalendarEventDraft<TData> {
  return { kind: 'all-day', title, start, end };
}

/**
 * Tests whether two versions of an entry occupy the same time.
 */
export function sameTiming(a: CalendarEventDraft, b: CalendarEventDraft): boolean {
  return a.kind === b.kind && a.start === b.start && a.end === b.end;
}

/**
 * Formats an entry boundary for a native date or datetime-local input. All-day ends are shown as
 * the last included date.
 */
export function boundaryInputValue(event: CalendarEventDraft, edge: 'start' | 'end'): string {
  if (event.kind === 'all-day') {
    return edge === 'start' ? event.start : addDays(event.end, -1);
  }
  if (event.kind === 'floating') {
    return event[edge].slice(0, 16);
  }
  const value = new Date(event[edge]);
  const hours = String(value.getHours()).padStart(2, '0');
  const minutes = String(value.getMinutes()).padStart(2, '0');
  return `${dateKey(value)}T${hours}:${minutes}`;
}

/**
 * Applies a native input value to an entry boundary, the inverse of `boundaryInputValue`.
 * Invalid values leave the entry unchanged.
 */
export function withBoundaryInput<E extends CalendarEventDraft>(
  event: E,
  edge: 'start' | 'end',
  value: string,
): E {
  if (event.kind === 'all-day') {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return event;
    }
    return { ...event, [edge]: edge === 'start' ? value : addDays(value, 1) };
  }
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) {
    return event;
  }
  if (event.kind === 'floating') {
    return { ...event, [edge]: `${value}:00` };
  }
  const timestamp = new Date(value).getTime();
  return Number.isNaN(timestamp) ? event : { ...event, [edge]: timestamp };
}

/**
 * Tests whether an entry ends after it starts, or at its start for a timed point entry.
 */
export function hasValidRange(event: CalendarEventDraft): boolean {
  return event.kind === 'all-day' ? event.end > event.start : event.end >= event.start;
}

/**
 * Shifts a floating ISO wall time on a neutral axis, so no local transition alters it.
 */
function shiftFloating(value: string, days: number, minutes: number): string {
  const date = new Date(`${value.slice(0, 19)}Z`);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  date.setUTCDate(date.getUTCDate() + days);
  date.setUTCMinutes(date.getUTCMinutes() + minutes);
  return date.toISOString().slice(0, 19);
}

/**
 * Shifts an instant by local calendar days, then by wall-clock minutes.
 */
function shiftInstant(value: number, days: number, minutes: number): number {
  const date = new Date(value);
  date.setDate(date.getDate() + days);
  date.setMinutes(date.getMinutes() + minutes);
  return date.getTime();
}

/**
 * Returns the floating ISO wall time a number of minutes after a date's midnight.
 */
function floatingAt(day: CalendarDate, minutes: number): string {
  return shiftFloating(`${day}T00:00:00`, 0, minutes);
}

/**
 * Returns the browser-local instant a number of minutes after a date's local midnight.
 */
function instantAt(day: CalendarDate, minutes: number): number {
  const date = localDate(day);
  date.setMinutes(minutes);
  return date.getTime();
}
