import { type VariantProps, cva } from 'class-variance-authority';

/**
 * Returns the classes of one action in the menu; the destructive variant colours an
 * irreversible action.
 */
export const dropdownMenuItemVariants = cva(
  `
    relative
    flex
    items-center
    gap-2

    px-2
    py-1.5

    rounded-sm

    text-control

    outline-hidden
    cursor-default
    select-none

    data-highlighted:bg-accent
    data-highlighted:text-accent-foreground
    data-disabled:pointer-events-none
    data-disabled:opacity-50
    data-inset:pl-8

    [&_svg]:pointer-events-none
    [&_svg]:shrink-0
    [&_svg:not([class*='size-'])]:size-4
    [&_svg:not([class*='text-'])]:text-muted-foreground
    data-highlighted:[&_svg:not([class*='text-'])]:text-current
  `,
  {
    variants: {
      variant: {
        default: '',
        destructive: `
          text-destructive

          data-highlighted:bg-destructive/10
          data-highlighted:text-destructive
        `,
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export type DropdownMenuItemVariants = VariantProps<typeof dropdownMenuItemVariants>;
