import { type VariantProps, cva } from 'class-variance-authority';

/**
 * Classes of the month grid: a weekday header row above one row per week. The component sets
 * `--calendar-month-weeks`, `--calendar-month-lanes` and `--calendar-days`.
 */
export const calendarMonthViewClasses = `
  grid
  flex-1
  grid-rows-[--spacing(8)_repeat(var(--calendar-month-weeks),minmax(--spacing(26),1fr))]

  min-h-full
`;

/**
 * Classes of the weekday header row and of each week row.
 */
export const calendarMonthRowVariants = cva(
  'grid grid-cols-[repeat(var(--calendar-days),minmax(0,1fr))]',
  {
    variants: {
      row: {
        weekdays: 'border-b border-rule',
        week: `
          isolate
          grid-rows-[--spacing(8.5)_repeat(var(--calendar-month-lanes),--spacing(5))_--spacing(5)_minmax(0,1fr)]

          min-h-26

          not-last:border-b
          not-last:border-rule
        `,
      },
    },
  },
);

/**
 * Classes of a weekday name in the header row.
 */
export const calendarMonthWeekdayClasses = `
  content-center

  px-2.5

  text-xs
  font-medium
  text-muted-foreground
  capitalize

  @max-2xl/calendar:px-0.5
  @max-2xl/calendar:text-center
`;

/**
 * Returns the classes of a date cell, which spans every row of its week.
 */
export const calendarMonthCellVariants = cva(
  `
    row-span-full

    min-w-0

    border-e
    border-rule

    last-of-type:border-e-0
  `,
  {
    variants: {
      today: { true: 'bg-signal/7', false: '' },
    },
  },
);

/**
 * Classes of the top of a date cell: the date and the `day-cell` slot.
 */
export const calendarMonthCellHeadClasses = `
  flex
  items-center
  gap-1

  min-w-0
  px-1.5
  pt-1.5

  @max-2xl/calendar:justify-center
  @max-2xl/calendar:px-0
  @max-2xl/calendar:pt-1
`;

/**
 * Returns the classes of a cell's date button.
 */
export const calendarMonthDateVariants = cva(
  `
    inline-grid
    shrink-0
    place-items-center
    whitespace-nowrap

    min-w-6.5
    h-6
    px-1.5

    rounded-md

    text-[13px]
    font-medium
    tabular-nums

    hover:bg-accent
    hover:text-foreground
  `,
  {
    variants: {
      outside: { true: 'text-faint-foreground', false: '' },
      today: {
        true: `
          bg-signal

          font-semibold
          text-card

          hover:bg-signal
          hover:text-card
        `,
        false: '',
      },
    },
  },
);

export type CalendarMonthDateVariants = VariantProps<typeof calendarMonthDateVariants>;

/**
 * Classes of a date's "+n more" control.
 */
export const calendarMonthOverflowClasses = `
  z-1
  self-center
  justify-self-start
  whitespace-nowrap

  max-w-full
  min-h-5
  ms-1
  px-1.5

  rounded-md

  text-xs
  font-medium
  text-muted-foreground

  hover:bg-accent
  hover:text-foreground

  @max-2xl/calendar:ms-0.75
`;
