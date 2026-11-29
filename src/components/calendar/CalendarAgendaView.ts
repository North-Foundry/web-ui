import { cva } from 'class-variance-authority';

/**
 * Classes of the agenda list, a centred column of days.
 */
export const calendarAgendaViewClasses = `
  w-full
  max-w-190
  mx-auto
  px-5
  pt-1
  pb-5.5

  @max-2xl/calendar:px-2.5
`;

/**
 * Classes of one day: its date block beside its entries.
 */
export const calendarAgendaDayClasses = `
  grid
  grid-cols-[--spacing(19)_minmax(0,1fr)]
  items-start
  gap-4

  py-3.5

  not-first:border-t
  not-first:border-rule

  @max-2xl/calendar:grid-cols-[--spacing(14)_minmax(0,1fr)]
  @max-2xl/calendar:gap-2
`;

/**
 * Returns the classes of a day's date block: weekday, number and month.
 */
export const calendarAgendaDateVariants = cva(
  `
    flex
    flex-col
    items-center
    gap-px

    text-center
    text-muted-foreground
  `,
  {
    variants: {
      today: { true: 'text-signal', false: '' },
    },
  },
);

/**
 * Classes of the weekday in a date block.
 */
export const calendarAgendaWeekdayClasses = `
  text-[11px]
  font-semibold
  tracking-label
  uppercase
`;

/**
 * Returns the classes of the day number in a date block.
 */
export const calendarAgendaNumberVariants = cva(
  `
    text-[26px]/[1.1]
    font-book
    tabular-nums
  `,
  {
    variants: {
      today: { true: 'text-signal', false: 'text-foreground' },
    },
  },
);

/**
 * Classes of the month and year in a date block.
 */
export const calendarAgendaMonthClasses = 'text-[11px]';

/**
 * Classes of the empty state shown when the period has no entries.
 */
export const calendarAgendaEmptyClasses = `
  grid
  flex-1
  place-items-center

  p-4

  text-muted-foreground
`;
