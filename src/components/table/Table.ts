/**
 * Classes of the frame around the table: a table wider than its place scrolls inside it, and shows
 * the focus ring when the keyboard reaches it to scroll.
 */
export const tableContainerClasses = `
  relative

  w-full
  overflow-x-auto

  rounded-md

  outline-none

  focus-visible:ring-3
  focus-visible:ring-ring/50
`;

/**
 * Classes of the table. Borders are separate, since collapsed ones do not follow a sticky cell, so
 * lines are drawn on the cells and never on a row or a section.
 */
export const tableClasses = `
  w-full

  border-separate
  border-spacing-0

  text-control
  text-foreground
`;
