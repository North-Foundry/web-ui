/**
 * Classes of a sidebar that never collapses.
 */
export const sidebarStaticClasses = `
  flex
  flex-col

  w-(--sidebar-width)

  bg-sidebar

  text-sidebar-foreground
`;

/**
 * Classes of the empty column that keeps the room of the sidebar, which is fixed, in the page. Its
 * width follows the sidebar's, with the margin of the `floating` and `inset` kinds.
 */
export const sidebarGapClasses = `
  relative

  w-(--sidebar-width)

  transition-[width]
  duration-200
  ease-linear

  group-data-[collapsible=offcanvas]:w-0
  group-data-[collapsible=icon]:w-(--sidebar-width-icon)
  group-data-[collapsible=icon]:group-data-[variant=floating]:w-[calc(var(--sidebar-width-icon)+1rem)]
  group-data-[collapsible=icon]:group-data-[variant=inset]:w-[calc(var(--sidebar-width-icon)+1rem)]
`;

/**
 * Classes of the fixed column that holds the panel. Collapsed, it narrows to the icon rail or slides
 * off its side of the screen.
 */
export const sidebarContainerClasses = `
  fixed
  inset-y-0
  z-10
  hidden
  md:flex

  w-(--sidebar-width)
  h-svh

  transition-[left,right,width]
  duration-200
  ease-linear

  data-[side=left]:left-0
  data-[side=right]:right-0
  data-[side=left]:group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)]
  data-[side=right]:group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)]
  group-data-[collapsible=icon]:w-(--sidebar-width-icon)

  group-data-[variant=sidebar]:border-sidebar-border
  group-data-[variant=sidebar]:data-[side=left]:border-r
  group-data-[variant=sidebar]:data-[side=right]:border-l

  group-data-[variant=floating]:p-2
  group-data-[variant=inset]:p-2
  group-data-[collapsible=icon]:group-data-[variant=floating]:w-[calc(var(--sidebar-width-icon)+1rem)]
  group-data-[collapsible=icon]:group-data-[variant=inset]:w-[calc(var(--sidebar-width-icon)+1rem)]
`;

/**
 * Classes of the panel itself; a `floating` one is framed.
 */
export const sidebarPanelClasses = `
  flex
  flex-col

  size-full

  bg-sidebar

  group-data-[variant=floating]:rounded-md
  group-data-[variant=floating]:shadow-sm
  group-data-[variant=floating]:ring-1
  group-data-[variant=floating]:ring-sidebar-border
`;

/**
 * Classes of the drawer that takes the sidebar's place on a small screen. It leaves a strip of the
 * page in view, to click on and close it.
 */
export const sidebarDrawerClasses = `
  fixed
  inset-y-0
  z-50
  flex
  flex-col

  w-[min(18rem,85vw)]
  h-full

  data-[side=left]:left-0
  data-[side=left]:border-r
  data-[side=right]:right-0
  data-[side=right]:border-l
  border-sidebar-border

  bg-sidebar

  text-sidebar-foreground

  shadow-float
  duration-200
  outline-none

  data-[state=open]:animate-in
  data-[state=open]:fade-in-0
  data-[state=closed]:animate-out
  data-[state=closed]:fade-out-0
  data-[side=left]:data-[state=open]:slide-in-from-left-10
  data-[side=left]:data-[state=closed]:slide-out-to-left-10
  data-[side=right]:data-[state=open]:slide-in-from-right-10
  data-[side=right]:data-[state=closed]:slide-out-to-right-10
`;
