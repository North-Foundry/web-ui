import type { CalendarDate, CalendarEvent, DateRange } from './model';
import { addDays, civilDate, dateKey, localDate } from './dates';

/** An entry's placement in one week row. */
export interface MonthSegment<E extends CalendarEvent = CalendarEvent> {
  event: E;
  /** The first column, counted from the start of the week. */
  start: number;
  span: number;
  lane: number;
  continuesBefore: boolean;
  continuesAfter: boolean;
}

/** A timed entry's placement in one day column, in minutes after midnight. */
export interface TimedEntry<E extends CalendarEvent = CalendarEvent> {
  event: E;
  startMinutes: number;
  endMinutes: number;
  lane: number;
  columns: number;
}

/**
 * Returns the calendar-day range occupied by an event.
 */
export function eventRange(event: CalendarEvent): DateRange {
  if (event.kind === 'all-day') {
    return { start: event.start, end: event.end };
  }
  if (event.kind === 'floating') {
    const start = event.start.slice(0, 10) as CalendarDate;
    const endDate = event.end.slice(0, 10) as CalendarDate;
    const end =
      event.start === event.end
        ? addDays(start, 1)
        : isMidnight(event.end)
          ? endDate
          : addDays(endDate, 1);
    return { start, end };
  }
  const start = dateKey(new Date(event.start));
  if (event.start === event.end) {
    return { start, end: addDays(start, 1) };
  }
  const end = dateKey(new Date(event.end - 1));
  return { start, end: addDays(end, 1) };
}

/**
 * Tests whether two half-open date ranges overlap.
 */
export function intersects(a: DateRange, b: DateRange): boolean {
  return a.start < b.end && b.start < a.end;
}

/**
 * Orders by displayed start date and time, then all-day status, title, and id.
 */
export function orderEvents(a: CalendarEvent, b: CalendarEvent): number {
  const positionA = displayPosition(a);
  const positionB = displayPosition(b);
  const dateOrder = positionA.date.localeCompare(positionB.date);
  if (dateOrder !== 0) {
    return dateOrder;
  }
  const kindOrder = Number(a.kind !== 'all-day') - Number(b.kind !== 'all-day');
  if (kindOrder !== 0) {
    return kindOrder;
  }
  const timeOrder = positionA.minutes - positionB.minutes;
  return timeOrder || a.title.localeCompare(b.title) || a.id.localeCompare(b.id);
}

/**
 * Lays out events intersecting a week into the earliest available lanes.
 *
 * When maxVisibleLanes is set, overflowing segments share the lane at that
 * index, leaving maxVisibleLanes regular lanes visible.
 */
export function monthSegments<E extends CalendarEvent>(
  events: readonly E[],
  week: readonly CalendarDate[],
  maxVisibleLanes?: number,
): MonthSegment<E>[] {
  if (week.length === 0) {
    return [];
  }
  const first = week[0];
  const last = week[week.length - 1];
  if (first === undefined || last === undefined) {
    return [];
  }
  const afterLast = addDays(last, 1);
  const segments = events
    .map((event) => {
      const range = eventRange(event);
      const clippedStart = range.start < first ? first : range.start;
      const clippedEnd = range.end > afterLast ? afterLast : range.end;
      return {
        event,
        start: dayDifference(first, clippedStart),
        span: dayDifference(clippedStart, clippedEnd),
        lane: 0,
        continuesBefore: range.start < first,
        continuesAfter: range.end > afterLast,
      };
    })
    .filter((segment) => segment.span > 0);
  segments.sort((a, b) => a.start - b.start || b.span - a.span || orderEvents(a.event, b.event));
  const laneEnds: number[] = [];
  const laneLimit =
    maxVisibleLanes === undefined || !Number.isFinite(maxVisibleLanes)
      ? undefined
      : Math.max(0, Math.floor(maxVisibleLanes));
  for (const segment of segments) {
    let lane = laneEnds.findIndex((end) => end <= segment.start);
    if (lane < 0) {
      lane = laneLimit !== undefined && laneEnds.length >= laneLimit ? laneLimit : laneEnds.length;
    }
    if (laneLimit === undefined || lane < laneLimit) {
      laneEnds[lane] = segment.start + segment.span;
    }
    segment.lane = lane;
  }
  return segments;
}

