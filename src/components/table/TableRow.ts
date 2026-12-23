/**
 * Classes of a row. Rows of data light up under the pointer, and one with `data-state="selected"`
 * stays lit. In a striped table every other one is tinted, and the pointer tints it further.
 */
export const tableRowClasses = `
  transition-colors

  in-data-[slot=table-body]:hover:bg-foreground/5
  in-[[data-striped]>[data-slot=table-body]]:not-data-[state=selected]:even:bg-foreground/5
  in-[[data-striped]>[data-slot=table-body]]:not-data-[state=selected]:hover:bg-foreground/10

  data-[state=selected]:bg-signal-soft
  in-data-[slot=table-body]:data-[state=selected]:hover:bg-signal-soft
`;
