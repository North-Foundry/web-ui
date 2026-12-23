/**
 * Classes of the dialog's body, which scrolls when the dialog runs out of height. Its padding,
 * pulled back by as much, keeps the focus ring of a field at its edge from being cut off.
 */
export const dialogBodyClasses = `
  content-start
  grow

  min-h-0
  -m-1
  p-1
  overflow-y-auto
  overscroll-contain
  scroll-py-6

  outline-none

  focus-visible:ring-3
  focus-visible:ring-ring/50
  focus-visible:ring-inset
`;
