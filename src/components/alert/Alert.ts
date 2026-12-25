/**
 * The shadcn-vue alert (new-york style), adapted to the North Foundry theme.
 *
 * A grid of up to three columns: an icon placed directly inside, the text, and an action. Each one
 * left out gives its room to the text. The icon is as tall as a line, which centres it on the first
 * one whatever the theme's text size.
 */
import { type VariantProps, cva } from 'class-variance-authority';

/**
 * Returns the alert's variant classes.
 */
export const alertVariants = cva(
  `
    group/alert
    grid
    grid-cols-[minmax(0,1fr)]
    items-start
    gap-x-3

    w-full
    px-4
    py-3

    rounded-md
    border

    text-left
    text-control

    has-[>svg]:grid-cols-[auto_minmax(0,1fr)]
    has-[>[data-slot=alert-action]]:grid-cols-[minmax(0,1fr)_auto]
    has-[>svg]:has-[>[data-slot=alert-action]]:grid-cols-[auto_minmax(0,1fr)_auto]

    [&>svg]:h-lh
    [&>svg]:w-4
  `,
  {
    variants: {
      variant: {
        default: `
          border-border

          bg-card

          text-card-foreground
        `,
        warning: `
          border-warning

          bg-card

          text-card-foreground

          [&>svg]:text-warning
        `,
        success: `
          border-success

          bg-card

          text-card-foreground

          [&>svg]:text-success
        `,
        destructive: `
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

export type AlertVariants = VariantProps<typeof alertVariants>;
