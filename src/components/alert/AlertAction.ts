/**
 * Classes of the alert's action, in the last column and centred on the text. The negative margin
 * lets a small button overhang a single line evenly instead of making the alert taller, and the
 * colour is set again so that a destructive alert does not tint its buttons.
 */
export const alertActionClasses = `
  flex
  items-center
  gap-2
  col-end-[-1]
  row-span-2
  row-start-1
  self-center

  -my-1.5

  text-card-foreground
`;
