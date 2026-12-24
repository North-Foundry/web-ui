/**
 * Classes of the strip along the sidebar's edge: wide enough to catch the pointer, with a thin line
 * that shows under it.
 */
export const sidebarRailClasses = `
  absolute
  inset-y-0
  z-20
  hidden
  -translate-x-1/2
  sm:flex

  w-4

  transition-all
  ease-linear
  after:absolute
  after:inset-y-0
  after:left-1/2
  after:w-0.5

  hover:after:bg-sidebar-border

  group-data-[side=left]:-right-4
  group-data-[side=left]:cursor-w-resize
  group-data-[side=right]:left-0
  group-data-[side=right]:cursor-e-resize
  group-data-[side=left]:group-data-[state=collapsed]:cursor-e-resize
  group-data-[side=right]:group-data-[state=collapsed]:cursor-w-resize

  group-data-[collapsible=offcanvas]:translate-x-0
  group-data-[collapsible=offcanvas]:after:left-full
  group-data-[collapsible=offcanvas]:hover:bg-sidebar
  group-data-[side=left]:group-data-[collapsible=offcanvas]:-right-2
  group-data-[side=right]:group-data-[collapsible=offcanvas]:-left-2
`;
