/**
 * Classes that place the button at the end of a row, whose text colour it takes. An invisible edge
 * enlarges it for touch.
 */
export const sidebarMenuActionClasses = `
  absolute
  right-1

  size-5

  after:absolute
  after:-inset-2
  md:after:hidden

  group-data-[collapsible=icon]:hidden
  peer-hover/menu-button:text-sidebar-accent-foreground
  peer-data-active/menu-button:text-sidebar-active-foreground
`;

/**
 * Hides the button until its row is under the pointer, has focus or has its menu open. Touch screens
 * have no pointer to reveal it, so it always shows below `md`.
 */
export const sidebarMenuActionHoverClasses = `
  md:opacity-0

  aria-expanded:opacity-100
  group-focus-within/menu-item:opacity-100
  group-hover/menu-item:opacity-100
`;
