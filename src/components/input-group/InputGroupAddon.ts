import { type VariantProps, cva } from 'class-variance-authority';

/**
 * Returns an addon's classes for its position: before or after the control on the same line, or
 * on its own row above or below it.
 */
export const inputGroupAddonVariants = cva(
  `
    flex
    items-center
    justify-center
    gap-2

    h-auto
    py-1.5

    text-sm
    font-medium
    text-muted-foreground

    cursor-text
    select-none

    group-data-[disabled=true]/input-group:opacity-50

    [&>kbd]:rounded-xs
    [&>svg:not([class*='size-'])]:size-4
  `,
  {
    variants: {
      align: {
        'inline-start': `
          order-first

          pl-3

          has-[>button]:-ml-2
          has-[>kbd]:-ml-1.5
        `,
        'inline-end': `
          order-last

          pr-3

          has-[>button]:-mr-2
          has-[>kbd]:-mr-1.5
        `,
        'block-start': `
          order-first
          justify-start

          w-full
          px-3
          pt-3

          group-has-[>input]/input-group:pt-2.5

          [.border-b]:pb-3
        `,
        'block-end': `
          order-last
          justify-start

          w-full
          px-3
          pb-3

          group-has-[>input]/input-group:pb-2.5

          [.border-t]:pt-3
        `,
      },
    },
    defaultVariants: {
      align: 'inline-start',
    },
  },
);

export type InputGroupAddonVariants = VariantProps<typeof inputGroupAddonVariants>;
