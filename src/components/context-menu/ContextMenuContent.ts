/**
 * Classes of the menu's floating panel, and of its submenus': the dropdown menu's, sized and scaled
 * from the point where the pointer opened it.
 */
export const contextMenuContentClasses = `
  z-50
  overflow-x-hidden
  overflow-y-auto

  min-w-48
  max-h-(--reka-context-menu-content-available-height)
  p-1

  rounded-md
  border
  border-rule

  bg-popover

  text-popover-foreground

  shadow-float

  origin-(--reka-context-menu-content-transform-origin)
  data-[state=open]:animate-in
  data-[state=open]:fade-in-0
  data-[state=open]:zoom-in-95
  data-[state=closed]:animate-out
  data-[state=closed]:fade-out-0
  data-[state=closed]:zoom-out-95
  data-[side=bottom]:slide-in-from-top-2
  data-[side=left]:slide-in-from-right-2
  data-[side=right]:slide-in-from-left-2
  data-[side=top]:slide-in-from-bottom-2
`;
