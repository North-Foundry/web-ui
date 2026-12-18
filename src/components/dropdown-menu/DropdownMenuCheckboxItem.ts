/**
 * Classes of an option in the menu that turns on and off, with a check in the gutter while it is
 * on.
 */
export const dropdownMenuCheckboxItemClasses = `
  relative
  flex
  items-center
  gap-2

  py-1.5
  pr-2
  pl-8

  rounded-sm

  text-control

  outline-hidden
  cursor-default
  select-none

  data-highlighted:bg-accent
  data-highlighted:text-accent-foreground
  data-disabled:pointer-events-none
  data-disabled:opacity-50

  [&_svg]:pointer-events-none
  [&_svg]:shrink-0
  [&_svg:not([class*='size-'])]:size-4
`;

/**
 * Classes of the gutter cell that holds the check of an option that is on.
 */
export const dropdownMenuCheckboxIndicatorClasses = `
  absolute
  left-2
  flex
  size-3.5
  items-center
  justify-center

  pointer-events-none
`;
