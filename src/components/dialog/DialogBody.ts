/**
 * Classes of the dialog's body, which scrolls when the dialog runs out of height. Its padding,
 * pulled back by as much, keeps the focus ring of a field at its edge from being cut off. Right after
 * underlined tabs it starts at their line, and the space between them scrolls away with the content.
 * Right before the footer it likewise ends at the footer's edge.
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

  [[data-slot=tabs-list][data-variant=border]+&]:-mt-4
  [[data-slot=tabs-list][data-variant=border]+&]:pt-4
  has-[+[data-slot=dialog-footer]]:-mb-4
  has-[+[data-slot=dialog-footer]]:pb-4
`;
