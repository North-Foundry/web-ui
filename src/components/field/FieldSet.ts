/**
 * Classes of the field set: a column of fields under one legend. Checkbox and radio groups sit
 * closer together than full fields do.
 */
export const fieldSetClasses = `
  flex
  flex-col
  gap-6

  has-[>[data-slot=checkbox-group]]:gap-3
  has-[>[data-slot=radio-group]]:gap-3
`;
