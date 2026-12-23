/**
 * Classes of the button in a sortable heading. It reaches past the text on both sides, so the
 * text stays level with the cells below.
 */
export const dataTableSortClasses = `
  group
  inline-flex
  items-center
  gap-1.5

  min-h-control-xs
  px-2
  -mx-2

  rounded-sm

  transition-colors
  outline-none
  cursor-pointer
  select-none

  hover:bg-foreground/5
  focus-visible:ring-2
  focus-visible:ring-ring

  [&_svg]:size-4
  [&_svg]:shrink-0
`;

/**
 * Classes of the icon of a column that sorts.
 */
export const dataTableSortActiveClasses = 'text-signal';

/**
 * Classes of the icon of a column that can sort but does not: quiet until pointed at.
 */
export const dataTableSortIdleClasses = `
  text-muted-foreground
  opacity-60

  group-hover:opacity-100
  group-focus-visible:opacity-100
`;

/**
 * Classes of a column's place in the sort, shown while several columns sort.
 */
export const dataTableSortPositionClasses = `
  text-micro
  text-muted-foreground
  tabular-nums
`;

/**
 * Classes of the bar under the table: what it shows at the start, where to go at the end. Its text
 * lines up with that of the cells above.
 */
export const dataTablePaginationClasses = `
  flex
  flex-wrap
  items-center
  gap-x-8
  gap-y-2

  ps-3
  pt-3

  text-control
  text-muted-foreground
  tabular-nums
`;

/**
 * Classes of the range of rows when it also opens the page sizes. It stays text, with an arrow that
 * tells it can be pressed, and hangs out of the bar so its words line up with the cells.
 */
export const dataTableRangeClasses = `
  gap-1.5

  -ms-2.5

  font-normal
  tabular-nums

  data-[state=open]:text-foreground
`;

/**
 * Classes of the list of page sizes: as wide as its title needs, and never less than the range.
 */
export const dataTablePageSizeListClasses = `
  w-auto
  min-w-(--reka-select-trigger-width)

  tabular-nums
`;

/**
 * Classes of the line above a compact table that holds its sort menu.
 */
export const dataTableToolbarClasses = `
  flex
  justify-end

  pb-2
`;

/**
 * Classes of the column the table is sorted by, in the button of the sort menu.
 */
export const dataTableSortedByClasses = `
  truncate

  max-w-40

  font-normal
  text-muted-foreground
`;

/**
 * Classes of what a sort menu's item says about its column, at the end of the line.
 */
export const dataTableSortItemStateClasses = `
  flex
  items-center
  gap-1

  ms-auto
  ps-4
`;

/**
 * Classes of the cell with the button that opens a row. The button fills it, so it is easy to hit
 * with a thumb, but for the room its focus ring needs beside the edge the table is cut at.
 */
export const dataTableToggleCellClasses = `
  w-11
  p-0
  ps-1
`;

/**
 * Classes of the button that opens a row.
 */
export const dataTableToggleClasses = `
  size-10

  text-muted-foreground
`;

/**
 * Classes of the sign in that button, a plus or a minus. It is a box of its own, so a theme can draw
 * its own small button there and leave the larger one around it to the thumb.
 */
export const dataTableToggleIconClasses = `
  grid
  place-items-center

  size-5
`;

/**
 * Classes of a row of data: while its details follow it, even as they slide shut, the line under it
 * is theirs.
 */
export const dataTableRowClasses = 'has-[+[data-slot=data-table-details]]:*:border-b-0!';

/**
 * Classes of the row of details, which does not light up as if it were another row of data.
 */
export const dataTableDetailsRowClasses = 'in-data-[slot=table-body]:hover:bg-transparent';

/**
 * Classes of the details: a column a line, its name at the start, level with the first cell of the
 * row, and its value at the end.
 */
export const dataTableDetailsClasses = `
  ps-14
  pe-3
  pb-3
`;

/**
 * Classes of a line of the details.
 */
export const dataTableDetailClasses = `
  flex
  items-baseline
  justify-between
  gap-6

  py-1.5

  *:[dd]:min-w-0
  *:[dd]:text-end
  *:[dd]:wrap-anywhere
  *:[dt]:shrink-0
  *:[dt]:text-muted-foreground
`;
