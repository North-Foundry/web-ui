import { cva } from 'class-variance-authority';

/**
 * Classes of a column's heading. A numeric column's heading sits at the end, over its figures.
 */
export const tableHeadVariants = cva(
  `
    whitespace-nowrap

    h-control
    px-3
    py-2

    align-middle
    font-medium
    text-foreground

    has-[[role=checkbox]]:pe-0

    *:[[role=checkbox]]:align-middle
  `,
  {
    variants: {
      numeric: {
        true: 'text-end tabular-nums',
        false: 'text-start',
      },
    },
    defaultVariants: {
      numeric: false,
    },
  },
);
