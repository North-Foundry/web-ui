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
