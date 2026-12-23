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
 * Classes that keep a heading and its filter side by side. Those of a numeric column run backwards,
 * so its name stays over the figures.
 */
export const dataTableHeadClasses = `
  flex
  items-center
  gap-1
`;

/**
 * Classes of the filter in a heading. It keeps its place but stays out of sight until the headings
 * are pointed at, it has the focus, or it filters; without a pointer that hovers it always shows.
 */
export const dataTableFilterIconClasses = `
  size-control-xs

  rounded-sm

  opacity-0
  transition-opacity

  group-hover/headings:opacity-100
  focus-visible:opacity-100
  aria-expanded:opacity-100
  data-filtered:opacity-100
  pointer-coarse:opacity-100
`;

/**
 * Classes of the line with the filters and the search. Its parts carry the space under it, so it
 * takes none while it is empty.
 */
export const dataTableFilterBarClasses = `
  flex
  flex-wrap
  items-center
  gap-x-4

  *:mb-2
`;

/**
 * Classes of the sign that a filter opens.
 */
export const dataTableFilterChevronClasses = `
  shrink-0

  size-4

  opacity-60
`;

/**
 * Classes of the icon that opens the filters of a compact table while there are some: filled, so it
 * does not rely on colour.
 */
export const dataTableFilterActiveClasses = `
  text-signal

  fill-current
`;

/**
 * Classes of the panel of a filter. Its content scrolls and its foot does not; it takes the room
 * there is on the screen, up to a height that is still easy to look over.
 */
export const dataTableFilterPanelClasses = `
  flex
  flex-col

  w-72
  max-h-[min(36rem,max(18rem,var(--reka-popover-content-available-height)))]
  p-0

  overflow-hidden
`;

/**
 * Classes of what scrolls in the panel. It reaches both edges, so the scroll bar runs beside the
 * controls and never over them.
 */
export const dataTableFilterListClasses = `
  flex-1

  min-h-0

  overflow-y-auto
  overscroll-contain
`;

/**
 * Classes of the list of filters, in the panel that holds them all.
 */
export const dataTableFilterRowsClasses = `
  flex
  flex-col

  p-1
`;

/**
 * Classes of a filter's line in the list, which opens its control under it.
 */
export const dataTableFilterRowClasses = `
  flex
  items-center
  gap-2

  w-full
  min-h-control
  px-2

  rounded-sm

  text-start
  text-control

  outline-none

  hover:bg-accent
  hover:text-accent-foreground
  focus-visible:ring-2
  focus-visible:ring-ring
  focus-visible:ring-inset
`;

/**
 * Classes of the control of the open filter. The space around it is wider than a focus ring, so
 * nothing cuts it.
 */
export const dataTableFilterOpenClasses = `
  px-2
  pt-1
  pb-3
`;

/**
 * Classes of the foot of the panel.
 */
export const dataTableFilterFootClasses = `
  flex
  shrink-0

  p-1

  border-t
  border-rule
`;

/**
 * Classes of a filter's two ends: a line each, with the names in a column of their own.
 */
export const dataTableFilterRangeClasses = `
  grid
  grid-cols-[auto_1fr]
  items-center
  gap-x-3
  gap-y-2
`;

/**
 * Classes of an option: the whole line can be pressed.
 */
export const dataTableFilterOptionClasses = `
  flex
  items-center
  gap-2

  min-h-control-sm

  text-control

  cursor-pointer
  select-none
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
 * Classes of the line above the table, for the sort menu of a compact one and the actions on the
 * selected rows. It keeps its height while empty, so the table does not jump when they come.
 */
export const dataTableToolbarClasses = `
  flex
  flex-wrap
  items-center
  gap-x-4
  gap-y-2

  box-content
  min-h-control-sm
  py-1
  mb-1

  text-control
`;

/**
 * Classes of that line while rows are selected: one strip in the colour of those rows.
 */
export const dataTableBulkBarClasses = `
  gap-x-3
  gap-y-0

  px-1

  rounded-md

  bg-signal-soft
`;

/**
 * Classes of the part of that line that tells how many rows are selected.
 */
export const dataTableSelectedClasses = `
  flex
  items-center
  gap-1

  font-medium
  whitespace-nowrap
  tabular-nums
`;

/**
 * Classes of the buttons that act on the selected rows, at the end of the bar.
 */
export const dataTableBulkActionsClasses = `
  flex
  flex-wrap
  items-center
  gap-1

  ms-auto
`;

/**
 * Classes of the bar's own buttons. While an action is at work one says it is disabled without being so, which would
 * drop the focus of whoever pressed it.
 */
export const dataTableBulkActionClasses = `
  aria-disabled:cursor-default
  aria-disabled:opacity-60
`;

/**
 * Classes of what an action failed with, on a line of its own. Only its icon is red, which would be
 * hard to read as text on the colour of the bar.
 */
export const dataTableBulkErrorClasses = `
  flex
  items-start
  gap-2
  basis-full

  ps-2
  py-1

  [&_svg]:shrink-0
  [&_svg]:size-4
  [&_svg]:mt-0.5
  [&_svg]:text-destructive
`;

/**
 * Classes of the cell with the checkbox of a row. All of it can be pressed, so it is easy to hit
 * with a thumb, and Shift with a click does not select its text.
 */
export const dataTableSelectCellClasses = `
  w-9
  min-w-9
  p-0
  ps-3

  select-none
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
 * Classes that keep the details level with the first cell when a checkbox comes before it.
 */
export const dataTableSelectableDetailsClasses = 'ps-22';

/**
 * Classes of the cell with the button that opens a row when a checkbox comes before it, which leaves
 * the focus ring its room.
 */
export const dataTableToggleAfterSelectClasses = 'w-10 ps-0';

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
