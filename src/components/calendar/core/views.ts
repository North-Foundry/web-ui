import CalendarAgendaView from '../CalendarAgendaView.vue';
import CalendarMonthView from '../CalendarMonthView.vue';
import CalendarTimeGrid from '../CalendarTimeGrid.vue';
import {
  addDays,
  formatPeriod,
  formatRange,
  movePeriod,
  rangeDays,
  startOfWeek,
  viewRange,
} from './dates';
import type { BuiltInCalendarView, CalendarView, CalendarViewDefinition } from './model';

interface ViewOptions {
  id?: CalendarView;
  label?: string;
  /** A single-key keyboard shortcut; pass `false` to remove the default one. */
  shortcut?: string | false;
  hiddenDays?: readonly number[];
}

/**
 * Resolves a view's shortcut from its options and default.
 */
function shortcutOf(options: ViewOptions, fallback?: string): string | undefined {
  return options.shortcut === false ? undefined : (options.shortcut ?? fallback);
}

/**
 * Returns its argument with the view definition type, for custom views.
 */
export function defineCalendarView(definition: CalendarViewDefinition): CalendarViewDefinition {
  return definition;
}

/**
 * The month grid, padded to whole weeks.
 */
export function monthView(options: ViewOptions = {}): CalendarViewDefinition {
  return {
    id: options.id ?? 'month',
    label: options.label,
    shortcut: shortcutOf(options, 'm'),
    hiddenDays: options.hiddenDays,
    component: CalendarMonthView,
    range: (date, { weekStartsOn }) => viewRange(date, 'month', weekStartsOn),
    move: (date, direction) => movePeriod(date, 'month', direction),
    title: (date, _range, { locale }) => formatPeriod(date, 'month', locale),
  };
}

/**
 * A time grid over a number of days. Seven days align to the start of the week; other lengths
 * start on the current date and step by their own length.
 */
export function timeGridView(
  options: ViewOptions & { days: number; align?: 'week' | 'date' },
): CalendarViewDefinition {
  const days = Math.max(1, Math.floor(options.days));
  const align = options.align ?? (days === 7 ? 'week' : 'date');
  return {
    id: options.id ?? `${days}-days`,
    label:
      options.label ??
      (days === 1 || days === 7
        ? undefined
        : (messages) => messages.days.replace('{count}', String(days))),
    shortcut: shortcutOf(options),
    hiddenDays: options.hiddenDays,
    component: CalendarTimeGrid,
    range: (date, { weekStartsOn }) => {
      const start = align === 'week' ? startOfWeek(date, weekStartsOn) : date;
      return { start, end: addDays(start, days) };
    },
    move: (date, direction) => addDays(date, direction * days),
    title: (date, range, { locale, hiddenDays }) => {
      const visible = rangeDays(range, hiddenDays);
      const first = visible[0];
      const last = visible[visible.length - 1];
      if (days === 1 || !first || !last) {
        return formatPeriod(date, 'day', locale);
      }
      return formatRange({ start: first, end: addDays(last, 1) }, locale);
    },
  };
}

/**
 * The seven-day time grid.
 */
export function weekView(options: ViewOptions = {}): CalendarViewDefinition {
  return timeGridView({
    ...options,
    id: options.id ?? 'week',
    shortcut: options.shortcut ?? 'w',
    days: 7,
    align: 'week',
  });
}

/**
 * The week without Saturday and Sunday.
 */
export function workWeekView(options: ViewOptions = {}): CalendarViewDefinition {
  return weekView({
    ...options,
    id: options.id ?? 'work-week',
    shortcut: options.shortcut ?? 'x',
    hiddenDays: [0, 6],
  });
}

/**
 * The one-day time grid.
 */
export function dayView(options: ViewOptions = {}): CalendarViewDefinition {
  return timeGridView({
    ...options,
    id: options.id ?? 'day',
    shortcut: options.shortcut ?? 'd',
    days: 1,
  });
}

/**
 * A list of entries grouped by date: the current month, or a number of days from the current date.
 */
export function agendaView(options: ViewOptions & { days?: number } = {}): CalendarViewDefinition {
  const days = options.days === undefined ? undefined : Math.max(1, Math.floor(options.days));
  return {
    id: options.id ?? 'agenda',
    label: options.label,
    shortcut: shortcutOf(options, 'a'),
    hiddenDays: options.hiddenDays,
    component: CalendarAgendaView,
    range: (date, { weekStartsOn }) =>
      days === undefined
        ? viewRange(date, 'agenda', weekStartsOn)
        : { start: date, end: addDays(date, days) },
    move: (date, direction) =>
      days === undefined ? movePeriod(date, 'agenda', direction) : addDays(date, direction * days),
    title: (date, range, { locale }) =>
      days === undefined ? formatPeriod(date, 'agenda', locale) : formatRange(range, locale),
  };
}

const builtInViews: Record<BuiltInCalendarView, () => CalendarViewDefinition> = {
  month: monthView,
  week: weekView,
  day: dayView,
  agenda: agendaView,
};

export const DEFAULT_CALENDAR_VIEWS: readonly BuiltInCalendarView[] = [
  'month',
  'week',
  'day',
  'agenda',
];

/**
 * Turns a mix of built-in view ids and view definitions into definitions.
 */
export function resolveCalendarViews(
  views: readonly (CalendarViewDefinition | BuiltInCalendarView)[],
): CalendarViewDefinition[] {
  return views.map((view) => (typeof view === 'string' ? builtInViews[view]() : view));
}
