import { addDays, dateKey, civilDate } from './dates';
import type { CalendarDate, CalendarEvent } from './model';

const formatterCache = new Map<string, Intl.DateTimeFormat>();
const hourCycles = new Map<string, string>();

/**
 * Shares date and time formatters across dense views.
 */
export function formatDate(
  value: Date,
  locale: string,
  options: Intl.DateTimeFormatOptions,
): string {
  const key = JSON.stringify([locale, options]);
  let formatter = formatterCache.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, options);
    formatterCache.set(key, formatter);
  }
  return formatter.format(value);
}

/**
 * Displays a date heading with the locale's weekday and month names.
 */
export function formatDay(day: CalendarDate, locale: string, includeYear = false): string {
  return formatDate(civilDate(day), locale, {
    timeZone: 'UTC',
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: includeYear ? 'numeric' : undefined,
  });
}

/**
 * Floating values format on a neutral date axis so a local DST gap cannot alter the time.
 */
function formatEventBoundary(event: CalendarEvent, boundary: 'start' | 'end', locale: string) {
  const value = event[boundary];
  const options: Intl.DateTimeFormatOptions = {
    hour: 'numeric',
    minute: '2-digit',
  };
  if (event.kind === 'floating') {
    return formatDate(new Date(`${value}Z`), locale, {
      ...options,
      timeZone: 'UTC',
    });
  }
  return formatDate(new Date(value), locale, options);
}

/**
 * Returns the local day of either endpoint of a timed event.
 */
function eventDay(event: Exclude<CalendarEvent, { kind: 'all-day' }>, boundary: 'start' | 'end') {
  if (event.kind === 'instant') {
    return dateKey(new Date(event[boundary]));
  }
  return event[boundary].slice(0, 10);
}

/**
 * Returns a timed event's visible start and end clock labels, using 00:00 and 24:00 where the
 * event continues from or into another day.
 */
export function eventClockParts(
  event: CalendarEvent,
  locale: string,
  day?: CalendarDate,
): { start: string; end: string } | undefined {
  if (event.kind === 'all-day') {
    return undefined;
  }
  return {
    start:
      day && eventDay(event, 'start') < day ? '00:00' : formatEventBoundary(event, 'start', locale),
    end: day && eventDay(event, 'end') > day ? '24:00' : formatEventBoundary(event, 'end', locale),
  };
}

/**
 * Describes a timed event's visible clock range, including continuations if requested.
 */
export function eventClock(event: CalendarEvent, locale: string, day?: CalendarDate): string {
  const parts = eventClockParts(event, locale, day);
  if (!parts) {
    return '';
  }
  return parts.start === parts.end ? parts.start : `${parts.start} – ${parts.end}`;
}

/**
 * Formats an hour mark of a time grid: compact for 12-hour locales, such as "9 AM", and as a full
 * clock time for 24-hour locales, such as "09:00".
 */
export function formatHour(hour: number, locale: string): string {
  const date = new Date(hour * 3_600_000);
  let hourCycle = hourCycles.get(locale);
  if (!hourCycle) {
    hourCycle = new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions().hourCycle;
    hourCycles.set(locale, hourCycle ?? 'h23');
  }
  if (hourCycle === 'h11' || hourCycle === 'h12') {
    return formatDate(date, locale, { hour: 'numeric', timeZone: 'UTC' });
  }
  return formatMinutes(hour * 60, locale);
}

/**
 * Formats a minute after midnight as a wall-clock time for a locale.
 */
export function formatMinutes(minutes: number, locale: string): string {
  return formatDate(new Date(minutes * 60_000), locale, {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
  });
}

/**
 * Describes the full interval, displaying the final occupied day of an all-day event.
 */
export function eventDateLabel(event: CalendarEvent, locale: string): string {
  if (event.kind === 'all-day') {
    const last = addDays(event.end, -1);
    const start = formatDay(event.start, locale, true);
    return last === event.start ? start : `${start} – ${formatDay(last, locale, true)}`;
  }
  const start = eventDay(event, 'start');
  const end = eventDay(event, 'end');
  if (start === end) {
    return `${formatDay(start, locale, true)}, ${eventClock(event, locale)}`;
  }
  return `${formatDay(start, locale, true)}, ${formatEventBoundary(event, 'start', locale)} – ${formatDay(end, locale, true)}, ${formatEventBoundary(event, 'end', locale)}`;
}
