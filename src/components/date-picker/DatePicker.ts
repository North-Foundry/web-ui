/**
 * Classes of the date picker's field, added to the select trigger's: it starts at a width that
 * fits a medium date and lines its value up after the calendar icon.
 */
export const datePickerTriggerClasses = `
  justify-start

  min-w-48

  text-left
  font-normal
`

/**
 * Classes of the month calendar's parts, after shadcn-vue's calendar: a header with the month
 * between ghost arrow buttons, a grid of round-cornered days set slightly apart, where today is
 * tinted and the chosen day takes the primary colour, and a footer that jumps back to today.
 * The heading is a button that zooms out to the year's months and the decade's years, which lie
 * over the days in a grid of the same size and zoom in as they appear.
 */
export const datePickerCalendarClasses = {
  root: `
    p-3
  `,
  header: `
    relative
    flex
    items-center
    justify-between
    gap-2

    w-full
  `,
  heading: `
    px-2
    py-1

    rounded

    text-control
    font-medium

    outline-none
    hover:bg-accent
    hover:text-accent-foreground
    focus-visible:ring-3
    focus-visible:ring-ring/50
    disabled:pointer-events-none
  `,
  body: `
    relative

    mt-3
  `,
  grid: `
    w-full

    border-collapse
  `,
  periods: `
    absolute
    inset-0
    grid
    grid-cols-4
    grid-rows-3
    gap-1

    animate-in
    fade-in-0
    zoom-in-90
    duration-200
  `,
  period: `
    inline-flex
    items-center
    justify-center

    rounded

    text-control
    text-foreground

    outline-none
    hover:bg-accent
    hover:text-accent-foreground
    focus-visible:ring-3
    focus-visible:ring-ring/50

    data-today:not-data-selected:bg-accent
    data-today:not-data-selected:text-accent-foreground
    data-outside-view:text-muted-foreground
    data-selected:bg-primary
    data-selected:text-primary-foreground
    data-selected:hover:bg-primary
    disabled:pointer-events-none
    disabled:opacity-50
  `,
  headCell: `
    w-8
    pb-1

    text-micro
    font-normal
    text-muted-foreground
  `,
  cell: `
    relative

    p-0.5

    text-center
    text-control
  `,
  cellTrigger: `
    inline-flex
    items-center
    justify-center

    size-8

    rounded

    font-normal
    text-foreground

    outline-none
    hover:bg-accent
    hover:text-accent-foreground
    focus-visible:ring-3
    focus-visible:ring-ring/50

    data-today:not-data-selected:bg-accent
    data-today:not-data-selected:text-accent-foreground
    data-outside-view:text-muted-foreground
    data-selected:bg-primary
    data-selected:text-primary-foreground
    data-selected:hover:bg-primary
    data-disabled:pointer-events-none
    data-disabled:opacity-50
    data-unavailable:text-muted-foreground
    data-unavailable:line-through
  `,
  footer: `
    flex
    justify-center

    mt-2
    pt-2

    border-t
    border-rule
  `,
  today: `
    px-2
    py-1

    rounded-sm

    text-micro
    text-muted-foreground

    outline-none
    hover:text-foreground
    focus-visible:ring-3
    focus-visible:ring-ring/50
  `
}
