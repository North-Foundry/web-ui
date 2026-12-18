/**
 * Classes of the item that opens a submenu. It stays highlighted while its submenu is open, and
 * ends with an arrow pointing to it.
 */
export const dropdownMenuSubTriggerClasses = `
  flex
  items-center
  gap-2

  px-2
  py-1.5

  rounded-sm

  text-control

  outline-hidden
  cursor-default
  select-none

  data-highlighted:bg-accent
  data-highlighted:text-accent-foreground
  data-[state=open]:bg-accent
  data-[state=open]:text-accent-foreground
  data-disabled:pointer-events-none
  data-disabled:opacity-50
  data-inset:pl-8

  [&_svg]:pointer-events-none
  [&_svg]:shrink-0
  [&_svg:not([class*='size-'])]:size-4
  [&_svg:not([class*='text-'])]:text-muted-foreground
  data-highlighted:[&_svg:not([class*='text-'])]:text-current
`;
