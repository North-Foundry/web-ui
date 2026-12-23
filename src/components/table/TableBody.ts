/**
 * Classes of the body: a line between one row and the next, unless stripes tell them apart.
 */
export const tableBodyClasses = `
  [table:not([data-striped])>&>tr:not(:last-child)>*]:border-b
  [table:not([data-striped])>&>tr:not(:last-child)>*]:border-border
`;
