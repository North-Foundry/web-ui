/**
 * Classes of a menu's floating panel, and of its submenus'. It vanishes at once when it closes, so
 * moving along the bar never shows two menus together.
 */
export const menubarContentClasses = `
  z-50
  overflow-x-hidden
  overflow-y-auto

  min-w-48
  max-h-(--reka-menubar-content-available-height)
  p-1

  rounded-md
  border
  border-rule

  bg-popover

  text-popover-foreground

  shadow-float

  origin-(--reka-menubar-content-transform-origin)
  data-[state=open]:animate-in
  data-[state=open]:fade-in-0
  data-[state=open]:zoom-in-95
  data-[side=bottom]:slide-in-from-top-2
  data-[side=left]:slide-in-from-right-2
  data-[side=right]:slide-in-from-left-2
  data-[side=top]:slide-in-from-bottom-2
`;
