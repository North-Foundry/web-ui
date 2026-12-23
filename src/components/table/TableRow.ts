/**
 * Classes of a row. Rows of data light up under the pointer, and one with `data-state="selected"`
 * stays lit.
 */
export const tableRowClasses = `
  transition-colors

  in-data-[slot=table-body]:hover:bg-foreground/5
  data-[state=selected]:bg-signal-soft
  in-data-[slot=table-body]:data-[state=selected]:hover:bg-signal-soft
`;
