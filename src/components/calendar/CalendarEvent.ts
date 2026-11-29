import { type VariantProps, cva } from 'class-variance-authority';

/**
 * Returns an entry's classes for its presentation, appearance and state. The entry's colour comes
 * from `--calendar-event-color`, which the component sets from the entry's `color`.
 */
export const calendarEventVariants = cva(
  `
    relative
    z-1
    flex
    items-center
    gap-1.5
    overflow-hidden

    min-w-0
    px-1.5

    rounded-md

    text-start
    text-xs
    text-foreground

    focus-visible:z-3
    focus-visible:outline-offset-1
  `,
  {
    variants: {
      variant: {
        month: `
          mx-1
          mb-0.5

          hover:bg-accent

          before:size-1.5
          before:shrink-0
          before:rounded-full
          before:bg-(--calendar-event-color)

          @max-2xl/calendar:mx-px
          @max-2xl/calendar:px-0.5
          @max-2xl/calendar:text-[11px]
          @max-2xl/calendar:before:hidden
        `,
        bar: `
          mx-0.75
          mb-0.5

          bg-(--calendar-event-color)/25

          text-(--calendar-event-color)

          hover:bg-(--calendar-event-color)/35

          @max-2xl/calendar:mx-px
          @max-2xl/calendar:px-0.5
          @max-2xl/calendar:text-[11px]
        `,
        timed: `
          absolute
          flex-col
          items-stretch
          gap-px

          py-0.75

          rounded-lg

          bg-(--calendar-event-color)

          text-(--calendar-event-foreground,var(--color-card))

          ring
          ring-card

          hover:brightness-110

          @max-2xl/calendar:px-0.75
          @max-2xl/calendar:py-0.5
          @max-2xl/calendar:text-[11px]
        `,
        agenda: `
          gap-3

          w-full
          min-h-11
          px-2.5
          py-1.5

          text-sm

          hover:bg-accent

          before:size-2
          before:shrink-0
          before:rounded-full
          before:bg-(--calendar-event-color)
        `,
      },
      appearance: {
        filled: '',
        soft: '',
      },
      compact: {
        true: `
          flex-row
          items-center
          gap-1.5

          py-0
        `,
        false: '',
      },
      continuesBefore: {
        true: 'ms-0 rounded-s-none',
        false: '',
      },
      continuesAfter: {
        true: 'me-0 rounded-e-none',
        false: '',
      },
      draft: {
        true: `
          z-4
          pointer-events-none

          bg-signal/20

          text-foreground

          ring-0
          outline
          outline-dashed
          -outline-offset-1
          outline-signal
        `,
        false: '',
      },
      dragging: {
        true: 'z-5 shadow-float',
        false: '',
      },
    },
    compoundVariants: [
      {
        variant: 'timed',
        appearance: 'soft',
        draft: false,
        class: `
          border-s-3
          border-(--calendar-event-color)

          bg-(--calendar-event-color)/25

          text-(--calendar-event-color)

          ring-0

          hover:bg-(--calendar-event-color)/35
          hover:brightness-100
        `,
      },
    ],
    defaultVariants: {
      variant: 'month',
      appearance: 'filled',
      compact: false,
      continuesBefore: false,
      continuesAfter: false,
      draft: false,
      dragging: false,
    },
  },
);

export type CalendarEventVariants = VariantProps<typeof calendarEventVariants>;

/**
 * Returns the classes of an entry's title.
 */
export const calendarEventTitleVariants = cva(
  `
    truncate

    min-w-0

    font-medium
  `,
  {
    variants: {
      variant: {
        month: '',
        bar: '',
        timed: 'font-semibold',
        agenda: '',
      },
      compact: {
        true: 'max-w-full shrink-0',
        false: '',
      },
    },
  },
);

/**
 * Returns the classes of an entry's time label.
 */
export const calendarEventClockVariants = cva(
  `
    shrink-0
    whitespace-nowrap

    text-muted-foreground
    tabular-nums
  `,
  {
    variants: {
      variant: {
        month: `
          ms-auto

          text-[11px]

          @max-2xl/calendar:hidden
        `,
        bar: 'text-current opacity-80',
        timed: `
          truncate

          text-current

          opacity-85
        `,
        agenda: '',
      },
      compact: {
        true: 'min-w-0 shrink',
        false: '',
      },
    },
  },
);

/**
 * Classes of the agenda entry's two-line body.
 */
export const calendarEventBodyClasses = `
  grid
  gap-px

  min-w-0
`;

/**
 * Classes of the agenda entry's time and location line.
 */
export const calendarEventMetaClasses = `
  truncate

  text-xs
  text-muted-foreground
  tabular-nums
`;

/**
 * Returns the classes of the handle that changes an entry's end.
 */
export const calendarEventResizeVariants = cva('absolute z-1', {
  variants: {
    variant: {
      month: 'hidden',
      bar: `
        inset-y-0
        inset-e-0

        w-1.5

        cursor-ew-resize
      `,
      timed: `
        inset-x-0
        bottom-0

        h-1.5

        cursor-ns-resize
      `,
      agenda: 'hidden',
    },
  },
});
