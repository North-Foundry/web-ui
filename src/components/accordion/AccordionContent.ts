/**
 * Classes of a section's sliding part, which grows to the height of its content and back. With
 * reduced motion it opens and closes at once.
 */
export const accordionContentClasses = `
  overflow-hidden

  text-control

  motion-safe:data-[state=closed]:animate-accordion-up
  motion-safe:data-[state=open]:animate-accordion-down
`
