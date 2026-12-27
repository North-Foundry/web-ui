/**
 * Classes of the toolbar: navigation on the start side, actions and the view menu on the end side.
 */
export const calendarToolbarClasses = `
  flex
  flex-wrap
  items-center
  justify-between
  gap-x-3
  gap-y-2

  min-h-14
  px-3
  py-2.5

  border-b
  border-rule

  @max-2xl/calendar:ps-1.5
  @max-2xl/calendar:pe-2
`

/**
 * Classes of the toolbar's start side: Today, the arrows and the period title.
 */
export const calendarToolbarStartClasses = `
  flex
  items-center
  gap-2

  min-w-0

  @max-2xl/calendar:basis-full
`

/**
 * Classes of the toolbar's end side: the host's actions and the view menu.
 */
export const calendarToolbarEndClasses = `
  flex
  items-center
  gap-2

  ms-auto

  @max-2xl/calendar:basis-full
  @max-2xl/calendar:justify-end
`

/**
 * Classes of the period title.
 */
export const calendarPeriodClasses = `
  truncate

  min-w-0
  ms-1

  text-heading
  font-semibold
  tracking-tight
  capitalize

  @max-2xl/calendar:text-control
`

/**
 * Classes of the button that opens the view menu.
 */
export const calendarViewTriggerClasses = `
  justify-between

  min-w-28

  @max-2xl/calendar:min-w-0
`

/**
 * Classes of a view's shortcut key in the view menu.
 */
export const calendarShortcutClasses = `
  ms-auto
  ps-4

  font-mono
  text-micro
  text-muted-foreground
`
