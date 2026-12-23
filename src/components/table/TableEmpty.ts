/**
 * Classes of the empty row, which does not light up as rows of data do, striped or not.
 */
export const tableEmptyRowClasses = `
  in-data-[slot=table-body]:hover:bg-transparent
  in-[[data-striped]>[data-slot=table-body]]:not-data-[state=selected]:hover:bg-transparent
`;

/** Classes of the empty row's cell: a quiet message in the middle, with room around it. */
export const tableEmptyClasses = `
  px-4
  py-14

  text-center
  text-muted-foreground
`;
