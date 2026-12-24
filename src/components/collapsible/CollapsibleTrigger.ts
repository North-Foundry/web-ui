/**
 * Classes of the line that opens the content: its text after a chevron, which points down while
 * the content is open.
 */
export const collapsibleTriggerClasses = `
  inline-flex
  items-center
  gap-1.5

  max-w-full

  rounded-sm

  text-left
  text-control
  font-medium

  outline-none

  hover:underline
  focus-visible:ring-3
  focus-visible:ring-ring/50
  disabled:pointer-events-none
  disabled:opacity-50

  data-[state=open]:[&>[data-slot=collapsible-icon]]:rotate-90
`;

/** Classes of the chevron. */
export const collapsibleIconClasses = `
  shrink-0

  size-4

  text-muted-foreground

  motion-safe:transition-transform
  motion-safe:duration-200

  pointer-events-none
`;
