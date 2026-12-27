/**
 * Classes of a key: a small cap with a thicker lower edge, as wide as its label and never narrower
 * than it is tall. In a tooltip, which is the inverse of the page, it takes the inverse colours.
 *
 * It departs from the registry source in having an edge, which gives the cap its depth. The other
 * themes redraw it as a key of their own machine.
 */
export const kbdClasses = `
  inline-flex
  items-center
  justify-center
  gap-1
  whitespace-nowrap

  h-5
  w-fit
  min-w-5
  px-1

  rounded-sm
  border
  border-b-2

  bg-muted

  font-(family-name:--font-family-sans)
  text-micro
  leading-none
  font-medium
  tracking-normal
  text-muted-foreground

  pointer-events-none
  select-none

  [&_svg:not([class*='size-'])]:size-3

  in-data-[slot=tooltip-content]:border-background/25
  in-data-[slot=tooltip-content]:bg-background/15
  in-data-[slot=tooltip-content]:text-background
`
