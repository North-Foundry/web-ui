/**
 * Classes that place the button beside a group's name. An invisible edge enlarges it for touch.
 */
export const sidebarGroupActionClasses = `
  absolute
  top-3.5
  right-3

  size-5

  after:absolute
  after:-inset-2
  md:after:hidden

  group-data-[collapsible=icon]:hidden
`;
