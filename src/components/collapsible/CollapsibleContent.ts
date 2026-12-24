/**
 * Classes of the sliding part, which grows to the height of its content and back. It clips only
 * while it moves, so the focus ring of a field at its edge stays whole. With reduced motion it
 * opens and closes at once.
 */
export const collapsibleContentClasses = `
  motion-safe:data-[state=closed]:animate-collapsible-close
  motion-safe:data-[state=open]:animate-collapsible-open
`;
