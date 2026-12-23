import { cva } from 'class-variance-authority';

/**
 * Classes of a cell, which grows with its text. Figures sit at the end, in digits of equal width.
 */
export const tableCellVariants = cva(
  `
    h-control
    px-3
    py-2

    align-middle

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
