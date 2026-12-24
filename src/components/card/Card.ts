/**
 * The shadcn-vue card (Nova style), adapted to the North Foundry theme.
 *
 * A framed part of a page with its title, content and actions. Each size has its use: `default` for
 * a section of a page, `sm` for a narrow column or a side panel, `lg` for a card that has a page to
 * itself, such as a sign-in form.
 *
 * The size sets `--card-space`, the room between the frame and what is inside, for every part.
 */
import { type VariantProps, cva } from 'class-variance-authority';

/**
 * Returns the card's size classes. A footer reaches the lower edge, so it brings its own room.
 */
export const cardVariants = cva(
  `
    group/card
    flex
    flex-col

    min-w-0
    py-(--card-space)

    rounded-md
    border
    border-border

    bg-card

    text-control
    text-card-foreground

    has-data-[slot=card-footer]:pb-0
  `,
  {
    variants: {
      size: {
        default: 'gap-4 [--card-space:--spacing(4)]',
        sm: 'gap-3 [--card-space:--spacing(3)]',
        lg: 'gap-6 [--card-space:--spacing(6)]',
      },
    },
    defaultVariants: {
      size: 'default',
    },
  },
);

export type CardVariants = VariantProps<typeof cardVariants>;
