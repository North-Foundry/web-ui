/**
 * Classes of a group's name, which slides under the rows above it when the sidebar collapses.
 */
export const sidebarGroupLabelClasses = `
  flex
  items-center
  shrink-0

  h-8
  px-2

  rounded-md

  text-xs
  font-medium
  text-sidebar-foreground/70

  transition-[margin,opacity]
  duration-200
  ease-linear
  outline-none

  focus-visible:ring-2
  focus-visible:ring-sidebar-ring
  group-data-[collapsible=icon]:pointer-events-none
  group-data-[collapsible=icon]:-mt-8
  group-data-[collapsible=icon]:opacity-0
  group-data-[collapsible=icon]:select-none

  [&>svg]:size-4
  [&>svg]:shrink-0
`;
