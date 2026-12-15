import { type VariantProps, cva } from 'class-variance-authority';

/**
 * Returns the classes of a button inside the group, in sizes that fit the field's height. The
 * button keeps the hover, focus and active states of its variant. Once the group is dimmed for a
 * disabled control, a disabled button is not dimmed a second time.
 */
export const inputGroupButtonVariants = cva(
  `
    flex
    items-center
    gap-2

    text-control

    shadow-none

    group-has-[[data-slot=input-group-control]:disabled]/input-group:disabled:opacity-100
  `,
  {
    variants: {
      size: {
        xs: `
          gap-1

          h-control-xs
          px-2

          rounded-sm

          has-[>svg]:px-2

          [&>svg:not([class*='size-'])]:size-3.5
        `,
        sm: `
          gap-1.5

          h-control-sm
          px-2.5

          rounded-md

          has-[>svg]:px-2.5
        `,
        'icon-xs': `
          size-control-xs
          p-0

          rounded-sm

          has-[>svg]:p-0
        `,
        'icon-sm': `
          size-control-sm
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
