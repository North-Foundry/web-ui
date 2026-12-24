/**
 * Classes of the scrolling middle; the icon rail does not scroll, so its tooltips are not cut off.
 */
export const sidebarContentClasses = `
  flex
  flex-1
  flex-col
  overflow-auto

  min-h-0

  scrollbar-none

  group-data-[collapsible=icon]:overflow-hidden
`;
