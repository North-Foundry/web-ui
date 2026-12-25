/**
 * Variants of the shadcn-vue button (new-york style), adapted to the North Foundry theme.
 *
 * Two departures from the registry source: imports are relative, because the apps that consume
 * this package from source do not resolve its `@/` alias, and the destructive variant uses
 * `--destructive-foreground` instead of white with a dark-only tint, so it keeps its contrast on
 * both colour schemes.
 */

import { type VariantProps, cva } from 'class-variance-authority';

/**
 * Returns the button's classes for a variant and a size; also used to style links as buttons.
 */
export const buttonVariants = cva(
  `
    inline-flex
    items-center
    justify-center
    gap-2
    shrink-0
    whitespace-nowrap

    rounded-md

    text-control
    font-medium

    transition-all
    outline-none

    focus-visible:border-ring
    focus-visible:ring-[3px]
    focus-visible:ring-ring/50
    disabled:pointer-events-none
    disabled:opacity-50
    aria-invalid:border-destructive
    aria-invalid:ring-destructive/20

    [&_svg]:pointer-events-none
    [&_svg]:shrink-0
    [&_svg:not([class*='size-'])]:size-4

    dark:aria-invalid:ring-destructive/40
  `,
  {
    variants: {
      variant: {
        default: `
          bg-primary

          text-primary-foreground

          shadow-xs

          hover:bg-primary/90
        `,
        destructive: `
          bg-destructive

          text-destructive-foreground

          shadow-xs

          hover:bg-destructive/90
          focus-visible:ring-destructive/20

          dark:focus-visible:ring-destructive/40
        `,
        success: `
          bg-success

          text-success-foreground

          shadow-xs

          hover:bg-success/90
          focus-visible:ring-success/20

          dark:focus-visible:ring-success/40
        `,
        outline: `
          border

          bg-background

          shadow-xs

          hover:bg-accent
          hover:text-accent-foreground

          dark:border-input
          dark:bg-input/30
          dark:hover:bg-input/50
        `,
        secondary: `
          bg-secondary

          text-secondary-foreground

          shadow-xs

          hover:bg-secondary/80
        `,
        ghost: `
          hover:bg-accent
          hover:text-accent-foreground

          dark:hover:bg-accent/50
        `,
        link: `
          text-primary
          underline-offset-4

          hover:underline
        `,
      },
      size: {
        default: `
          h-control
          px-4
          py-2

          has-[>svg]:px-3
        `,
        xs: `
          gap-1

          h-control-xs
          px-2

          rounded-sm

          has-[>svg]:px-1.5

          [&_svg:not([class*='size-'])]:size-3.5
        `,
        sm: `
          gap-1.5

          h-control-sm
          px-3

          rounded-md

          has-[>svg]:px-2.5
        `,
        lg: `
          h-control-lg
          px-6

          rounded-md

          has-[>svg]:px-4
        `,
        icon: 'size-control',
        'icon-xs': `
          size-control-xs

          rounded-sm

          [&_svg:not([class*='size-'])]:size-3.5
        `,
        'icon-sm': 'size-control-sm',
        'icon-lg': 'size-control-lg',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export type ButtonVariants = VariantProps<typeof buttonVariants>;
