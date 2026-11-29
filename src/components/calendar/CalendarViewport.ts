/**
 * Classes of the area under the toolbar that shows the active view.
 */
export const calendarViewportClasses = `
  relative
  flex
  flex-1
  flex-col

  min-h-85
`;

/**
 * Classes of the active view's wrapper, dimmed while the overlay covers it.
 */
export const calendarViewportViewsClasses = `
  flex
  flex-1
  flex-col

  inert:opacity-50
`;

/**
 * Classes of the layer that covers the views, such as a loading state.
 */
export const calendarViewportOverlayClasses = `
  absolute
  inset-0
  grid
  place-items-center

  p-4
`;
