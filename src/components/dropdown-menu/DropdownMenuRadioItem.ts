import { type VariantProps, cva } from 'class-variance-authority';

/**
 * Returns the classes of one choice in a radio group of the menu.
 *
 * `row` is a menu line with a dot on the selected choice. `segment` is a compact icon button for a
 * horizontal switcher, such as a theme picker, with the selected segment filled instead of dotted.
 */
export const dropdownMenuRadioItemVariants = cva(
  `
    flex
    items-center

    rounded-sm

    outline-hidden
    cursor-default
    select-none

    data-highlighted:bg-accent
    data-highlighted:text-accent-foreground
    data-disabled:pointer-events-none
    data-disabled:opacity-50

    [&_svg]:pointer-events-none
    [&_svg]:shrink-0
    [&_svg:not([class*='size-'])]:size-4
  `,
  {
    variants: {
      appearance: {
        row: `
          relative
          gap-2

          py-1.5
          pr-2
          pl-8

          text-control
        `,
        segment: `
          justify-center

          size-7

          text-muted-foreground

          data-[state=checked]:bg-secondary
          data-[state=checked]:text-foreground
          data-[state=checked]:inset-ring
          data-[state=checked]:inset-ring-rule-strong
        `,
      },
    },
    defaultVariants: {
      appearance: 'row',
    },
  },
);

export type DropdownMenuRadioItemVariants = VariantProps<typeof dropdownMenuRadioItemVariants>;
