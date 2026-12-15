/**
 * Classes of plain text in an addon, such as a unit or a counter.
 */
export const inputGroupTextClasses = `
  flex
  items-center
  gap-2

  text-control
  text-muted-foreground

  [&_svg]:pointer-events-none
  [&_svg:not([class*='size-'])]:size-4
`;
