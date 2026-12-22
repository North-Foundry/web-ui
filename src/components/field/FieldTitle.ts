/**
 * Classes of the field title, which looks like a label but names no control.
 */
export const fieldTitleClasses = `
  flex
  items-center
  gap-2

  w-fit

  text-control
  font-medium
  leading-snug

  group-data-[disabled=true]/field:opacity-50
  group-data-[invalid=true]/field:text-destructive
`;
