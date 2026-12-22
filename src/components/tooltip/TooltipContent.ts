/**
 * Classes of the shadcn-vue tooltip: a small dark label in the foreground colour, which fades and
 * grows in from its trigger, with a rotated square for an arrow. The Windows XP and Vista themes
 * redraw it as Windows' own tooltip and hide the arrow.
 */
export const tooltipContentClasses = `
  z-50

  w-fit
  max-w-xs
  px-3
  py-1.5

  rounded-md

  bg-foreground

  text-xs
  text-balance
  text-background

  origin-(--reka-tooltip-content-transform-origin)
  animate-in
  fade-in-0
  zoom-in-95
  data-[state=closed]:animate-out
  data-[state=closed]:fade-out-0
  data-[state=closed]:zoom-out-95
  data-[side=bottom]:slide-in-from-top-2
  data-[side=left]:slide-in-from-right-2
  data-[side=right]:slide-in-from-left-2
  data-[side=top]:slide-in-from-bottom-2
`;

/**
 * The arrow: a small square of the label's colour, turned 45 degrees and half hidden under it.
 */
export const tooltipArrowClasses = `
  z-50

  size-2.5

  rounded-xs

  bg-foreground
  fill-foreground

  translate-y-[calc(-50%-2px)]
  rotate-45
`;
