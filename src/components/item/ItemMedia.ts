/**
 * Classes of the item's media. Beside a description it stays at the top, on the title's line.
 */
import { type VariantProps, cva } from 'class-variance-authority';

/**
 * Returns the media's variant classes.
 */
export const itemMediaVariants = cva(
  `
    flex
    items-center
    justify-center
    shrink-0

    group-has-data-[slot=item-description]/item:not-group-data-[size=xs]/item:self-start

    [&_svg]:pointer-events-none
    [&_svg:not([class*='size-'])]:size-4
  `,
  {
    variants: {
      variant: {
        default: 'h-lh',
        icon: `
          size-10

          rounded-md
          border
          border-border

          bg-muted

          text-foreground

          group-data-[size=sm]/item:size-8
          group-data-[size=xs]/item:size-6
          group-data-[size=xs]/item:rounded-sm

          group-data-[size=default]/item:[&_svg:not([class*='size-'])]:size-5
          group-data-[size=xs]/item:[&_svg:not([class*='size-'])]:size-3.5
        `,
        image: `
          overflow-hidden

          size-10

          rounded-md

          group-data-[size=sm]/item:size-8
          group-data-[size=xs]/item:size-6

          [&_img]:size-full
          [&_img]:object-cover
        `,
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export type ItemMediaVariants = VariantProps<typeof itemMediaVariants>;
