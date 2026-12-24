/**
 * The shadcn-vue empty state (new-york style), adapted to the North Foundry theme.
 *
 * It takes the room its container leaves and centres what it says there. Each size has its use:
 * `default` for a page or a panel with nothing else in it, `sm` for a part of a page, such as a
 * card or a table without rows.
 */
import { type VariantProps, cva } from 'class-variance-authority';

/**
 * Returns the empty state's variant and size classes.
 */
export const emptyVariants = cva(
  `
    group/empty
    flex
    flex-1
    flex-col
    items-center
    justify-center

    w-full
    min-w-0

    rounded-md

    text-center
    text-control
    text-balance
  `,
  {
    variants: {
      variant: {
        default: '',
        outline: `
          border
          border-dashed
          border-border
        `,
      },
      size: {
        default: 'gap-5 px-6 py-10',
        sm: 'gap-3 px-4 py-5',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export type EmptyVariants = VariantProps<typeof emptyVariants>;
