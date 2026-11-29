import { type VariantProps, cva } from 'class-variance-authority';

/**
 * Returns the classes of the scrolling time grid. It defines the grid's local variables:
 * `--calendar-hour` (row height), `--calendar-gutter` (hour column width) and
 * `--calendar-column-end` (free space beside entries for clicking to create). Set
 * `--calendar-timeline-max-height` on the calendar to change the scroll height.
 */
export const calendarTimeGridVariants = cva(
  `
    [--calendar-column-end:--spacing(2)]
    [--calendar-gutter:--spacing(16)]
    [--calendar-hour:--spacing(13)]

    overflow-x-hidden
    overflow-y-auto
    overscroll-contain
    scrollbar-gutter-stable

    max-h-(--calendar-timeline-max-height,min(70dvh,52rem))

    @max-2xl/calendar:[--calendar-column-end:--spacing(0.5)]
    @max-2xl/calendar:[--calendar-gutter:--spacing(12)]
    @max-2xl/calendar:[--calendar-hour:--spacing(12)]
  `,
  {
    variants: {
      single: {
        true: '[--calendar-column-end:10%]',
        false: '',
      },
    },
  },
);

export type CalendarTimeGridVariants = VariantProps<typeof calendarTimeGridVariants>;

/**
 * Classes shared by the heading, all-day and hour rows: the hour gutter, then one column per day.
 */
export const calendarTimeGridColumnsClasses =
  'grid grid-cols-[var(--calendar-gutter)_repeat(var(--calendar-timeline-days),minmax(0,1fr))]';

/**
 * Classes of the sticky block with the day headings and the all-day row.
 */
export const calendarTimeGridHeadClasses = `
  sticky
  top-0
  z-4

  border-b
  border-rule

  bg-card
`;

/**
 * Classes of the gutter cell above the hours, which shows the time zone.
 */
export const calendarTimeGridZoneClasses = `
  grid
  items-end
  justify-items-end
  whitespace-nowrap

  px-2
  pb-2

  bg-card

  text-[10px]
  text-muted-foreground

  @max-2xl/calendar:px-1
`;

/**
 * Returns the classes of a day heading; with several days it is a button to open the day.
 */
export const calendarTimeGridHeadingVariants = cva(
  `
    group/day
    flex
    flex-col
    items-center
    gap-0.5

    min-w-0
    px-0.5
    pt-2
    pb-1.5

    border-s
    border-rule
  `,
  {
    variants: {
      single: {
        true: 'items-start px-3',
        false: '',
      },
    },
  },
);

/**
 * Returns the classes of a heading's weekday name.
 */
export const calendarTimeGridWeekdayVariants = cva(
  `
    text-[11px]
    font-semibold
    tracking-label
    text-muted-foreground
    uppercase

    @max-2xl/calendar:text-[10px]
    @max-2xl/calendar:tracking-normal
  `,
  {
    variants: {
      today: { true: 'text-signal', false: '' },
    },
  },
);

/**
 * Returns the classes of a heading's day number.
 */
export const calendarTimeGridDateVariants = cva(
  `
    grid
    place-items-center

    min-w-9
    h-8
    px-1.5

    rounded-lg

    text-xl
    font-book
    text-foreground
    tabular-nums

    @max-2xl/calendar:min-w-7
    @max-2xl/calendar:h-6.5
    @max-2xl/calendar:px-0.75
    @max-2xl/calendar:text-base
  `,
  {
    variants: {
      interactive: { true: 'group-hover/day:bg-accent', false: '' },
      today: {
        true: `
          bg-signal

          font-semibold
          text-card

          group-hover/day:bg-signal
        `,
        false: '',
      },
    },
  },
);

/**
 * Classes of the all-day row.
 */
export const calendarTimeGridAllDayClasses = `
  min-h-7.5

  border-t
  border-rule
`;

/**
 * Classes of the all-day row's gutter: its label and the collapse toggle.
 */
export const calendarTimeGridAllDayGutterClasses = `
  flex
  flex-col
  items-end
  justify-center
  gap-0.5

  px-2
  py-0.5

  bg-card

  text-end
  text-[11px]
  text-muted-foreground

  @max-2xl/calendar:px-1
  @max-2xl/calendar:text-[10px]
`;

/**
 * Classes of the button that expands or collapses the all-day row.
 */
export const calendarTimeGridToggleClasses = `
  grid
  place-items-center

  w-5.5
  h-5

  rounded-md

  hover:bg-accent
  hover:text-foreground
`;

/**
 * Classes of the all-day entries' grid.
 */
export const calendarTimeGridAllDayEventsClasses = `
  col-[2/-1]
  grid
  grid-cols-[repeat(var(--calendar-timeline-days),minmax(0,1fr))]
  auto-rows-5.5
  content-center
  overflow-y-auto

  max-h-50
  pt-1
  pb-0.5
`;

/**
 * Classes of an all-day cell, the target for selecting days.
 */
export const calendarTimeGridAllDayCellClasses = `
  min-h-5.5

  border-s
  border-rule
`;

/**
 * Classes of a collapsed all-day column's "+n more" control.
 */
export const calendarTimeGridMoreClasses = `
  z-1
  justify-self-start
  whitespace-nowrap

  ms-1
  px-1.5

  rounded-md

  text-[11px]
  font-medium
  text-muted-foreground

  hover:bg-accent
  hover:text-foreground
`;

/**
 * Classes of the hour labels' column.
 */
export const calendarTimeGridHoursClasses =
  `
  grid
  grid-rows-[repeat(var(--calendar-timeline-hours),var(--calendar-hour))]

  bg-card
`;

/**
 * Classes of an hour label, centred on its hour line.
 */
export const calendarTimeGridHourClasses = `
  self-start
  whitespace-nowrap

  pe-2
  -translate-y-1/2

  text-end
  text-[11px]/none
  text-muted-foreground
  tabular-nums
`;

/**
 * Returns the classes of a day column.
 */
export const calendarTimeGridColumnVariants = cva(
  `
    relative

    border-s
    border-rule
  `,
  {
    variants: {
      today: { true: 'bg-signal/7', false: '' },
    },
  },
);

/**
 * Classes of the slot lines behind a column's entries.
 */
export const calendarTimeGridRulesClasses = `
  grid
  grid-rows-[repeat(var(--calendar-timeline-slots),calc(var(--calendar-hour)*var(--calendar-timeline-slot-ratio)))]
`;

/**
 * Returns the classes of one slot line: dashed within an hour, solid on the hour.
 */
export const calendarTimeGridRuleVariants = cva(
  `
    border-b
    border-dashed
    border-rule/55
  `,
  {
    variants: {
      hour: { true: 'border-solid border-rule', false: '' },
    },
  },
);

/**
 * Classes of a block outside business hours.
 */
export const calendarTimeGridClosedClasses = `
  pointer-events-none
  absolute
  inset-x-0

  bg-muted/60
`;

/**
 * Classes of the current-time line in today's column.
 */
export const calendarTimeGridNowClasses = `
  pointer-events-none
  absolute
  inset-x-0
  z-3

  h-0.5
  -mt-px

  bg-destructive

  before:absolute
  before:-top-1
  before:-left-1.25
  before:size-2.5
  before:rounded-full
  before:bg-destructive
`;
