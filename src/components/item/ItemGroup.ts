import { cva } from 'class-variance-authority';

/**
 * Returns the group's classes, a column of items. Joined items overlap upwards by their border, so
 * the group leaves room for the first one.
 */
export const itemGroupVariants = cva('flex w-full flex-col', {
  variants: {
    joined: {
      true: 'pt-px',
      false: 'gap-2 has-data-[size=xs]:gap-1',
    },
  },
  defaultVariants: {
    joined: false,
  },
});
