/**
 * Event calendar views, normalized entry types and layout utilities.
 *
 * @packageDocumentation
 */

export { default as CalendarRoot } from './CalendarRoot.vue';
export {
  calendarEventVariants,
  type CalendarEventVariants,
} from './CalendarEvent';
export { default as CalendarToolbar } from './CalendarToolbar.vue';
export { default as CalendarViewport } from './CalendarViewport.vue';
export { default as CalendarMonthView } from './CalendarMonthView.vue';
export { default as CalendarTimeGrid } from './CalendarTimeGrid.vue';
export { default as CalendarAgendaView } from './CalendarAgendaView.vue';
export { default as CalendarEvent } from './CalendarEvent.vue';
export { default as CalendarEventDetails } from './CalendarEventDetails.vue';
export { default as CalendarEventEditor } from './CalendarEventEditor.vue';
export {
  type CalendarContext,
  type CalendarInteraction,
  type CalendarTimeGridSettings,
  useCalendar,
} from './composables/context';
export {
  addDays,
  dateKey,
  daysBetween,
  formatPeriod,
  formatRange,
  localDate,
  monthGrid,
  movePeriod,
  rangeDays,
  startOfWeek,
  viewRange,
} from './core/dates';
export {
  allDayDraft,
  CALENDAR_DRAFT_ID,
  resolvePermissions,
  shiftEvent,
  timedDraft,
} from './core/edit';
export {
  eventClock,
  eventClockParts,
  eventDateLabel,
  formatDate,
  formatDay,
  formatHour,
} from './core/format';
export {
  cascadeEntries,
  eventRange,
  intersects,
  isMultiDayTimed,
  type MonthSegment,
  monthSegments,
  orderEvents,
  projectSegments,
  type TimedEntry,
  timedLayout,
} from './core/layout';
export {
  calendarMessages,
  type CalendarMessageOverrides,
  type CalendarMessages,
} from './core/messages';
export type {
  BuiltInCalendarView,
  CalendarBusinessHours,
  CalendarChangeSource,
  CalendarDate,
  CalendarDayIntent,
  CalendarEditable,
  CalendarEvent as CalendarEntry,
  CalendarEventChange,
  CalendarEventDraft,
  CalendarEventIntent,
  CalendarEventPermissions,
  CalendarEventSelection,
  CalendarIntent,
  CalendarRangeIntent,
  CalendarRootExposed,
  CalendarSurfaceMode,
  CalendarTimedKind,
  CalendarView,
  CalendarViewDefinition,
  CalendarViewOptions,
  CalendarViewScope,
  DateRange,
} from './core/model';
export {
  agendaView,
  dayView,
  DEFAULT_CALENDAR_VIEWS,
  defineCalendarView,
  monthView,
  timeGridView,
  weekView,
  workWeekView,
} from './core/views';
