/**
 * Classes of a placeholder row, as tall as a real one. On the icon rail it is the same square, with
 * the icon's bar in the middle and the label's cut off.
 */
export const sidebarMenuSkeletonClasses = `
  flex
  items-center
  gap-2

  h-control
  px-2

  group-data-[collapsible=icon]:w-control
  group-data-[collapsible=icon]:overflow-hidden
  group-data-[collapsible=icon]:px-[calc((var(--control-size)-1rem)/2)]
`;

/**
 * Classes shared by the bars of a placeholder row. They are a wash of the sidebar's text, which
 * shows on any theme's panel; its accent may be a strong selection colour.
 */
export const sidebarMenuSkeletonBarClasses = 'h-4 rounded-sm bg-sidebar-foreground/10 animate-pulse';
