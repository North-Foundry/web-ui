/**
 * Classes of a step's mark: an outlined number, filled for the current step and drawn in the accent
 * with a tick for one that is done.
 */
export const stepperIndicatorClasses = `
  inline-flex
  items-center
  justify-center
  shrink-0

  size-8

  rounded-full
  border
  border-input

  text-control
  font-medium
  text-muted-foreground
  tabular-nums

  transition-colors

  group-data-[state=active]/stepper-item:border-primary
  group-data-[state=active]/stepper-item:bg-primary
  group-data-[state=active]/stepper-item:text-primary-foreground
  group-data-[state=completed]/stepper-item:border-primary
  group-data-[state=completed]/stepper-item:text-primary

  [&_svg]:pointer-events-none
  [&_svg:not([class*='size-'])]:size-4
`
