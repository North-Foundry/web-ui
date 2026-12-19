/**
 * Classes of the viewport: the scrolling region, with a thin stable scrollbar whose thumb hides
 * while the scroller moves on its own.
 */
export const messageScrollerViewportClasses = `
  size-full
  min-h-0
  min-w-0

  overflow-y-auto
  overscroll-contain
  contain-content
  outline-none
  [scrollbar-gutter:stable]
  [scrollbar-width:thin]

  data-autoscrolling:[scrollbar-color:transparent_transparent]
`;
