/**
 * Classes of the field description: muted helper text that tucks closer to the legend or label
 * above it, with underlined links in the link colour.
 */
export const fieldDescriptionClasses = `
  text-control
  font-normal
  leading-normal
  text-muted-foreground

  group-has-data-[orientation=horizontal]/field:text-balance
  last:mt-0
  nth-last-2:-mt-1
  [[data-variant=legend]+&]:-mt-1.5

  [&>a]:text-link
  [&>a]:underline
  [&>a]:decoration-link-decoration
  [&>a]:underline-offset-4
  [&>a:hover]:decoration-current
`;
