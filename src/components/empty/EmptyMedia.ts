/**
 * Classes of the empty state's media, above its title.
 */
import { type VariantProps, cva } from 'class-variance-authority';

/** The tile an icon stands on, the same as an item's in each size. */
const tileClasses = `
  size-10

  rounded-md
  border

  group-data-[size=sm]/empty:size-8

  group-data-[size=default]/empty:[&_svg:not([class*='size-'])]:size-5
`;

/**
 * Returns the media's variant classes.
 */
export const emptyMediaVariants = cva(
  `
    flex
    items-center
    justify-center
    shrink-0

    mb-3

    group-data-[size=sm]/empty:mb-2

    [&_svg]:pointer-events-none
    [&_svg:not([class*='size-'])]:size-4
  `,
  {
    variants: {
      variant: {
        default: '',
        icon: `
          ${tileClasses}

          border-border

          bg-muted

          text-foreground
        `,
        destructive: `
          ${tileClasses}

          border-destructive

          bg-card

          text-destructive
        `,
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export type EmptyMediaVariants = VariantProps<typeof emptyMediaVariants>;
