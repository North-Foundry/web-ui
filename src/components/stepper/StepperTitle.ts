/**
 * Classes of a step's title, quiet until the step is reached. In a column it is level with the mark.
 */
export const stepperTitleClasses = `
  block

  max-w-full

  text-control
  font-medium
  text-foreground
  wrap-break-word

  group-data-[state=inactive]/stepper-item:text-muted-foreground
  group-data-[orientation=vertical]/stepper-item:pt-1.5
`
