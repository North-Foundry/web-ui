/**
 * Classes of a section's heading: a row as wide as the accordion, with its text at the start and a
 * chevron at the end that turns over while the section is open.
 */
export const accordionTriggerClasses = `
  flex
  flex-1
  items-start
  justify-between
  gap-4

  min-w-0
  py-4

  rounded-md

  text-left
  text-sm
  font-medium

  transition-all
  outline-none

  hover:underline
  focus-visible:ring-3
  focus-visible:ring-ring/50
  disabled:pointer-events-none
  disabled:opacity-50

  data-[state=open]:[&>svg]:rotate-180
`;

/** Classes of the chevron, level with the heading's first line. */
export const accordionIconClasses = `
  shrink-0

  size-4

  text-muted-foreground

  transition-transform
  duration-200

  pointer-events-none
  translate-y-0.5
`;
