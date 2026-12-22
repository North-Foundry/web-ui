/**
 * Classes of a menu's title in the bar. It stays highlighted while its menu is open.
 */
export const menubarTriggerClasses = `
  flex
  items-center

  px-2
  py-1

  rounded-sm

  text-control
  font-medium

  outline-hidden
  cursor-default
  select-none

  data-highlighted:bg-accent
  data-highlighted:text-accent-foreground
  data-[state=open]:bg-accent
  data-[state=open]:text-accent-foreground
  data-disabled:pointer-events-none
  data-disabled:opacity-50
`;