/**
 * Clips timed events to a browser-local day and assigns overlap columns.
 */
export function timedLayout<E extends CalendarEvent>(
  events: readonly E[],
  day: CalendarDate,
): TimedEntry<E>[] {
  const localStart = localDate(day).getTime();
  const localEnd = localDate(addDays(day, 1)).getTime();
  const floatingStart = civilMinutes(day, '00:00');
  const floatingEnd = floatingStart + 1440;
  const entries: TimedEntry<E>[] = [];

  for (const event of events) {
    if (event.kind === 'all-day') {
      continue;
    }
    if (event.kind === 'instant') {
      if (event.end < event.start) {
        continue;
      }
      if (event.start === event.end) {
        if (event.start < localStart || event.start >= localEnd) {
          continue;
        }
      } else if (event.end <= localStart || event.start >= localEnd) {
        continue;
      }
      const start = Math.max(event.start, localStart);
      const end = Math.min(event.end, localEnd);
      const startMinutes = wallMinutes(start);
      let endMinutes = end === localEnd ? 1440 : wallMinutes(end);
      endMinutes = Math.min(1440, Math.max(endMinutes, startMinutes + 15));
      entries.push({ event, startMinutes, endMinutes, lane: 0, columns: 1 });
      continue;
    }

    const start = civilMinutes(event.start.slice(0, 10) as CalendarDate, event.start.slice(11));
    const end = civilMinutes(event.end.slice(0, 10) as CalendarDate, event.end.slice(11));
    if (end < start) {
      continue;
    }
    if (start === end) {
      if (start < floatingStart || start >= floatingEnd) {
        continue;
      }
    } else if (start >= floatingEnd || end <= floatingStart) {
      continue;
    }
    const clippedStart = Math.max(start, floatingStart);
    const clippedEnd = Math.min(end, floatingEnd);
    const startMinutes = clippedStart - floatingStart;
    const endMinutes = Math.min(1440, Math.max(clippedEnd - floatingStart, startMinutes + 15));
    entries.push({ event, startMinutes, endMinutes, lane: 0, columns: 1 });
  }

  entries.sort(
    (a, b) =>
      a.startMinutes - b.startMinutes ||
      b.endMinutes - a.endMinutes ||
      orderEvents(a.event, b.event),
  );
  let group: typeof entries = [];
  let groupEnd = -1;
  /**
   * Assigns lanes within one cluster of overlapping entries and shares the cluster's width.
   */
  const layoutGroup = () => {
    const laneEnds: number[] = [];
    for (const entry of group) {
      let lane = laneEnds.findIndex((end) => end <= entry.startMinutes);
      if (lane < 0) {
        lane = laneEnds.length;
      }
      entry.lane = lane;
      laneEnds[lane] = entry.endMinutes;
    }
    for (const entry of group) {
      entry.columns = laneEnds.length;
    }
  };
  for (const entry of entries) {
    if (group.length > 0 && entry.startMinutes >= groupEnd) {
      layoutGroup();
      group = [];
      groupEnd = -1;
    }
    group.push(entry);
    groupEnd = Math.max(groupEnd, entry.endMinutes);
  }
  if (group.length > 0) {
    layoutGroup();
  }
  return entries;
}

/** Share of a lane an entry may spread over its right neighbour, as in Google Calendar. */
const CASCADE_SPREAD = 1.7;

/**
 * Places timed entries of one day column. An entry with no overlapping entry to its right
 * stretches to the column edge; otherwise it spreads partly under the next lane, which is drawn on
 * top, so overlapping entries stay wide and readable. `left` and `width` are fractions of the
 * column, and `layer` orders the stacking.
 */
