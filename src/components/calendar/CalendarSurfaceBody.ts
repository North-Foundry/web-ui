import type { CalendarDate, CalendarEvent, CalendarEventDraft } from './core/model';

/** What the event surface shows. */
export type CalendarSurfaceView =
  | { mode: 'details' | 'edit'; event: CalendarEvent }
  | { mode: 'create'; draft: CalendarEventDraft }
  | { mode: 'overflow'; day: CalendarDate; events: CalendarEvent[] };

/**
 * Classes of the action buttons above the title.
 */
export const calendarSurfaceBarClasses = `
  flex
  items-center
  justify-end
  gap-0.5

  -me-2.5
  -mt-2
  mb-0.5
`;

/**
 * Classes of the colour mark and title.
 */
export const calendarSurfaceHeaderClasses = `
  flex
  items-start
  gap-3
`;

/**
 * Classes of the entry's colour mark, aligned with the title's first line.
 */
export const calendarSurfaceMarkClasses = `
  shrink-0

  mt-1.75
  size-3.5

  rounded-sm

  bg-(--calendar-event-color)
`;

/**
 * Classes of the surface title.
 */
export const calendarSurfaceTitleClasses = `
  min-w-0

  text-xl
  font-semibold
  tracking-tight
  wrap-anywhere
`;

/**
 * Classes of the list of a crowded date's entries.
 */
export const calendarSurfaceOverflowClasses = `
  grid
  gap-0.5

  mt-4
`;
