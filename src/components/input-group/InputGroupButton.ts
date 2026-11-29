import { type VariantProps, cva } from 'class-variance-authority';

/**
 * Returns the classes of a button inside the group, in sizes that fit the field's height.
 */
export const inputGroupButtonVariants = cva(
  `
    flex
    items-center
    gap-2

    text-sm

    shadow-none
  `,
  {
    variants: {
      size: {
        xs: `
          gap-1

          h-6
          px-2

          rounded-sm

          has-[>svg]:px-2

          [&>svg:not([class*='size-'])]:size-3.5
        `,
        sm: `
          gap-1.5

          h-8
          px-2.5

          rounded-md

          has-[>svg]:px-2.5
        `,
        'icon-xs': `
          size-6
          p-0

          rounded-sm

          has-[>svg]:p-0
        `,
        'icon-sm': `
          size-8
          p-0

          has-[>svg]:p-0
        `,
      },
    },
    defaultVariants: {
      size: 'xs',
    },
  },
);

export type InputGroupButtonVariants = VariantProps<typeof inputGroupButtonVariants>;
