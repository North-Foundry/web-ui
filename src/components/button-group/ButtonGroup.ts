import { type VariantProps, cva } from 'class-variance-authority';

/**
 * Returns the group's classes for an orientation: its controls touch, share the edge between them
 * and keep only the group's outer corners. A group of groups spaces them apart instead.
 *
 * It departs from the registry source in using logical sides, so a group also joins from right to
 * left. Themes that frame their controls join them in `styles/button-group.css`.
 */
export const buttonGroupVariants = cva(
  `
    flex
    items-stretch

    w-fit

    has-[>[data-slot=button-group]]:gap-2
    has-[select[aria-hidden=true]:last-child]:[&>[data-slot=select-trigger]:last-of-type]:rounded-e-md

    *:focus-visible:relative
    *:focus-visible:z-10
    [&>input]:flex-1
    [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit
  `,
  {
    variants: {
      orientation: {
        horizontal: `
          *:not-first:rounded-s-none
          *:not-first:border-s-0
          *:not-last:rounded-e-none
        `,
        vertical: `
          flex-col

          *:not-first:rounded-t-none
          *:not-first:border-t-0
          *:not-last:rounded-b-none
        `,
      },
    },
    defaultVariants: {
      orientation: 'horizontal',
    },
  },
);

export type ButtonGroupVariants = VariantProps<typeof buttonGroupVariants>;
