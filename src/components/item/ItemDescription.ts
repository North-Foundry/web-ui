/**
 * Classes of the item's description, which takes the item's colour while the pointer is on a link
 * or button item.
 */
export const itemDescriptionClasses = `
  text-muted-foreground
  wrap-anywhere

  group-data-[size=sm]/item:text-caption
  group-data-[size=xs]/item:truncate
  group-data-[size=xs]/item:text-caption
  in-[:is(a,button)[data-slot=item]:hover]:text-accent-foreground

  [&_a]:underline
  [&_a]:underline-offset-3
`;
