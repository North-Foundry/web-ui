import type { BuiltInCalendarView, CalendarDate, DateRange } from './model';

const DAY_MS = 86_400_000;

/**
 * Returns a date key using the local calendar date of a Date.
 */
export function dateKey(date: Date): CalendarDate {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parses a date key as local midnight when that local date exists.
 */
export function localDate(date: CalendarDate): Date {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number);
  const result = new Date(0);
  result.setFullYear(year, month - 1, day);
  result.setHours(0, 0, 0, 0);
  return result;
}

/**
 * Returns a Date representing the civil date at UTC midnight.
 *
 * Use an Intl formatter with timeZone: 'UTC' to display this date key without
 * shifting it into the browser's timezone.
 */
export function civilDate(date: CalendarDate): Date {
  return new Date(civilTimestamp(date));
}

/**
 * Adds calendar days in civil time, including dates skipped by local timezone
 * transitions.
 */
export function addDays(date: CalendarDate, amount: number): CalendarDate {
  const result = new Date(civilTimestamp(date));
  result.setUTCDate(result.getUTCDate() + amount);
  return dateKeyFromUtc(result);
}

/**
 * Returns the start of the week containing date; Sunday is 0. Invalid values
 * use Monday as the week start.
 */
export function startOfWeek(date: CalendarDate, weekStartsOn = 1): CalendarDate {
  const firstDay = normalizeWeekStartsOn(weekStartsOn);
  const weekday = civilDate(date).getUTCDay();
  return addDays(date, -((weekday - firstDay + 7) % 7));
}

/**
 * Returns a month grid padded to complete weeks.
 */
export function monthGrid(date: CalendarDate, weekStartsOn = 1): CalendarDate[][] {
  const [year = 0, month = 1] = date.split('-').slice(0, 2).map(Number);
  const monthStart = makeDateKey(year, month, 1);
  const first = startOfWeek(monthStart, weekStartsOn);
  const lastDay = daysInMonth(year, month);
  const last = startOfWeek(makeDateKey(year, month, lastDay), weekStartsOn);
  const count = (civilTimestamp(last) - civilTimestamp(first)) / DAY_MS + 7;
  const weeks: CalendarDate[][] = [];

  for (let offset = 0; offset < count; offset += 7) {
    const week: CalendarDate[] = [];
    for (let day = 0; day < 7; day += 1) {
      week.push(addDays(first, offset + day));
    }
    weeks.push(week);
  }
  return weeks;
}

/**
 * Returns the visible range for a calendar view, with an exclusive end.
 */
export function viewRange(
  date: CalendarDate,
  view: BuiltInCalendarView,
  weekStartsOn = 1,
): DateRange {
  if (view === 'day') {
    return { start: date, end: addDays(date, 1) };
  }
  if (view === 'week') {
    const start = startOfWeek(date, weekStartsOn);
    return { start, end: addDays(start, 7) };
  }

  const [year = 0, month = 1] = date.split('-').slice(0, 2).map(Number);
  const monthStart = makeDateKey(year, month, 1);
  if (view === 'agenda') {
    return { start: monthStart, end: makeDateKey(year, month + 1, 1) };
  }

  const grid = monthGrid(date, weekStartsOn);
  const firstWeek = grid[0];
  const lastWeek = grid[grid.length - 1];
  const start = firstWeek?.[0] ?? monthStart;
  const lastDay = lastWeek?.[6] ?? monthStart;
  return { start, end: addDays(lastDay, 1) };
}

/**
 * Moves a date by one calendar period in the selected view.
 */
export function movePeriod(
  date: CalendarDate,
  view: BuiltInCalendarView,
  direction: -1 | 1,
): CalendarDate {
  if (view === 'day') {
    return addDays(date, direction);
  }
  if (view === 'week') {
    return addDays(date, direction * 7);
  }

  const [year = 0, month = 1, day = 1] = date.split('-').map(Number);
  const targetMonth = month + direction;
  const targetYear = year + Math.floor((targetMonth - 1) / 12);
  const normalizedMonth = ((((targetMonth - 1) % 12) + 12) % 12) + 1;
  return makeDateKey(
    targetYear,
    normalizedMonth,
    Math.min(day, daysInMonth(targetYear, normalizedMonth)),
  );
}

/**
 * Formats the selected calendar period for a locale without local-time date
 * shifts.
 */
export function formatPeriod(
  date: CalendarDate,
  view: BuiltInCalendarView,
  locale: string,
  weekStartsOn = 1,
): string {
  const options: Intl.DateTimeFormatOptions = {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'long',
  };
  if (view === 'month' || view === 'agenda') {
    return new Intl.DateTimeFormat(locale, options).format(civilDate(date));
  }
  if (view === 'day') {
    return new Intl.DateTimeFormat(locale, {
      ...options,
      day: 'numeric',
      weekday: 'long',
    }).format(civilDate(date));
  }

  const start = startOfWeek(date, weekStartsOn);
  return formatRange({ start, end: addDays(start, 7) }, locale);
}

/**
 * Formats a half-open date range as its first and last visible dates.
 */
export function formatRange(range: DateRange, locale: string): string {
  const formatter = new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  return formatter.formatRange(civilDate(range.start), civilDate(addDays(range.end, -1)));
}

/**
 * Lists the dates of a range, leaving out the given weekdays (Sunday is 0).
 */
export function rangeDays(range: DateRange, hiddenDays: readonly number[] = []): CalendarDate[] {
  const days: CalendarDate[] = [];
  for (let day = range.start; day < range.end; day = addDays(day, 1)) {
    if (!hiddenDays.includes(civilDate(day).getUTCDay())) {
      days.push(day);
    }
  }
  return days;
}

/**
 * Returns the number of civil days from one date to another.
 */
export function daysBetween(start: CalendarDate, end: CalendarDate): number {
  return Math.round((civilTimestamp(end) - civilTimestamp(start)) / DAY_MS);
}

/**
 * Returns the UTC-midnight timestamp for an ISO calendar date.
 */
function civilTimestamp(date: CalendarDate): number {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number);
  const result = new Date(0);
  result.setUTCFullYear(year, month - 1, day);
  result.setUTCHours(0, 0, 0, 0);
  return result.getTime();
}

/**
 * Returns a four-digit ISO date key from a UTC Date.
 */
function dateKeyFromUtc(date: Date): CalendarDate {
  const year = String(date.getUTCFullYear()).padStart(4, '0');
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Builds a normalized four-digit date key from a year, one-based month, and
 * day.
 */
function makeDateKey(year: number, month: number, day: number): CalendarDate {
  const result = new Date(0);
  result.setUTCFullYear(year, month - 1, day);
  result.setUTCHours(0, 0, 0, 0);
  return dateKeyFromUtc(result);
}

/**
 * Returns the number of days in a one-based calendar month.
 */
function daysInMonth(year: number, month: number): number {
  const result = new Date(0);
  result.setUTCFullYear(year, month, 0);
  result.setUTCHours(0, 0, 0, 0);
  return result.getUTCDate();
}

/**
 * Falls back to Monday for values outside the supported weekday range.
 */
function normalizeWeekStartsOn(weekStartsOn: number): number {
  if (Number.isInteger(weekStartsOn) && weekStartsOn >= 0 && weekStartsOn <= 6) {
    return weekStartsOn;
  }
  return 1;
}
