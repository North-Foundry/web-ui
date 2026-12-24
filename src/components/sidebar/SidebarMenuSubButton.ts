/**
 * Classes of a nested row's link or button.
 */
export const sidebarMenuSubButtonClasses = `
  flex
  items-center
  gap-2
  overflow-hidden
  -translate-x-px

  w-full
  h-control-sm
  min-w-0
  px-2

  rounded-md

  text-control
  text-sidebar-foreground

  outline-none

  hover:bg-sidebar-accent
  hover:text-sidebar-accent-foreground
  active:bg-sidebar-accent
  active:text-sidebar-accent-foreground
  focus-visible:ring-2
  focus-visible:ring-sidebar-ring
  disabled:pointer-events-none
  disabled:opacity-50
  aria-disabled:pointer-events-none
  aria-disabled:opacity-50
  data-active:bg-sidebar-active
  data-active:text-sidebar-active-foreground
  data-[size=sm]:text-xs

  [&>span:last-child]:truncate
  [&>svg]:size-4
  [&>svg]:shrink-0
`;
