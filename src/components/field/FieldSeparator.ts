/**
 * Classes of the field separator: a rule between fields, overlapping the group's gap so it does not
 * double the spacing.
 */
export const fieldSeparatorClasses = `
  relative

  h-5
  -my-2

  text-control
`;

/**
 * Classes of the separator's rule, drawn across its middle.
 */
export const fieldSeparatorLineClasses = `
  absolute
  inset-x-0
  top-1/2

  h-px

  bg-border
`;

/**
 * Classes of the separator's optional caption, which sits on the rule and masks it with the
 * page's ground.
 */
export const fieldSeparatorContentClasses = `
  relative
  block

  w-fit
  mx-auto
  px-2

  bg-background

  text-muted-foreground
`;
