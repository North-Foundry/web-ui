/**
 * Classes of text in a button group: a quiet plate as tall as the controls it joins.
 */
export const buttonGroupTextClasses = `
  flex
  items-center
  gap-2
  whitespace-nowrap

  px-4

  rounded-md
  border

  bg-muted

  text-control
  font-medium

  shadow-xs

  [&_svg]:pointer-events-none
  [&_svg:not([class*='size-'])]:size-4
`;