export function cascadeEntries<E extends CalendarEvent>(
  entries: readonly TimedEntry<E>[],
): (TimedEntry<E> & { left: number; width: number; layer: number })[] {
  return entries.map((entry) => {
    const left = entry.lane / entry.columns;
    const next = entries
      .filter(
        (other) =>
          other.lane > entry.lane &&
          other.startMinutes < entry.endMinutes &&
          entry.startMinutes < other.endMinutes,
      )
      .reduce((lane, other) => Math.min(lane, other.lane), entry.columns);
    const share = (next - entry.lane) / entry.columns;
    const width = next === entry.columns ? 1 - left : Math.min(1 - left, share * CASCADE_SPREAD);
    return { ...entry, left, width, layer: entry.lane + 1 };
  });
}

/**
 * Tests whether a timed entry lasts at least a day, so it belongs with all-day entries in time
 * grids.
 */
export function isMultiDayTimed(event: CalendarEvent): boolean {
  if (event.kind === 'all-day') {
    return false;
  }
  if (event.kind === 'instant') {
    return event.end - event.start >= 86_400_000;
  }
  const start = new Date(`${event.start.slice(0, 19)}Z`).getTime();
  const end = new Date(`${event.end.slice(0, 19)}Z`).getTime();
  return end - start >= 86_400_000;
}

/**
 * Maps segments laid out over a full week onto the columns that remain after hiding weekdays.
 * Segments that fall entirely on hidden days are dropped.
 */
export function projectSegments<E extends CalendarEvent>(
  segments: readonly MonthSegment<E>[],
  week: readonly CalendarDate[],
  visible: readonly CalendarDate[],
): MonthSegment<E>[] {
  if (visible.length === week.length) {
    return [...segments];
  }
  const columns = week.map((day) => visible.indexOf(day));
  const result: MonthSegment<E>[] = [];
  for (const segment of segments) {
    const covered = columns
      .slice(segment.start, segment.start + segment.span)
      .filter((column) => column >= 0);
    const first = covered[0];
    const last = covered[covered.length - 1];
    if (first === undefined || last === undefined) {
      continue;
    }
    result.push({
      ...segment,
      start: first,
      span: last - first + 1,
      continuesBefore: segment.continuesBefore || columns[segment.start] !== first,
      continuesAfter:
        segment.continuesAfter || columns[segment.start + segment.span - 1] !== last,
    });
  }
  return result;
}

/**
 * Returns the displayed date and wall-clock minute for an event's start.
 */
function displayPosition(event: CalendarEvent): {
  date: CalendarDate;
  minutes: number;
} {
  if (event.kind === 'all-day') {
    return { date: event.start, minutes: 0 };
  }
  if (event.kind === 'floating') {
    return {
      date: event.start.slice(0, 10) as CalendarDate,
      minutes: timeMinutes(event.start.slice(11)),
    };
  }
  const start = new Date(event.start);
  return {
    date: dateKey(start),
    minutes: start.getHours() * 60 + start.getMinutes() + start.getSeconds() / 60,
  };
}

/**
 * Tests whether a floating ISO date-time ends exactly at midnight.
 */
function isMidnight(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}T00:00(?::00(?:\.0+)?)?$/.test(value);
}

/**
 * Converts an ISO wall-clock time to minutes after midnight.
 */
function timeMinutes(value: string): number {
  const match = /^(\d{2}):(\d{2})(?::(\d{2}(?:\.\d+)?))?/.exec(value);
  if (!match) {
    return 0;
  }
  return Number(match[1]) * 60 + Number(match[2]) + Number(match[3] ?? 0) / 60;
}

/**
 * Converts a civil date and wall-clock time to a timezone-independent minute.
 */
function civilMinutes(day: CalendarDate, time: string): number {
  return civilDate(day).getTime() / 60000 + timeMinutes(time);
}

/**
 * Returns the browser-local wall-clock minute for an instant.
 */
function wallMinutes(timestamp: number): number {
  const date = new Date(timestamp);
  return date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60;
}

/**
 * Returns the number of civil days between two date keys.
 */
function dayDifference(start: CalendarDate, end: CalendarDate): number {
  return (civilDate(end).getTime() - civilDate(start).getTime()) / 86_400_000;
}
