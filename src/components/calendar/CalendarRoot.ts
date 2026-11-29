/**
 * Classes of the calendar frame. It is the `calendar` container that the parts query with
 * `@max-2xl/calendar:` and similar variants, and it sets the drag cursors.
 */
export const calendarRootClasses = `
  @container/calendar
  flex
  flex-1
  flex-col
  overflow-hidden

  min-w-0

  rounded-lg
  border
  border-rule

  bg-card

  focus:outline-none
  data-interaction:select-none
  data-[interaction=move]:**:cursor-grabbing
  data-[interaction=resize]:**:cursor-ns-resize
  data-[interaction=select]:**:cursor-cell
`;

/**
 * Classes of the `notice` line under the toolbar.
 */
export const calendarNoticeClasses = `
  flex
  flex-wrap
  items-center
  gap-x-1.5
  gap-y-0.5

  px-4
  py-1.75

  border-b
  border-rule

  bg-muted

  text-[13px]
  text-muted-foreground

  @max-2xl/calendar:px-3
`;
