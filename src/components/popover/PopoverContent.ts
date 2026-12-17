/**
 * Classes of the floating panel. Like menus and select lists it is a raised layer: the popover
 * surface, a hairline rule and the theme's float shadow, growing out of its trigger.
 */
export const popoverContentClasses = `
  z-50

  w-72
  p-4

  rounded-md
  border
  border-rule

  bg-popover

  text-popover-foreground

  shadow-float
  outline-hidden

  origin-(--reka-popover-content-transform-origin)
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
