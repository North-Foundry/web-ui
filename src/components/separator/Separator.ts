/**
 * Classes of the separator: a hairline as wide as its container or, vertical, as tall as the row it
 * stands in.
 */
export const separatorClasses = `
  shrink-0

  data-[orientation=horizontal]:h-px
  data-[orientation=horizontal]:w-full
  data-[orientation=vertical]:w-px
  data-[orientation=vertical]:self-stretch

  bg-border
`;
