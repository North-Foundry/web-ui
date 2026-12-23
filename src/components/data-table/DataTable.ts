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
