/**
 * Centres what is placed over a row on its button, whatever the height of the theme's controls. A
 * nested list makes the row taller than its button, so the row's own middle would be wrong.
 */
export const sidebarRowOffsetClasses = `
  peer-data-[size=default]/menu-button:top-[calc((var(--control-size)-1.25rem)/2)]
  peer-data-[size=lg]/menu-button:top-3.5
  peer-data-[size=sm]/menu-button:top-[calc((var(--control-size-sm)-1.25rem)/2)]
`;

/**
 * Classes of a row's count.
 */
export const sidebarMenuBadgeClasses = `
  absolute
  right-1
  flex
  items-center
  justify-center

  h-5
  min-w-5
  px-1

  rounded-md

  text-xs
  font-medium
  text-sidebar-foreground
  tabular-nums

  pointer-events-none
  select-none

  group-data-[collapsible=icon]:hidden
  peer-hover/menu-button:text-sidebar-accent-foreground
  peer-data-active/menu-button:text-sidebar-active-foreground
`;
